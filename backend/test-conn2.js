require('dotenv').config();
const mongoose = require('mongoose');

const uri = process.env.MONGO_URI;

mongoose.connect(uri, {
  tls: true,
  tlsAllowInvalidCertificates: false,
  serverSelectionTimeoutMS: 15000,
  family: 4, // Force IPv4
})
.then(() => {
  console.log('Connected successfully');
  process.exit(0);
})
.catch(err => {
  console.log('Error:', err.message);
  console.log('Full error:', JSON.stringify(err, null, 2));
  process.exit(1);
});
