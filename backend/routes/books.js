const express = require('express');
const router = express.Router();
const {
  getBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  addReview,
} = require('../controllers/bookController');
const { protect, isAdmin } = require('../middleware/authMiddleware');

router.get('/', getBooks);
router.get('/:id', getBookById);
router.post('/', protect, isAdmin, createBook);
router.put('/:id', protect, isAdmin, updateBook);
router.delete('/:id', protect, isAdmin, deleteBook);
router.post('/:id/review', protect, addReview);

module.exports = router;