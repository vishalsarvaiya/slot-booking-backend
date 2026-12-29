import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { env } from './config/env.js';
import { Availability } from './models/Availability.js';
import { Booking } from './models/Booking.js';
import { BookingLink } from './models/BookingLink.js';
import { User } from './models/User.js';

async function startServer() {
  await connectDatabase(env.mongodbUri);
  await Promise.all([User.init(), Availability.init(), BookingLink.init(), Booking.syncIndexes()]);

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`Slotwise API listening on port ${env.port}`);
  });

  let shuttingDown = false;

  async function shutdown(signal) {
    if (shuttingDown) {
      return;
    }

    shuttingDown = true;
    console.log(`${signal} received. Shutting down gracefully.`);

    const forceExit = setTimeout(() => {
      console.error('Graceful shutdown timed out.');
      process.exit(1);
    }, 10000);
    forceExit.unref();

    try {
      await new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
      await disconnectDatabase();
      process.exit(0);
    } catch (error) {
      console.error('Error during shutdown:', error);
      process.exit(1);
    }
  }

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch((error) => {
  console.error('Failed to start Slotwise API:', error);
  process.exit(1);
});
