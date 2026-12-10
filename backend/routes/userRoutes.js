const express = require('express');
const {
  getAllUsers,
  deleteUser,
  getDashboardStats,
  clearAuditLogs,
} = require('../controllers/userController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, adminOnly, getAllUsers);
router.get('/dashboard-stats', protect, adminOnly, getDashboardStats);
router.delete('/audit-logs', protect, adminOnly, clearAuditLogs);
router.delete('/:id', protect, adminOnly, deleteUser);

module.exports = router;