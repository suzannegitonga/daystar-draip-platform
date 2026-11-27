require('dotenv').config();
const mongoose = require('mongoose');
mongoose.connect(process.env.MONGO_URI, { tls: true })
  .then(() => { console.log('Connected successfully'); process.exit(0); })
  .catch(err => { console.log('Error:', err.message); process.exit(1); });
