require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('../models/Product');
const connectDB = require('../config/db');

const SEED_PRODUCTS = [
  {
    name: 'Lava Agni 3 5G Dual-AMOLED (8GB / 256GB)',
    brand: 'Lava (Made in India)',
    region: 'India & Asia',
    description:
      'Made-in-India 5G smartphone featuring MediaTek Dimensity 7300X, dual AMOLED screens, 50MP OIS main camera, and 66W fast charging.',
    category: 'Smartphones',
    price: 22999,
    stock: 14,
    image: 'https://placehold.co/600x600?text=Lava+Agni+3+5G',
    imagePublicId: '',
  },
  {
    name: 'Lava Virat Curve 5G (6GB / 128GB)',
    brand: 'Lava (Made in India)',
    region: 'India & Asia',
    description:
      '6.67-inch curved AMOLED display smartphone with MediaTek Dimensity 7100, 50MP main camera, and fast charging.',
    category: 'Smartphones',
    price: 22999,
    stock: 20,
    image: 'https://placehold.co/600x600?text=Lava+Virat+Curve+5G',
    imagePublicId: '',
  },
  {
    name: 'CMF by Nothing Phone 2 Pro 5G (8GB / 256GB)',
    brand: 'CMF by Nothing (India / UK)',
    region: 'India & Asia',
    description:
      'Ultra-slim modular smartphone with 6.77-inch 120Hz Flexible AMOLED, Dimensity 7300 Pro 5G, and triple camera system.',
    category: 'Smartphones',
    price: 18999,
    stock: 19,
    image: 'https://placehold.co/600x600?text=CMF+Phone+2+Pro+5G',
    imagePublicId: '',
  },
  {
    name: 'boAt Nirvana Ion ANC True Wireless Earbuds',
    brand: 'boAt (Made in India)',
    region: 'India & Asia',
    description:
      'Top-selling 32dB Active Noise Cancellation TWS earbuds with Crystal Bionic Sound and long battery life.',
    category: 'Electronics',
    price: 2499,
    stock: 34,
    image: 'https://placehold.co/600x600?text=boAt+Nirvana+Ion+ANC',
    imagePublicId: '',
  },
  {
    name: 'Noise ColorFit Pro 5 Max AMOLED Smartwatch',
    brand: 'Noise (Made in India)',
    region: 'India & Asia',
    description:
      '1.96-inch AMOLED smartwatch engineered in India with Bluetooth calling, SpO2/HR tracking, and 100+ sports modes.',
    category: 'Electronics',
    price: 4499,
    stock: 26,
    image: 'https://placehold.co/600x600?text=Noise+ColorFit+Pro+5+Max',
    imagePublicId: '',
  },
  {
    name: 'Fabindia Handloom Indigo Cotton Long Kurta',
    brand: 'Fabindia (Made in India)',
    region: 'India & Asia',
    description:
      'Breathable handloom indigo cotton kurta crafted by Indian artisans for everyday comfort and festive wear.',
    category: 'Fashion',
    price: 2290,
    stock: 15,
    image: 'https://placehold.co/600x600?text=Fabindia+Indigo+Kurta',
    imagePublicId: '',
  },
];

const seedProducts = async () => {
  try {
    await connectDB();

    const existingCount = await Product.countDocuments();
    if (existingCount > 0) {
      console.log(
        `Catalog already has ${existingCount} products in MongoDB. Skipping seed to protect existing items.`
      );
      await mongoose.connection.close();
      process.exit(0);
    }

    await Product.insertMany(SEED_PRODUCTS);
    console.log(`Seeded ${SEED_PRODUCTS.length} products into MongoDB.`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    await mongoose.connection.close();
    process.exit(1);
  }
};

seedProducts();