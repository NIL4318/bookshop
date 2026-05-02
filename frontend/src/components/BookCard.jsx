import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import StarRating from './StarRating';

const BookCard = ({ book, wishlistIds = [], onWishlistUpdate }) => {
  const { addToCart } = useCart();
  const { user } = useAuth();

  const isWishlisted = wishlistIds.includes(book._id);

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to add to cart');
      return;
    }
    try {
      await addToCart(book._id, 1);
      toast.success('Added to cart! 🛒');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add to cart');
    }
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login first');
      return;
    }
    try {
      if (isWishlisted) {
        await api.delete(`/auth/wishlist/${book._id}`);
        toast.success('Removed from wishlist');
      } else {
        await api.post(`/auth/wishlist/${book._id}`);
        toast.success('Added to wishlist! ❤️');
      }
      onWishlistUpdate && onWishlistUpdate();
    } catch (err) {
      toast.error('Something went wrong');
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group flex flex-col">
      <Link to={`/books/${book._id}`} className="block relative">
        <div className="overflow-hidden h-52 bg-gray-100 dark:bg-gray-700">
          <img
            src={book.image || `https://via.placeholder.com/200x280?text=${book.title}`}
            alt={book.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              e.target.src = `https://via.placeholder.com/200x280/6366f1/ffffff?text=📚`;
            }}
          />
        </div>

        {/* out of stock overlay */}
        {book.stock === 0 && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <span className="text-white font-bold text-sm bg-red-500 px-3 py-1 rounded-full">
              Out of Stock
            </span>
          </div>
        )}

        {/* category badge */}
        <span className="absolute top-2 left-2 bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">
          {book.category}
        </span>

        {/* wishlist button */}
        <button
          onClick={handleWishlist}
          className={`absolute top-2 right-2 w-7 h-7 rounded-full bg-white dark:bg-gray-800 shadow flex items-center justify-center text-sm transition-colors ${
            isWishlisted ? 'text-red-500' : 'text-gray-400 hover:text-red-400'
          }`}
        >
          {isWishlisted ? '❤️' : '🤍'}
        </button>
      </Link>

      <div className="p-3 flex flex-col flex-1">
        <Link to={`/books/${book._id}`}>
          <h3 className="font-semibold text-gray-800 dark:text-white text-sm line-clamp-2 mb-0.5 leading-snug hover:text-blue-600 dark:hover:text-blue-400">
            {book.title}
          </h3>
          <p className="text-gray-500 dark:text-gray-400 text-xs mb-1.5">{book.author}</p>

          <div className="flex items-center gap-1 mb-2">
            <StarRating rating={book.rating} />
            <span className="text-xs text-gray-400">({book.numReviews})</span>
          </div>

          <div className="flex items-center justify-between mb-2">
            <span className="text-lg font-bold text-gray-900 dark:text-white">
              ₹{book.price}
            </span>
            <span
              className={`text-xs font-medium ${
                book.stock > 0 ? 'text-green-600' : 'text-red-500'
              }`}
            >
              {book.stock > 0 ? `${book.stock} left` : 'Out of stock'}
            </span>
          </div>
        </Link>

        <button
          onClick={handleAddToCart}
          disabled={book.stock === 0}
          className="w-full mt-auto bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 dark:disabled:bg-gray-600 disabled:cursor-not-allowed text-white py-2 rounded-lg text-sm font-medium transition-colors"
        >
          {book.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
};

export default BookCard;