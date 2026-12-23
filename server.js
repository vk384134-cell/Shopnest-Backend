const env = require('./config/env');
const { connectDB } = require('./config/db');
const app = require('./main');

async function startServer() {
  try {
    await connectDB();
    app.listen(env.port, () => {
      console.log(`Server listening on port ${env.port}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

startServer();
