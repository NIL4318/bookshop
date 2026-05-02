import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../utils/api';
import BookCard from '../components/BookCard';
import Spinner from '../components/Spinner';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['All', 'Fiction', 'Tech', 'Self-Help', 'Biography', 'Science', 'History', 'Romance', 'Mystery'];

const Home = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('');
  const [searchParams] = useSearchParams();
  const { user } = useAuth();

  const searchQuery = searchParams.get('search') || '';

  // fetch books whenever filters change
  useEffect(() => {
    fetchBooks();
  }, [selectedCategory, sortBy, currentPage, searchQuery]);

  // reset to page 1 when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory]);

  useEffect(() => {
    if (user) fetchWishlist();
  }, [user]);

  const fetchBooks = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage,
        limit: 12,
      });

      if (searchQuery) params.append('search', searchQuery);
      if (selectedCategory !== 'All') params.append('category', selectedCategory);
      if (sortBy) params.append('sort', sortBy);

      const { data } = await api.get(`/books?${params.toString()}`);
      setBooks(data.books);
      setTotal(data.total);
      setPages(data.pages);
    } catch (err) {
      console.error('Failed to fetch books:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchWishlist = async () => {
    try {
      const { data } = await api.get('/auth/wishlist');
      setWishlistIds(data.map((b) => b._id));
    } catch (err) {
      // ignore - user might not be logged in
    }
  };

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    setCurrentPage(1);
  };

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
    setCurrentPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Hero - only show when not searching */}
      {!searchQuery && (
        <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 rounded-2xl p-8 mb-8 relative overflow-hidden">
          <div className="relative z-10">
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
              Welcome to BookShop 📚
            </h1>
            <p className="text-blue-100 mb-1 text-lg">Discover books you'll love</p>
            <p className="text-blue-200 text-sm">🚚 Free delivery on orders above ₹499</p>
          </div>
          {/* decorative circles */}
          <div className="absolute -right-8 -top-8 w-48 h-48 bg-white opacity-5 rounded-full" />
          <div className="absolute -right-4 -bottom-12 w-64 h-64 bg-white opacity-5 rounded-full" />
        </div>
      )}

      {/* Search result header */}
      {searchQuery && (
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
            Results for:{' '}
            <span className="text-blue-600 dark:text-blue-400">"{searchQuery}"</span>
          </h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
            {total} book{total !== 1 ? 's' : ''} found
          </p>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar filters */}
        <aside className="lg:w-52 flex-shrink-0">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm sticky top-20">
            <h3 className="font-semibold text-gray-800 dark:text-white mb-3 text-sm uppercase tracking-wide">
              Categories
            </h3>
            <div className="flex flex-wrap lg:flex-col gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => handleCategoryChange(cat)}
                  className={`text-sm px-3 py-2 rounded-lg text-left transition-colors ${
                    selectedCategory === cat
                      ? 'bg-blue-600 text-white font-medium'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <hr className="my-4 dark:border-gray-700" />

            <h3 className="font-semibold text-gray-800 dark:text-white mb-3 text-sm uppercase tracking-wide">
              Sort By
            </h3>
            <select
              value={sortBy}
              onChange={handleSortChange}
              className="w-full border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Newest First</option>
              <option value="price_asc">Price: Low → High</option>
              <option value="price_desc">Price: High → Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </aside>

        {/* Main content */}
        <div className="flex-1">
          {loading ? (
            <div className="flex justify-center items-center h-72">
              <Spinner size="lg" />
            </div>
          ) : books.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-72 text-gray-500 dark:text-gray-400">
              <span className="text-6xl mb-4">📭</span>
              <p className="text-xl font-semibold">No books found</p>
              <p className="text-sm mt-1">
                {searchQuery
                  ? 'Try different keywords'
                  : 'No books in this category yet'}
              </p>
            </div>
          ) : (
            <>
              {/* Result count */}
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                Showing {books.length} of {total} books
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                {books.map((book) => (
                  <BookCard
                    key={book._id}
                    book={book}
                    wishlistIds={wishlistIds}
                    onWishlistUpdate={fetchWishlist}
                  />
                ))}
              </div>

              {/* Pagination */}
              {pages > 1 && (
                <div className="flex justify-center items-center gap-2 mt-10">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                    disabled={currentPage === 1}
                    className="px-4 py-2 rounded-lg border dark:border-gray-600 text-sm text-gray-700 dark:text-gray-300 disabled:opacity-40 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  >
                    ← Prev
                  </button>

                  {Array.from({ length: pages }, (_, i) => i + 1).map((pg) => (
                    <button
                      key={pg}
                      onClick={() => setCurrentPage(pg)}
                      className={`w-10 h-10 rounded-lg text-sm font-medium transition-colors ${
                        currentPage === pg
                          ? 'bg-blue-600 text-white'
                          : 'border dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                      }`}
                    >
                      {pg}
                    </button>
                  ))}

                  <button
                    onClick={() => setCurrentPage((p) => Math.min(p + 1, pages))}
                    disabled={currentPage === pages}
                    className="px-4 py-2 rounded-lg border dark:border-gray-600 text-sm text-gray-700 dark:text-gray-300 disabled:opacity-40 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  >
                    Next →
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;