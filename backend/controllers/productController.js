const { validationResult } = require('express-validator');
const Product = require('../models/Product');
const AuditLog = require('../models/AuditLog');
const { uploadBufferToCloudinary, deleteFromCloudinary } = require('../utils/cloudinaryHelper');

const normalizeImageValue = (val) => {
  if (typeof val === 'string') return val.trim();
  if (Array.isArray(val)) {
    const firstString = val.find((item) => typeof item === 'string' && item.trim());
    return firstString ? firstString.trim() : '';
  }
  return '';
};

exports.getAllProducts = async (req, res) => {
  try {
    const { search, category, region, sort } = req.query;
    const query = {};

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { name: regex },
        { brand: regex },
        { description: regex },
        { category: regex },
        { region: regex },
      ];
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    if (region && region !== 'All') {
      query.region = region;
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'price_asc') sortOption = { price: 1 };
    if (sort === 'price_desc') sortOption = { price: -1 };
    if (sort === 'name_asc') sortOption = { name: 1 };

    const products = await Product.find(query).sort(sortOption);
    res.json({ count: products.length, products });
  } catch (error) {
    console.error('getAllProducts error:', error);
    res.status(500).json({ message: error.message || 'Failed to fetch products' });
  }
};

exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json({ product });
  } catch (error) {
    console.error('getProductById error:', error);
    res.status(400).json({ message: error.message || 'Invalid product ID' });
  }
};

exports.createProduct = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
  }

  try {
    const { name, brand, region, description, category, price, stock, image } = req.body;
    const rawImage = normalizeImageValue(image);
    let imageUrl = rawImage;
    let imagePublicId = '';

    if (req.file && req.file.buffer) {
      const uploaded = await uploadBufferToCloudinary(req.file.buffer);
      if (!uploaded || !uploaded.secure_url) {
        return res.status(502).json({ message: 'Cloudinary did not return an image URL' });
      }
      imageUrl = uploaded.secure_url;
      imagePublicId = uploaded.public_id || '';
    }

    if (!imageUrl) {
      return res
        .status(400)
        .json({ message: 'Please upload a product image or provide an image URL' });
    }

    const product = await Product.create({
      name: typeof name === 'string' ? name.trim() : name,
      brand: (typeof brand === 'string' ? brand.trim() : '') || 'ShopSphere Partner',
      region: (typeof region === 'string' ? region.trim() : '') || 'India & Asia',
      description: typeof description === 'string' ? description.trim() : description,
      category: typeof category === 'string' ? category.trim() : category,
      price: Number(price),
      stock: Number(stock),
      image: String(imageUrl),
      imagePublicId,
    });

    await AuditLog.create({
      admin: req.user._id,
      action: 'CREATE_PRODUCT',
      targetType: 'Product',
      targetId: product._id.toString(),
      details: `Created product "${product.name}" (${product.brand}) in ${product.category} [${product.region}]`,
    });

    res.status(201).json({ message: 'Product created successfully', product });
  } catch (error) {
    console.error('createProduct error:', error);
    res.status(500).json({ message: error.message || 'Failed to create product' });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const { name, brand, region, description, category, price, stock, image } = req.body;
    const rawImage = normalizeImageValue(image);

    if (req.file && req.file.buffer) {
      const uploaded = await uploadBufferToCloudinary(req.file.buffer);
      if (!uploaded || !uploaded.secure_url) {
        return res.status(502).json({ message: 'Cloudinary did not return an image URL' });
      }
      const oldPublicId = product.imagePublicId;
      product.image = uploaded.secure_url;
      product.imagePublicId = uploaded.public_id || '';
      if (oldPublicId) {
        await deleteFromCloudinary(oldPublicId);
      }
    } else if (rawImage && rawImage !== product.image) {
      const oldPublicId = product.imagePublicId;
      product.image = String(rawImage);
      product.imagePublicId = '';
      if (oldPublicId) {
        await deleteFromCloudinary(oldPublicId);
      }
    }

    if (name !== undefined && typeof name === 'string') product.name = name.trim();
    if (brand !== undefined && typeof brand === 'string') product.brand = brand.trim();
    if (region !== undefined && typeof region === 'string') product.region = region.trim();
    if (description !== undefined && typeof description === 'string') {
      product.description = description.trim();
    }
    if (category !== undefined && typeof category === 'string') {
      product.category = category.trim();
    }
    if (price !== undefined && price !== '') product.price = Number(price);
    if (stock !== undefined && stock !== '') product.stock = Number(stock);

    await product.save();

    await AuditLog.create({
      admin: req.user._id,
      action: 'UPDATE_PRODUCT',
      targetType: 'Product',
      targetId: product._id.toString(),
      details: `Updated product "${product.name}" (Stock: ${product.stock}, Price: ${product.price})`,
    });

    res.json({ message: 'Product updated successfully', product });
  } catch (error) {
    console.error('updateProduct error:', error);
    res.status(500).json({ message: error.message || 'Failed to update product' });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const deletedName = product.name;
    const deletedId = product._id.toString();

    if (product.imagePublicId) {
      await deleteFromCloudinary(product.imagePublicId);
    }
    await product.deleteOne();

    await AuditLog.create({
      admin: req.user._id,
      action: 'DELETE_PRODUCT',
      targetType: 'Product',
      targetId: deletedId,
      details: `Deleted product "${deletedName}"`,
    });

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('deleteProduct error:', error);
    res.status(500).json({ message: error.message || 'Failed to delete product' });
  }
};