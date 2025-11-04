require('dotenv').config();
const jsforce = require('jsforce');

const conn = new jsforce.Connection({
  loginUrl: process.env.SF_LOGIN_URL
});

conn.login(
  process.env.SF_USERNAME,
  process.env.SF_PASSWORD + process.env.SF_SECURITY_TOKEN,
  async (err, userInfo) => {
    if (err) {
      console.error('❌ Login failed:', err);
      return;
    }
    
    console.log('✅ Logged in successfully\n');
    
    // Describe the Book__c object to see all fields
    try {
      const metadata = await conn.sobject('Book__c').describe();
      
      console.log('📋 Available fields on Book__c:\n');
      
      metadata.fields.forEach(field => {
        console.log(`✓ ${field.label.padEnd(20)} → ${field.name}`);
      });
      
      // Check if our required fields exist
      console.log('\n🔍 Checking required fields:\n');
      
      const authorField = metadata.fields.find(f => f.name === 'Author__c');
      const isbnField = metadata.fields.find(f => f.name === 'ISBN__c');
      
      if (authorField) {
        console.log('✅ Author__c exists');
      } else {
        console.log('❌ Author__c NOT FOUND');
      }
      
      if (isbnField) {
        console.log('✅ ISBN__c exists');
      } else {
        console.log('❌ ISBN__c NOT FOUND');
      }
      
    } catch (error) {
      console.error('❌ Error describing object:', error.message);
    }
  }
);