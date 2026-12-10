const express = require('express');
const { body } = require('express-validator');
const {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

const productValidation = [
  body('name').trim().notEmpty().withMessage('Product name is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a valid non-negative number'),
  body('stock')
    .isInt({ min: 0 })
    .withMessage('Stock must be a valid non-negative integer'),
];

router.get('/', getAllProducts);
router.get('/:id', getProductById);

router.post(
  '/',
  protect,
  adminOnly,
  upload.single('image'),
  productValidation,
  createProduct
);

router.put(
  '/:id',
  protect,
  adminOnly,
  upload.single('image'),
  updateProduct
);

router.delete('/:id', protect, adminOnly, deleteProduct);

module.exports = router;