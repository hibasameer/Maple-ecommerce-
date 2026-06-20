import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const TAX_RATE = 0.05; // 5% GST
const FREE_SHIPPING_THRESHOLD = 2000; // ₹2,000
const SHIPPING_FEE = 99; // ₹99 flat

// POST /api/orders
// Body: { items: [{ product, quantity }], shippingAddress, paymentMethod }
// SECURITY: prices are re-fetched from the DB. The client total is ignored.
export const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod = 'cod' } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    res.status(400);
    throw new Error('Cart is empty');
  }

  const ids = items.map((i) => i.product);
  const products = await Product.find({ _id: { $in: ids }, isActive: true });
  const byId = new Map(products.map((p) => [String(p._id), p]));

  const orderItems = [];
  for (const line of items) {
    const product = byId.get(String(line.product));
    if (!product) {
      res.status(400);
      throw new Error(`Product ${line.product} is unavailable`);
    }
    const quantity = Math.max(1, Number(line.quantity) || 1);
    if (product.countInStock < quantity) {
      res.status(400);
      throw new Error(`Only ${product.countInStock} of "${product.name}" in stock`);
    }
    orderItems.push({
      product: product._id,
      name: product.name,
      price: product.price, // authoritative server-side price
      image: product.images?.[0],
      quantity,
    });
  }

  const itemsPrice = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const taxPrice = Math.round(itemsPrice * TAX_RATE); // whole rupees
  const shippingPrice = itemsPrice >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const totalPrice = itemsPrice + taxPrice + shippingPrice;

  // Decrement stock atomically per item.
  await Promise.all(
    orderItems.map((i) =>
      Product.updateOne({ _id: i.product }, { $inc: { countInStock: -i.quantity } })
    )
  );

  // Mock payment: COD stays pending; "stripe"/"razorpay" are mock-marked paid
  // until real gateways are wired in via env keys.
  const paymentStatus = paymentMethod === 'cod' ? 'pending' : 'paid';

  const order = await Order.create({
    user: req.user._id,
    items: orderItems,
    shippingAddress,
    itemsPrice,
    taxPrice,
    shippingPrice,
    totalPrice,
    paymentMethod,
    paymentStatus,
    status: 'pending',
  });

  res.status(201).json({ order });
});

// GET /api/orders/mine
export const myOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ orders });
});

// GET /api/orders/:id  (owner or admin)
export const getOrder = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(404);
    throw new Error('Order not found');
  }
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  const owns = String(order.user) === String(req.user._id);
  if (!owns && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not allowed to view this order');
  }
  res.json({ order });
});

// PATCH /api/orders/:id/cancel  (owner, only while cancellable)
export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order || String(order.user) !== String(req.user._id)) {
    res.status(404);
    throw new Error('Order not found');
  }
  if (['shipped', 'delivered', 'cancelled'].includes(order.status)) {
    res.status(400);
    throw new Error(`Cannot cancel an order that is ${order.status}`);
  }
  order.status = 'cancelled';
  await order.save();
  // Return stock on cancellation.
  await Promise.all(
    order.items.map((i) =>
      Product.updateOne({ _id: i.product }, { $inc: { countInStock: i.quantity } })
    )
  );
  res.json({ order });
});
