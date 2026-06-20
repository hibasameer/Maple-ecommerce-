import mongoose from 'mongoose';

let memoryServer = null;

/**
 * Connect to MongoDB.
 *
 * - If MONGO_URI is set, connect to that (e.g. a local mongod or MongoDB Atlas).
 * - Otherwise spin up an in-memory MongoDB so the app runs with zero setup.
 *   The in-memory data is not persisted across restarts — perfect for dev/demo.
 */
export async function connectDB() {
  let uri = process.env.MONGO_URI?.trim();

  if (!uri) {
    // Lazy-import so production deployments that set MONGO_URI never load it.
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    console.log('No MONGO_URI set — starting in-memory MongoDB (dev mode)...');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, { dbName: 'ecommerce' });

  const where = memoryServer ? 'in-memory MongoDB' : 'MongoDB';
  console.log(`Connected to ${where}.`);
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
}
