require('dotenv').config();
const mongoose = require('mongoose');
console.log('URI host:', process.env.MONGO_URI.split('@')[1]);
mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 20000 })
  .then(() => { console.log('CONNECTED'); process.exit(0); })
  .catch(e => { console.log('FAILED:', e.message); process.exit(1); });
