import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import BookCard from '../components/BookCard';
import Spinner from '../components/Spinner';

const Wishlist = () => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    try {
      const { data } = await api.get('/auth/wishlist');
      setWishlist(data);
    } catch (err) {
      console.error('Failed to load wishlist:', err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-72">
        <Spinner size="lg" />
      </div>
    );
  }

  if (wishlist.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <span className="text-8xl block mb-4">❤️</span>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
          Your wishlist is empty
        </h2>
        <p className="text-gray-500 dark:text-gray-400 mb-6">
          Save books you love to your wishlist
        </p>

        {/* ✅ FIXED */}
        <a
          href="/"
          className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-semibold transition-colors inline-block"
        >
          Discover Books
        </a>
      </div>
    );
  }

  // ✅ Optimization: compute once instead of inside map
  const wishlistIds = wishlist.map((b) => b._id);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
        My Wishlist ({wishlist.length})
      </h1>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {wishlist.map((book) => (
          <BookCard
            key={book._id}
            book={book}
            wishlistIds={wishlistIds}
            onWishlistUpdate={fetchWishlist}
          />
        ))}
      </div>
    </div>
  );
};

export default Wishlist;