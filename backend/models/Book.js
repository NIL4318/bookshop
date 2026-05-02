const mongoose = require('mongoose');

// sub schema for reviews
const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    name: String,
    rating: { type: Number, required: true },
    comment: String,
  },
  { timestamps: true }
);

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    author: { type: String, required: true },
    description: { type: String, default: '' },
    price: { type: Number, required: true },
    category: {
      type: String,
      enum: ['Fiction', 'Tech', 'Self-Help', 'Biography', 'Science', 'History', 'Romance', 'Mystery'],
      required: true,
    },
    stock: { type: Number, default: 0 },
    image: { type: String, default: '' },
    reviews: [reviewSchema],
    rating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Book', bookSchema);