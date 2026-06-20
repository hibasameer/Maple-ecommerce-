// Standalone seeder: `npm run seed`.
// Useful when MONGO_URI points at a persistent database (Atlas / local mongod).
// With the in-memory dev DB, seeding happens automatically on server start.
import 'dotenv/config';
import { connectDB, disconnectDB } from './config/db.js';
import { seedDatabase } from './seedData.js';

(async () => {
  try {
    await connectDB();
    const { seeded } = await seedDatabase({ force: true });
    console.log(seeded ? 'Database seeded with demo products and users.' : 'Nothing to seed.');
  } catch (err) {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
})();
