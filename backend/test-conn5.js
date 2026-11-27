require('dotenv').config();
const mongoose = require('mongoose');

const uri = process.env.MONGO_URI.replace('mongodb+srv://', 'mongodb://')
  .replace('.mongodb.net/', '.mongodb.net:27017/');

console.log('Testing direct connection...');

mongoose.connect(uri, {
  serverSelectionTimeoutMS: 30000,
  socketTimeoutMS: 60000,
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
