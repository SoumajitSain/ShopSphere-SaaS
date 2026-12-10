const User = require('../models/User');
const Product = require('../models/Product');
const AuditLog = require('../models/AuditLog');

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ count: users.length, users });
  } catch (error) {
    console.error('getAllUsers error:', error);
    res.status(500).json({ message: error.message || 'Failed to fetch users' });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    if (req.user._id.toString() === req.params.id) {
      return res.status(400).json({ message: 'You cannot delete your own admin account' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const deletedEmail = user.email;
    const deletedId = user._id.toString();

    await user.deleteOne();

    await AuditLog.create({
      admin: req.user._id,
      action: 'DELETE_USER',
      targetType: 'User',
      targetId: deletedId,
      details: `Removed user account "${deletedEmail}"`,
    });

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('deleteUser error:', error);
    res.status(500).json({ message: error.message || 'Failed to delete user' });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    const [products, totalUsers, recentLogs] = await Promise.all([
      Product.find(),
      User.countDocuments(),
      AuditLog.find().populate('admin', 'name email').sort({ createdAt: -1 }).limit(15),
    ]);

    const totalProducts = products.length;
    const lowStockCount = products.filter((p) => p.stock > 0 && p.stock <= 5).length;
    const outOfStockCount = products.filter((p) => p.stock <= 0).length;
    const inventoryValue = products.reduce(
      (sum, p) => sum + Number(p.price || 0) * Number(p.stock || 0),
      0
    );

    res.json({
      totalProducts,
      totalUsers,
      lowStockCount,
      outOfStockCount,
      inventoryValue,
      recentLogs,
    });
  } catch (error) {
    console.error('getDashboardStats error:', error);
    res.status(500).json({ message: error.message || 'Failed to load dashboard stats' });
  }
};

exports.clearAuditLogs = async (req, res) => {
  try {
    const result = await AuditLog.deleteMany({});
    res.json({
      message: 'Audit activity cleared',
      deletedCount: result.deletedCount || 0,
    });
  } catch (error) {
    console.error('clearAuditLogs error:', error);
    res.status(500).json({ message: error.message || 'Failed to clear audit logs' });
  }
};