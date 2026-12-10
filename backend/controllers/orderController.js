const Order = require('../models/Order');
const Product = require('../models/Product');

exports.createOrder = async (req, res) => {
  try {
    const { items, paymentMethod, paymentReference, deliveryCity } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty.' });
    }

    if (!['UPI', 'Card', 'Cash on Delivery'].includes(paymentMethod)) {
      return res
        .status(400)
        .json({ message: 'Select a valid payment method: UPI, Card, or Cash on Delivery.' });
    }

    let computedTotal = 0;
    const normalizedItems = [];

    for (const entry of items) {
      const qty = Math.max(1, Number(entry.quantity || 1));
      const product = await Product.findById(entry.productId || entry._id);

      if (!product) {
        return res.status(404).json({ message: 'One of the products no longer exists.' });
      }
      if (product.stock < qty) {
        return res.status(400).json({
          message: `Insufficient stock for "${product.name}". Only ${product.stock} left.`,
        });
      }

      product.stock -= qty;
      await product.save();

      computedTotal += Number(product.price) * qty;
      normalizedItems.push({
        product: product._id,
        name: product.name,
        brand: product.brand || 'ShopSphere Partner',
        price: Number(product.price),
        quantity: qty,
        image: product.image,
      });
    }

    const order = await Order.create({
      user: req.user._id,
      items: normalizedItems,
      totalAmount: computedTotal,
      paymentMethod,
      paymentReference:
        paymentMethod === 'UPI'
          ? paymentReference || 'UPI-INSTANT'
          : paymentMethod === 'Card'
            ? paymentReference || 'CARD-****'
            : 'PAY-ON-DELIVERY',
      deliveryCity: deliveryCity?.trim() || 'Durgapur, WB',
      status: paymentMethod === 'Cash on Delivery' ? 'Pending COD' : 'Paid',
    });

    res.status(201).json({
      message: `Order placed via ${paymentMethod}!`,
      order,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to place order', error: error.message });
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch orders', error: error.message });
  }
};