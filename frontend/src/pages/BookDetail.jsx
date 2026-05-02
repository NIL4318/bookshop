import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import StarRating from '../components/StarRating';
import toast from 'react-hot-toast';

const BookDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    fetchBook();
  }, [id]);

  useEffect(() => {
    if (user) checkWishlist();
  }, [user, id]);

  const fetchBook = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/books/${id}`);
      setBook(data);
    } catch (err) {
      toast.error('Book not found');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const checkWishlist = async () => {
    try {
      const { data } = await api.get('/auth/wishlist');
      setWishlisted(data.some((b) => b._id.toString() === id));
    } catch {}
  };

  const handleAddToCart = async () => {
    if (!user) {
      toast.error('Please login first');
      navigate('/login');
      return;
    }

    try {
      setAddingToCart(true);
      await addToCart(id, qty);
      toast.success(`${qty} item(s) added to cart! 🛒`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add to cart');
    } finally {
      setAddingToCart(false);
    }
  };

  const handleBuyNow = async () => {
    await handleAddToCart();
    navigate('/cart');
  };

  const toggleWishlist = async () => {
    if (!user) {
      toast.error('Please login first');
      return;
    }

    try {
      if (wishlisted) {
        await api.delete(`/auth/wishlist/${id}`);
        setWishlisted(false);
        toast.success('Removed from wishlist');
      } else {
        await api.post(`/auth/wishlist/${id}`);
        setWishlisted(true);
        toast.success('Added to wishlist ❤️');
      }
    } catch {
      toast.error('Something went wrong');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      toast.error('Please login to write a review');
      return;
    }

    if (rating === 0) {
      toast.error('Please select a rating');
      return;
    }

    try {
      setSubmittingReview(true);
      await api.post(`/books/${id}/review`, { rating, comment });
      toast.success('Review submitted! Thanks 🙏');
      setRating(0);
      setComment('');
      fetchBook();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!book) return null;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">

      {/* Breadcrumb */}
      <nav className="text-sm text-gray-500 mb-6">
        <a href="/">Home</a> /{' '}
        <a href={`/?category=${book.category}`}>{book.category}</a> /{' '}
        {book.title}
      </nav>

      {/* Book Info */}
      <div className="bg-white rounded-xl p-6 shadow">
        <div className="flex flex-col md:flex-row gap-6">

          <img
            src={book.image}
            alt={book.title}
            className="w-64 rounded-lg"
          />

          <div className="flex-1">
            <h1 className="text-2xl font-bold">{book.title}</h1>
            <p className="text-gray-600">by {book.author}</p>

            <div className="flex items-center gap-2 mt-2">
              <StarRating rating={book.rating} />
              <span>{book.rating}</span>
            </div>

            <p className="text-xl font-bold mt-4">₹{book.price}</p>

            <p className="mt-4 text-gray-700">{book.description}</p>

            {/* Actions */}
            <div className="flex gap-3 mt-6">
              <button onClick={handleAddToCart} className="bg-yellow-400 px-4 py-2 rounded">
                Add to Cart
              </button>

              <button onClick={handleBuyNow} className="bg-blue-600 text-white px-4 py-2 rounded">
                Buy Now
              </button>

              <button onClick={toggleWishlist}>
                {wishlisted ? '❤️' : '🤍'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div className="mt-8">
        <h2 className="text-xl font-bold mb-4">Reviews</h2>

        {(book.reviews || []).length === 0 ? (
          <p>No reviews yet</p>
        ) : (
          book.reviews.map((r) => (
            <div key={r._id} className="border-b py-2">
              <p className="font-semibold">{r.name}</p>
              <StarRating rating={r.rating} />
              <p>{r.comment}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default BookDetail;