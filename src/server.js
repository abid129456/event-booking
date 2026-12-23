require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const eventRoutes = require('./routes/events');

const app = express();
app.use(express.json());
app.use('/api/events', eventRoutes);

const port = process.env.PORT || 5000;
const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  console.error('MONGODB_URI is required');
  process.exit(1);
}

mongoose.connect(mongoUri)
  .then(() => {
    app.listen(port, () => console.log(`Event Booking API listening on port ${port}`));
  })
  .catch((error) => {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  });
