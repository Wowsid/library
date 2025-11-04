require('dotenv').config();
const express = require('express');
const jsforce = require('jsforce');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Salesforce connection
const conn = new jsforce.Connection({
  loginUrl: process.env.SF_LOGIN_URL
});

// Login to Salesforce
conn.login(
  process.env.SF_USERNAME,
  process.env.SF_PASSWORD + process.env.SF_SECURITY_TOKEN,
  (err, userInfo) => {
    if (err) {
      console.error('❌ Salesforce Login Error:', err);
    } else {
      console.log('✅ Connected to Salesforce');
      console.log('User ID: ' + userInfo.id);
      console.log('Org ID: ' + userInfo.organizationId);
    }
  }
);

// API endpoint to create a book
app.post('/api/create-book', async (req, res) => {
  try {
    const { bookName, author, isbn } = req.body;

    // Create record in Salesforce
    const result = await conn.sobject('Book__c').create({
      Name: bookName,
     
    
    });

    if (result.success) {
      res.json({
        success: true,
        message: 'Book created successfully!',
        recordId: result.id
      });
    } else {
      res.status(400).json({
        success: false,
        errors: result.errors
      });
    }
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get all books
app.get('/api/get-books', async (req, res) => {
  try {
    const result = await conn.query(
      'SELECT Id, Name, Author__c, ISBN__c, CreatedDate FROM Book__c ORDER BY CreatedDate DESC LIMIT 10'
    );
    
    res.json({
      success: true,
      records: result.records
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

const PORT = 8080;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});