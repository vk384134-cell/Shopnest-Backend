const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');

async function getProducts(req, res) {
  const filter = {};

  if (req.query.category !== undefined && String(req.query.category).trim() !== '') {
    filter.category = String(req.query.category).trim();
  }

  if (req.query.maxPrice !== undefined) {
    const raw = String(req.query.maxPrice).trim();
    const parsed = Number(raw);
    if (raw === '' || !Number.isFinite(parsed) || parsed < 0) {
      throw new ApiError(400, 'Invalid maxPrice query parameter', [
        'maxPrice must be a valid non-negative number',
      ]);
    }
    filter.price = { $lte: parsed };
  }

  const products = await Product.find(filter).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: products,
  });
}

async function getProductById(req, res) {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  res.status(200).json({
    success: true,
    data: product,
  });
}

async function createProduct(req, res) {
  const { name, description, price, category } = req.body || {};

  const product = await Product.create({
    name,
    description,
    price,
    category,
  });

  res.status(201).json({
    success: true,
    data: product,
  });
}

async function updateProduct(req, res) {
  const { name, description, price, category } = req.body || {};
  const updates = {};

  if (name !== undefined) updates.name = name;
  if (description !== undefined) updates.description = description;
  if (price !== undefined) updates.price = price;
  if (category !== undefined) updates.category = category;

  const product = await Product.findByIdAndUpdate(req.params.id, updates, {
    returnDocument: 'after',
    runValidators: true,
  });

  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  res.status(200).json({
    success: true,
    data: product,
  });
}

async function deleteProduct(req, res) {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  res.status(200).json({
    success: true,
    data: product,
  });
}

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
