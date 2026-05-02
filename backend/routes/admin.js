const express = require('express');
const router = express.Router();
const {
  getAllOrders,
  updateOrderStatus,
  getDashboardStats,
  getAllUsers,
} = require('../controllers/adminController');
const { protect, isAdmin } = require('../middleware/authMiddleware');

router.get('/stats', protect, isAdmin, getDashboardStats);
router.get('/orders', protect, isAdmin, getAllOrders);
router.put('/orders/:id/status', protect, isAdmin, updateOrderStatus);
router.get('/users', protect, isAdmin, getAllUsers);

module.exports = router;