const mongoose = require('mongoose');

/**
 * ContactForm Schema
 *
 * Stores contact form submissions from WPForms webhook
 */
const contactFormSchema = new mongoose.Schema({
  firstName: {
    type: String,
    trim: true
  },
  lastName: {
    type: String,
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    lowercase: true,
    trim: true,
    validate: {
      validator: function(v) {
        // Basic email validation
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
      },
      message: props => `${props.value} is not a valid email address`
    }
  },
  phone: {
    type: String,
    trim: true
  },
  company: {
    type: String,
    trim: true
  },
  service: {
    type: String,
    trim: true
  },
  message: {
    type: String,
    trim: true
  }
}, {
  timestamps: true // Automatically adds createdAt and updatedAt fields
});

// Indexes for better query performance
contactFormSchema.index({ email: 1 });
contactFormSchema.index({ createdAt: -1 });

// Virtual for full name
contactFormSchema.virtual('fullName').get(function() {
  if (this.firstName && this.lastName) {
    return `${this.firstName} ${this.lastName}`;
  }
  return this.firstName || this.lastName || '';
});

// Ensure virtuals are included when converting to JSON
contactFormSchema.set('toJSON', { virtuals: true });
contactFormSchema.set('toObject', { virtuals: true });

// Model methods
contactFormSchema.statics.findByEmail = function(email) {
  return this.findOne({ email: email.toLowerCase() });
};

contactFormSchema.statics.getRecentSubmissions = function(limit = 10) {
  return this.find()
    .sort({ createdAt: -1 })
    .limit(limit);
};

module.exports = mongoose.model('ContactForm', contactFormSchema);
