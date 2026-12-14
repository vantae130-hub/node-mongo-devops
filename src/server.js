// Entry point: start the web server, then connect to MongoDB (retry until it is up).
const mongoose = require('mongoose');
const Note = require('./note');
const { createApp } = require('./app');

const PORT = process.env.PORT || 3000;
const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017/notes';

const app = createApp({ Note, isDbConnected: () => mongoose.connection.readyState === 1 });
const server = app.listen(PORT, () => console.log(`Listening on port ${PORT}`));

async function connect() {
  try {
    await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
    console.log('Connected to MongoDB');
  } catch (err) {
    console.error('MongoDB not ready, retrying in 3s:', err.message);
    setTimeout(connect, 3000);
  }
}
connect();

// "docker stop" sends SIGTERM: close cleanly instead of being killed.
process.on('SIGTERM', () => {
  server.close(async () => {
    await mongoose.disconnect();
    process.exit(0);
  });
});
