import Product from '../models/Product.js';
import Order from '../models/Order.js';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// ---- Products (admin CRUD) ----

// POST /api/admin/products
export const createProduct = asyncHandler(async (req, res) => {
  const { name, description, price, images, category, brand, countInStock } = req.body;
  if (!name || price == null || !category) {
    res.status(400);
    throw new Error('Name, price and category are required');
  }
  const product = await Product.create({
    name,
    description,
    price,
    images: images || [],
    category,
    brand,
    countInStock: countInStock ?? 0,
  });
  res.status(201).json({ product });
});

// PUT /api/admin/products/:id
export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  const fields = ['name', 'description', 'price', 'images', 'category', 'brand', 'countInStock', 'isActive'];
  for (const f of fields) {
    if (req.body[f] !== undefined) product[f] = req.body[f];
  }
  await product.save();
  res.json({ product });
});

// DELETE /api/admin/products/:id  (soft delete — keeps order history intact)
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  product.isActive = false;
  await product.save();
  res.json({ message: 'Product removed' });
});

// ---- Orders (admin) ----

// GET /api/admin/orders
export const listOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find()
    .sort({ createdAt: -1 })
    .populate('user', 'name email');
  res.json({ orders });
});

// PATCH /api/admin/orders/:id/status
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const allowed = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
  if (!allowed.includes(status)) {
    res.status(400);
    throw new Error('Invalid status');
  }
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  order.status = status;
  if (status === 'delivered' && order.paymentMethod === 'cod') {
    order.paymentStatus = 'paid';
  }
  await order.save();
  res.json({ order });
});

// ---- Dashboard stats ----

// GET /api/admin/stats
export const dashboardStats = asyncHandler(async (req, res) => {
  const [users, productCount, orders, revenueAgg] = await Promise.all([
    User.countDocuments(),
    Product.countDocuments({ isActive: true }),
    Order.countDocuments(),
    Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]),
  ]);

  res.json({
    users,
    products: productCount,
    orders,
    revenue: revenueAgg[0]?.total || 0,
  });
});
