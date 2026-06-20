import User from './models/User.js';
import Product from './models/Product.js';

const img = (seed) => `https://picsum.photos/seed/${seed}/600/600`;

const PRODUCTS = [
  {
    name: 'Aurora Wireless Headphones',
    category: 'Electronics',
    brand: 'Soundwave',
    price: 10999,
    countInStock: 25,
    rating: 4.6,
    numReviews: 84,
    description:
      'Over-ear wireless headphones with active noise cancellation, 40h battery life and plush memory-foam ear cups.',
    images: [img('headphones'), img('headphones2')],
  },
  {
    name: 'Pulse Smartwatch Series 5',
    category: 'Electronics',
    brand: 'Pulse',
    price: 16999,
    countInStock: 18,
    rating: 4.4,
    numReviews: 51,
    description: 'Fitness-focused smartwatch with heart-rate, SpO2, GPS and a bright always-on AMOLED display.',
    images: [img('smartwatch')],
  },
  {
    name: 'Lumen 4K Action Camera',
    category: 'Electronics',
    brand: 'Lumen',
    price: 21999,
    countInStock: 12,
    rating: 4.7,
    numReviews: 33,
    description: 'Waterproof 4K/60fps action camera with electronic stabilisation and a 2" touch screen.',
    images: [img('camera')],
  },
  {
    name: 'Nimbus Cotton Hoodie',
    category: 'Fashion',
    brand: 'Nimbus',
    price: 2499,
    countInStock: 60,
    rating: 4.3,
    numReviews: 120,
    description: 'Heavyweight organic-cotton hoodie with a brushed fleece interior. Unisex relaxed fit.',
    images: [img('hoodie')],
  },
  {
    name: 'Trail Runner Sneakers',
    category: 'Fashion',
    brand: 'Stride',
    price: 4999,
    countInStock: 40,
    rating: 4.5,
    numReviews: 76,
    description: 'Lightweight breathable trail sneakers with a responsive foam midsole and grippy outsole.',
    images: [img('sneakers')],
  },
  {
    name: 'Classic Leather Backpack',
    category: 'Fashion',
    brand: 'Wayfare',
    price: 6999,
    countInStock: 22,
    rating: 4.8,
    numReviews: 44,
    description: 'Full-grain leather backpack with a padded 15" laptop sleeve and antique brass hardware.',
    images: [img('backpack')],
  },
  {
    name: 'Ceramic Pour-Over Coffee Set',
    category: 'Home',
    brand: 'Brewly',
    price: 1899,
    countInStock: 35,
    rating: 4.6,
    numReviews: 29,
    description: 'Handmade ceramic dripper and matching carafe for a clean, balanced pour-over brew.',
    images: [img('coffee')],
  },
  {
    name: 'Linen Throw Blanket',
    category: 'Home',
    brand: 'Hearth',
    price: 3299,
    countInStock: 28,
    rating: 4.4,
    numReviews: 18,
    description: 'Stonewashed pure-linen throw that gets softer with every wash. 130 x 170 cm.',
    images: [img('blanket')],
  },
  {
    name: 'Aroma Diffuser & Lamp',
    category: 'Home',
    brand: 'Calm',
    price: 2199,
    countInStock: 50,
    rating: 4.2,
    numReviews: 63,
    description: 'Ultrasonic essential-oil diffuser with a warm ambient light and auto-off timer.',
    images: [img('diffuser')],
  },
  {
    name: 'The Pragmatic Developer',
    category: 'Books',
    brand: 'Penfold Press',
    price: 1299,
    countInStock: 100,
    rating: 4.9,
    numReviews: 210,
    description: 'A modern guide to building software that lasts — practices, patterns and hard-won lessons.',
    images: [img('book1')],
  },
  {
    name: 'Atlas of Tiny Worlds',
    category: 'Books',
    brand: 'Penfold Press',
    price: 1699,
    countInStock: 0, // intentionally out of stock to demo stock states
    rating: 4.7,
    numReviews: 58,
    description: 'A beautifully illustrated atlas of microscopic ecosystems and the life within them.',
    images: [img('book2')],
  },
  {
    name: 'Botanical Glow Serum',
    category: 'Beauty',
    brand: 'Verde',
    price: 1499,
    countInStock: 45,
    rating: 4.5,
    numReviews: 91,
    description: 'Lightweight vitamin-C serum with hyaluronic acid for a hydrated, radiant finish.',
    images: [img('serum')],
  },
];

const USERS = [
  { name: 'Site Admin', email: 'admin@shop.test', password: 'admin123', role: 'admin' },
  { name: 'Demo User', email: 'user@shop.test', password: 'user123', role: 'user' },
];

/**
 * Seed the database with demo users and products.
 * @param {{ force?: boolean }} opts  force=true wipes existing demo data first.
 * @returns {Promise<{ seeded: boolean }>}
 */
export async function seedDatabase({ force = false } = {}) {
  const existing = await Product.estimatedDocumentCount();
  if (existing > 0 && !force) {
    return { seeded: false };
  }

  if (force) {
    await Promise.all([Product.deleteMany({}), User.deleteMany({ email: { $in: USERS.map((u) => u.email) } })]);
  }

  await Product.insertMany(PRODUCTS);

  for (const u of USERS) {
    const exists = await User.findOne({ email: u.email });
    if (!exists) {
      const user = new User({ name: u.name, email: u.email, role: u.role });
      await user.setPassword(u.password);
      await user.save();
    }
  }

  return { seeded: true };
}
