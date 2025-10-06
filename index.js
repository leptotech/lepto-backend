const express = require('express');
const cors = require('cors');
const { MongoClient } = require('mongodb');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env.local') });

const app = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
const uri = process.env.MONGODB_URI;

if (!uri) {
  console.error('MongoDB connection string is not defined in environment variables');
  process.exit(1);
}

const client = new MongoClient(uri, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

console.log('MongoDB URI:', uri ? 'Found (hidden for security)' : 'Not found');

// API endpoint for certificate verification
app.post('/api/verify-certificate', async (req, res) => {
  const { certificateId } = req.body;

  if (!certificateId) {
    return res.status(400).json({ message: 'Certificate ID is required' });
  }

  try {
    await client.connect();
    const database = client.db('verify');
    const certificates = database.collection('certificate');

    const certificate = await certificates.findOne(
      { certificateId: certificateId },
      { projection: { _id: 0 } }
    );

    if (!certificate) {
      return res.status(404).json({
        valid: false,
        message: 'Certificate not found. Please check the ID and try again.'
      });
    }

    res.status(200).json({
      valid: true,
      ...certificate
    });
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({
      valid: false,
      message: 'An error occurred while verifying the certificate.'
    });
  }
});

// Start server
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
