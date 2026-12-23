const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');

const VALID_STATUSES = ['pending', 'shipped', 'delivered'];

async function createOrder(req, res) {
  const { items } = req.body || {};

  if (!Array.isArray(items) || items.length === 0) {
    throw new ApiError(400, 'Validation failed', ['items must be a non-empty array']);
  }

  const details = [];
  items.forEach((item, idx) => {
    if (!item || typeof item !== 'object') {
      details.push(`items[${idx}] must be an object`);
      return;
    }
    if (typeof item.productId !== 'string' || !mongoose.isValidObjectId(item.productId)) {
      details.push(`items[${idx}].productId must be a valid product ID`);
    }
    if (typeof item.quantity !== 'number' || !Number.isInteger(item.quantity) || item.quantity < 1) {
      details.push(`items[${idx}].quantity must be an integer >= 1`);
    }
  });

  if (details.length > 0) {
    throw new ApiError(400, 'Validation failed', details);
  }

  const uniqueProductIds = [...new Set(items.map((i) => i.productId))];
  const products = await Product.find({ _id: { $in: uniqueProductIds } });
  const productMap = new Map(products.map((p) => [p._id.toString(), p]));

  const missingIds = uniqueProductIds.filter((id) => !productMap.has(id));
  if (missingIds.length > 0) {
    throw new ApiError(404, 'One or more products not found', missingIds);
  }

  // Never trust prices, names, totals, userId, or status from the client.
  let rawTotal = 0;
  const orderItems = items.map((item) => {
    const product = productMap.get(item.productId);
    rawTotal += product.price * item.quantity;
    return {
      productId: product._id,
      name: product.name,
      quantity: item.quantity,
      price: product.price,
    };
  });

  const totalAmount = Math.round(rawTotal * 100) / 100;

  const order = await Order.create({
    userId: req.user._id,
    items: orderItems,
    totalAmount,
    status: 'pending',
  });

  res.status(201).json({
    success: true,
    data: order,
  });
}

async function getMyOrders(req, res) {
  const orders = await Order.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .populate('userId', 'name email')
    .populate('items.productId');

  res.status(200).json({
    success: true,
    data: orders,
  });
}

async function updateOrderStatus(req, res) {
  const { status } = req.body || {};

  if (!VALID_STATUSES.includes(status)) {
    throw new ApiError(400, 'Validation failed', [
      `status must be one of: ${VALID_STATUSES.join(', ')}`,
    ]);
  }

  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { status },
    { returnDocument: 'after', runValidators: true }
  );

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  res.status(200).json({
    success: true,
    data: order,
  });
}

module.exports = {
  createOrder,
  getMyOrders,
  updateOrderStatus,
};
