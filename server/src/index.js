import mongoose from 'mongoose';
import { readConfig } from './config.js';
import { connectDatabase } from './db.js';
import { createApp } from './app.js';
let server;
try {
  const { uri, port, host } = readConfig();
  await connectDatabase(uri);
  server = createApp({ serveClient: true }).listen(port, host, () =>
    console.log(`Taskline API ready at http://${host}:${port}`),
  );
  server.on('error', () => {
    console.error('HTTP server could not start. Check HOST and PORT.');
    process.exit(1);
  });
} catch (error) {
  console.error(
    error.message.startsWith('Set MONGODB_URI') ||
      error.message.startsWith('PORT must')
      ? error.message
      : 'Unable to connect to MongoDB. Check the URI, Atlas network access, and database credentials.',
  );
  await mongoose.disconnect();
  process.exit(1);
}
let stopping = false;
async function shutdown() {
  if (stopping) return;
  stopping = true;
  const timeout = setTimeout(() => process.exit(1), 10000).unref();
  server.close(async () => {
    await mongoose.disconnect();
    clearTimeout(timeout);
    process.exit(0);
  });
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
