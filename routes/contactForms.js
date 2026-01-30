const express = require('express');
const crypto = require('crypto');
const router = express.Router();
const ContactForm = require('../models/ContactForm');

/**
 * Verify authentication - supports Bearer token and WPForms signature
 */
function verifyAuth(req) {
  // Method 1: Bearer token (for Postman/manual testing)
  const auth = req.headers.authorization;
  if (auth === `Bearer ${process.env.WEBHOOK_SECRET}`) {
    console.log('✅ Authorization verified: Bearer token');
    return true;
  }

  // Method 2: WPForms signature (for actual WPForms webhook)
  // WPForms uses format: t=timestamp,v=signature
  const signatureHeader = req.headers['x-wpforms-webhook-signature'];
  if (signatureHeader && process.env.WEBHOOK_SECRET) {
    try {
      // Parse the signature header format: t=1234567890,v=hexsignature
      const parts = signatureHeader.split(',');
      let timestamp, receivedSignature;

      for (const part of parts) {
        const [key, value] = part.split('=');
        if (key === 't') timestamp = value;
        if (key === 'v') receivedSignature = value;
      }

      if (!timestamp || !receivedSignature) {
        console.log('❌ Invalid signature format');
        return false;
      }

      // Create signed content: timestamp.rawbody
      const rawBody = req.rawBody || JSON.stringify(req.body);
      const signedContent = `${timestamp}.${rawBody}`;

      // Calculate expected signature
      const expectedSignature = crypto
        .createHmac('sha256', process.env.WEBHOOK_SECRET)
        .update(signedContent)
        .digest('hex');

      console.log('🔐 WPForms Signature Verification:');
      console.log('   Timestamp: ', timestamp);
      console.log('   Received: ', receivedSignature);
      console.log('   Expected: ', expectedSignature);
      console.log('   Match: ', receivedSignature === expectedSignature);

      if (receivedSignature === expectedSignature) {
        console.log('✅ Authorization verified: WPForms signature');
        return true;
      }
    } catch (err) {
      console.log('❌ Signature verification error:', err.message);
      return false;
    }
  }

  console.log('❌ Authorization failed - no valid Bearer token or WPForms signature');
  return false;
}

/**
 * POST /api/contactforms
 * Webhook endpoint - supports Bearer token and WPForms signature
 */
router.post('/', async (req, res) => {
  try {
    console.log('🔥 CONTACT FORM WEBHOOK HIT');
    console.log('Headers:', req.headers);
    console.log('Body:', req.body);

    // 🔐 Verify authentication
    if (!verifyAuth(req)) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { firstName, lastName, email, phone, company, service, message } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const contactForm = await ContactForm.create({
      firstName,
      lastName,
      email,
      phone,
      company,
      service,
      message
    });

    console.log('✅ Contact form saved:', contactForm._id);

    return res.status(200).json({
      success: true,
      id: contactForm._id
    });
  } catch (err) {
    console.error('❌ Webhook error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

/**
 * GET /api/contactforms
 * Fetch all submissions with pagination
 */
router.get('/', async (req, res) => {
  try {
    // 🔐 Verify authentication
    if (!verifyAuth(req)) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Pagination parameters
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const sortBy = req.query.sortBy || 'createdAt';
    const order = req.query.order === 'asc' ? 1 : -1;

    // Calculate skip
    const skip = (page - 1) * limit;

    // Get total count
    const totalCount = await ContactForm.countDocuments();

    // Fetch data with pagination
    const data = await ContactForm.find()
      .sort({ [sortBy]: order })
      .skip(skip)
      .limit(limit);

    const totalPages = Math.ceil(totalCount / limit);

    return res.json({
      success: true,
      pagination: {
        currentPage: page,
        totalPages: totalPages,
        pageSize: limit,
        totalItems: totalCount,
        itemsOnThisPage: data.length,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      },
      data: data
    });
  } catch (err) {
    console.error('❌ Fetch error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

/**
 * GET /api/contactforms/:id
 * Fetch single contact form
 */
router.get('/:id', async (req, res) => {
  try {
    // 🔐 Verify authentication
    if (!verifyAuth(req)) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const contactForm = await ContactForm.findById(req.params.id);

    if (!contactForm) {
      return res.status(404).json({ error: 'Contact form not found' });
    }

    return res.json({
      success: true,
      data: contactForm
    });
  } catch (err) {
    console.error('❌ Fetch error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
