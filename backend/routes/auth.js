const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getMe,
  addToWishlist,
  removeFromWishlist,
  getWishlist,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);

// wishlist routes
router.get('/wishlist', protect, getWishlist);
router.post('/wishlist/:bookId', protect, addToWishlist);
router.delete('/wishlist/:bookId', protect, removeFromWishlist);

module.exports = router;