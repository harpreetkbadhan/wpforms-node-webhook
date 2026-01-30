# WPForms Node.js Webhook Receiver

A production-ready **Node.js + Express webhook API** for receiving and storing **WPForms** (WordPress) form submissions in MongoDB.

Perfect for decoupling your WordPress forms from your WordPress database, enabling you to:
- Store form data in a separate database
- Build custom dashboards and analytics
- Integrate forms with external services
- Scale form submissions independently

## ✨ Features

- 🔐 **Dual Authentication Support**
  - Bearer Token authentication (simple, recommended for testing)
  - WPForms HMAC-SHA256 signature verification (production-ready)
- 📦 **MongoDB Integration** with Mongoose ODM
- 🚀 **Express.js** REST API
- 📄 **Pagination Support** for listing submissions
- 🔍 **Search & Filter** capabilities
- 🧪 **Postman-ready** for easy testing
- 🌐 **WordPress/WPForms Compatible**
- ⚙️ **Production Ready** (Plesk, Passenger, PM2, Docker)

---

## 📋 Table of Contents

- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Project Structure](#project-structure)
- [Configuration](#configuration)
- [API Endpoints](#api-endpoints)
- [Authentication](#authentication)
- [WPForms Setup](#wpforms-setup)
- [Testing](#testing)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

---

## 🔧 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v14 or higher)
- **npm** or **yarn**
- **MongoDB** (local or cloud instance like MongoDB Atlas)
- **WPForms Pro** (for webhook functionality)

---

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/wpforms-node-webhook.git
cd wpforms-node-webhook
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Create Environment Variables

Create a `.env` file in the project root:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/wpforms
WEBHOOK_SECRET=your-super-secret-key-here
NODE_ENV=development
```

### 4. Start the Server

**Development mode:**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will start at `http://localhost:3000`

---

## 📁 Project Structure

```
wpforms-node-webhook/
├── models/
│   └── ContactForm.js          # Mongoose schema for contact forms
├── routes/
│   └── contactForms.js         # API routes and webhook endpoint
├── middleware/
│   └── rawBody.js              # Middleware to capture raw request body
├── .env                        # Environment variables (create this)
├── .gitignore                  # Git ignore file
├── server.js                   # Main application entry point
├── package.json                # NPM dependencies and scripts
└── README.md                   # This file
```

---

## ⚙️ Configuration

### Environment Variables

Create a `.env` file with the following variables:

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Server port | `3000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/wpforms` |
| `WEBHOOK_SECRET` | Secret key for authentication | `your-super-secret-key-here` |
| `NODE_ENV` | Environment mode | `development` or `production` |

### MongoDB Setup

**Option 1: Local MongoDB**
```bash
# Install MongoDB on macOS
brew install mongodb-community

# Start MongoDB
brew services start mongodb-community
```

**Option 2: MongoDB Atlas (Cloud)**
1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster
3. Get your connection string
4. Update `MONGODB_URI` in `.env`

---

## 📡 API Endpoints

### 1. Receive Webhook (Create Submission)

**Endpoint:** `POST /api/contactforms`

**Headers:**
```
Authorization: Bearer your-super-secret-key-here
Content-Type: application/json
```

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "phone": "+1234567890",
  "company": "Acme Inc",
  "service": "Web Development",
  "message": "I need help with my website"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "id": "507f1f77bcf86cd799439011"
}
```

### 2. Get All Submissions

**Endpoint:** `GET /api/contactforms`

**Headers:**
```
Authorization: Bearer your-super-secret-key-here
```

**Query Parameters:**
- `page` (default: 1) - Page number
- `limit` (default: 10) - Items per page
- `sortBy` (default: createdAt) - Field to sort by
- `order` (asc/desc, default: desc) - Sort order

**Example:**
```
GET /api/contactforms?page=1&limit=20&sortBy=createdAt&order=desc
```

**Response:**
```json
{
  "success": true,
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "pageSize": 20,
    "totalItems": 100,
    "itemsOnThisPage": 20,
    "hasNextPage": true,
    "hasPrevPage": false
  },
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "firstName": "John",
      "lastName": "Doe",
      "email": "john@example.com",
      "phone": "+1234567890",
      "company": "Acme Inc",
      "service": "Web Development",
      "message": "I need help with my website",
      "createdAt": "2024-01-30T10:30:00.000Z",
      "updatedAt": "2024-01-30T10:30:00.000Z"
    }
  ]
}
```

### 3. Get Single Submission

**Endpoint:** `GET /api/contactforms/:id`

**Headers:**
```
Authorization: Bearer your-super-secret-key-here
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "company": "Acme Inc",
    "service": "Web Development",
    "message": "I need help with my website",
    "createdAt": "2024-01-30T10:30:00.000Z",
    "updatedAt": "2024-01-30T10:30:00.000Z"
  }
}
```

---

## 🔐 Authentication

This API supports two authentication methods:

### Method 1: Bearer Token (Recommended for Testing)

Simple authentication using a Bearer token in the Authorization header.

**Usage:**
```
Authorization: Bearer your-super-secret-key-here
```

### Method 2: WPForms HMAC Signature (Production)

WPForms Pro sends a cryptographic signature with each webhook request to verify authenticity.

**How it works:**
1. WPForms creates a signature using HMAC-SHA256
2. Signature format: `t=timestamp,v=signature`
3. Server validates the signature using the shared secret

**Header:**
```
X-WPForms-Webhook-Signature: t=1640995200,v=abc123def456...
```

The server automatically verifies both methods. If either passes, the request is authenticated.

---

## 🌐 WPForms Setup

### Step 1: Install WPForms Pro

1. Purchase and install [WPForms Pro](https://wpforms.com/)
2. Activate the plugin on your WordPress site

### Step 2: Configure Webhook in WPForms

1. Go to **WPForms → Settings → Integrations**
2. Click on **Webhooks**
3. Click **Add New Webhook**

### Step 3: Webhook Configuration

**Webhook URL:**
```
https://your-domain.com/api/contactforms
```

**Authentication Method:**
- Choose "Custom Header" or "Signature Verification"

**Secret Key:**
```
your-super-secret-key-here
```
(Same as `WEBHOOK_SECRET` in your `.env` file)

### Step 4: Field Mapping

Map your WPForms fields to match the expected payload:

| WPForms Field | API Field | Required |
|---------------|-----------|----------|
| First Name | `firstName` | No |
| Last Name | `lastName` | No |
| Email | `email` | **Yes** |
| Phone | `phone` | No |
| Company | `company` | No |
| Service | `service` | No |
| Message | `message` | No |

**Example Field Mapping JSON:**
```json
{
  "firstName": "{field_id='1'}",
  "lastName": "{field_id='2'}",
  "email": "{field_id='3'}",
  "phone": "{field_id='4'}",
  "company": "{field_id='5'}",
  "service": "{field_id='6'}",
  "message": "{field_id='7'}"
}
```

### Step 5: Test the Webhook

1. Submit a test form on your WordPress site
2. Check the server logs to confirm receipt
3. Verify the data was saved in MongoDB

---

## 🧪 Testing

### Using Postman

#### 1. Create Submission (POST)

**URL:** `http://localhost:3000/api/contactforms`

**Headers:**
```
Authorization: Bearer your-super-secret-key-here
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "firstName": "Test",
  "lastName": "User",
  "email": "test@example.com",
  "phone": "+1234567890",
  "company": "Test Company",
  "service": "Consulting",
  "message": "This is a test message"
}
```

#### 2. Get All Submissions (GET)

**URL:** `http://localhost:3000/api/contactforms?page=1&limit=10`

**Headers:**
```
Authorization: Bearer your-super-secret-key-here
```

#### 3. Get Single Submission (GET)

**URL:** `http://localhost:3000/api/contactforms/:id`

**Headers:**
```
Authorization: Bearer your-super-secret-key-here
```

### Using cURL

```bash
# Create submission
curl -X POST http://localhost:3000/api/contactforms \
  -H "Authorization: Bearer your-super-secret-key-here" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "message": "Test message"
  }'

# Get all submissions
curl -X GET "http://localhost:3000/api/contactforms?page=1&limit=10" \
  -H "Authorization: Bearer your-super-secret-key-here"

# Get single submission
curl -X GET http://localhost:3000/api/contactforms/507f1f77bcf86cd799439011 \
  -H "Authorization: Bearer your-super-secret-key-here"
```

---

## 🚀 Deployment

### Option 1: PM2 (Recommended)

```bash
# Install PM2 globally
npm install -g pm2

# Start application
pm2 start server.js --name wpforms-webhook

# Save PM2 configuration
pm2 save

# Setup PM2 to start on system boot
pm2 startup
```

### Option 2: Docker

**Dockerfile:**
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3000

CMD ["node", "server.js"]
```

**Build and Run:**
```bash
docker build -t wpforms-webhook .
docker run -p 3000:3000 --env-file .env wpforms-webhook
```

### Option 3: Plesk with Passenger

1. Upload files to your Plesk hosting
2. Set Node.js version to 14+
3. Set application startup file to `server.js`
4. Add environment variables in Plesk panel
5. Restart the application

### Environment Configuration for Production

**Important:** Never commit `.env` to version control!

```bash
# Production environment variables
PORT=3000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/wpforms?retryWrites=true&w=majority
WEBHOOK_SECRET=use-a-strong-random-secret-here
NODE_ENV=production
```

---

## 📊 Database Schema

### ContactForm Model

```javascript
{
  firstName: String,
  lastName: String,
  email: String (required, lowercase, trimmed),
  phone: String,
  company: String,
  service: String,
  message: String,
  createdAt: Date (auto-generated),
  updatedAt: Date (auto-generated)
}
```

**Indexes:**
- `email` (for faster lookups)
- `createdAt` (for sorting)

---

## 🛡️ Security Best Practices

1. **Use Strong Secrets:** Generate a strong `WEBHOOK_SECRET` using:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

2. **Enable HTTPS:** Always use HTTPS in production to encrypt data in transit

3. **Rate Limiting:** Consider adding rate limiting middleware:
   ```bash
   npm install express-rate-limit
   ```

4. **CORS Configuration:** Configure CORS if accessing from browsers:
   ```bash
   npm install cors
   ```

5. **Helmet.js:** Add security headers:
   ```bash
   npm install helmet
   ```

6. **Environment Variables:** Never commit `.env` files to Git

---

## 🐛 Troubleshooting

### Common Issues

**1. MongoDB Connection Failed**
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution:** Ensure MongoDB is running locally or check your connection string.

**2. Authentication Failed**
```
{"error": "Unauthorized"}
```
**Solution:** Verify your `Authorization` header and `WEBHOOK_SECRET` match.

**3. WPForms Signature Verification Failed**
```
❌ Authorization failed - no valid Bearer token or WPForms signature
```
**Solution:**
- Ensure the webhook secret in WPForms matches `WEBHOOK_SECRET`
- Check that signature verification is enabled in WPForms
- Verify the raw body middleware is properly configured

**4. Missing Email Field**
```
{"error": "Email is required"}
```
**Solution:** Ensure the `email` field is included in the request body.

---

## 📝 Package.json Scripts

```json
{
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "test": "jest",
    "lint": "eslint ."
  }
}
```

**Available Commands:**
- `npm start` - Start production server
- `npm run dev` - Start development server with auto-reload
- `npm test` - Run tests (if configured)
- `npm run lint` - Run ESLint

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Commit your changes**
   ```bash
   git commit -m 'Add some amazing feature'
   ```
4. **Push to the branch**
   ```bash
   git push origin feature/amazing-feature
   ```
5. **Open a Pull Request**

---

## 📄 License

This project is licensed under the **MIT License**.

```
MIT License

Copyright (c) 2024

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 🌟 Support

If you find this project helpful, please consider:

- ⭐ **Starring the repository**
- 🐛 **Reporting bugs** via [GitHub Issues](https://github.com/yourusername/wpforms-node-webhook/issues)
- 💡 **Suggesting features** via [GitHub Discussions](https://github.com/yourusername/wpforms-node-webhook/discussions)
- 📢 **Sharing with others** who might benefit

---

## 🔗 Related Resources

- [WPForms Documentation](https://wpforms.com/docs/)
- [WPForms Webhooks Addon](https://wpforms.com/addons/webhooks-addon/)
- [Express.js Documentation](https://expressjs.com/)
- [Mongoose Documentation](https://mongoosejs.com/)
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)

---

## 📧 Contact

For questions or support, please open an issue on GitHub or contact the maintainer.

**Author:** Your Name
**GitHub:** [@yourusername](https://github.com/yourusername)
**Email:** your.email@example.com

---

**Made with ❤️ for the WordPress and Node.js communities**
