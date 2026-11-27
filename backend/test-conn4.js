require('dotenv').config();
const mongoose = require('mongoose');

// Temporarily disable TLS cert validation for testing only
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const uri = process.env.MONGO_URI;

mongoose.connect(uri, {
  tls: true,
  tlsAllowInvalidCertificates: true,
  serverSelectionTimeoutMS: 15000,
  family: 4,
})
.then(() => {
  console.log('Connected successfully');
  process.exit(0);
})
.catch(err => {
  console.log('Error:', err.message);
  process.exit(1);
});
