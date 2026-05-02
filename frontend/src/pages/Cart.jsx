import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import Spinner from '../components/Spinner';
import toast from 'react-hot-toast';

const Cart = () => {
  const { cart, cartLoading, updateQty, removeItem } = useCart();
  const navigate = useNavigate();

  const handleQtyChange = async (bookId, newQty) => {
    try {
      await updateQty(bookId, newQty);
    } catch (err) {
      toast.error('Failed to update quantity');
    }
  };

  const handleRemove = async (bookId) => {
    try {
      await removeItem(bookId);
      toast.success('Item removed from cart');
    } catch {
      toast.error('Failed to remove item');
    }
  };

  if (cartLoading) {
    return (
      <div className="flex justify-center items-center h-72">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!cart.items || cart.items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <span className="text-8xl block mb-4">🛒</span>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
          Your cart is empty
        </h2>
        <p className="text-gray-500 dark:text-gray-400 mb-6">
          Looks like you haven't added any books yet
        </p>
        <Link
          to="/"
          className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-semibold transition-colors inline-block"
        >
          Browse Books
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
        Your Cart ({cart.items.length} item{cart.items.length !== 1 ? 's' : ''})
      </h1>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Cart items */}
        <div className="flex-1 space-y-4">
          {cart.items.map((item) => (
            <div
              key={item._id}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 flex gap-4"
            >
              <Link to={`/books/${item.book._id}`} className="flex-shrink-0">
                <img
                  src={item.book.image || 'https://via.placeholder.com/80x110?text=📚'}
                  alt={item.book.title}
                  className="w-20 h-28 object-cover rounded-lg"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/80x110/6366f1/ffffff?text=📚';
                  }}
                />
              </Link>

              <div className="flex-1 min-w-0">
                <Link to={`/books/${item.book._id}`}>
                  <h3 className="font-semibold text-gray-800 dark:text-white text-sm md:text-base line-clamp-2 hover:text-blue-600">
                    {item.book.title}
                  </h3>
                </Link>
                <p className="text-gray-500 dark:text-gray-400 text-xs mt-0.5">
                  {item.book.author}
                </p>

                <div className="flex items-center justify-between mt-3 flex-wrap gap-2">
                  <span className="font-bold text-gray-900 dark:text-white text-lg">
                    ₹{item.price}
                  </span>

                  {/* qty controls */}
                  <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden">
                    <button
                      onClick={() => handleQtyChange(item.book._id, item.qty - 1)}
                      className="px-3 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm transition-colors"
                    >
                      −
                    </button>
                    <span className="px-3 py-1.5 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-white min-w-[32px] text-center">
                      {item.qty}
                    </span>
                    <button
                      onClick={() => handleQtyChange(item.book._id, item.qty + 1)}
                      className="px-3 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-2">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Subtotal:{' '}
                    <span className="font-semibold text-gray-800 dark:text-gray-200">
                      ₹{item.price * item.qty}
                    </span>
                  </p>
                  <button
                    onClick={() => handleRemove(item.book._id)}
                    className="text-red-500 hover:text-red-600 text-xs hover:underline transition-colors"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order summary */}
        <div className="lg:w-72 flex-shrink-0">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-5 sticky top-20">
            <h3 className="font-semibold text-gray-800 dark:text-white mb-4 text-lg">
              Order Summary
            </h3>

            <div className="space-y-2 text-sm">
              {cart.items.map((item) => (
                <div key={item._id} className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span className="truncate mr-2 max-w-[160px]">
                    {item.book.title} × {item.qty}
                  </span>
                  <span className="flex-shrink-0 font-medium">₹{item.price * item.qty}</span>
                </div>
              ))}
            </div>

            <hr className="my-4 dark:border-gray-700" />

            <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-1">
              <span>Subtotal</span>
              <span>₹{cart.totalPrice}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-1">
              <span>Delivery</span>
              <span className={cart.totalPrice >= 499 ? 'text-green-600 font-medium' : ''}>
                {cart.totalPrice >= 499 ? 'FREE' : '₹49'}
              </span>
            </div>

            <hr className="my-3 dark:border-gray-700" />

            <div className="flex justify-between font-bold text-gray-900 dark:text-white text-base">
              <span>Total</span>
              <span>₹{cart.totalPrice >= 499 ? cart.totalPrice : cart.totalPrice + 49}</span>
            </div>

            {cart.totalPrice < 499 && (
              <p className="text-xs text-blue-600 mt-2">
                Add ₹{499 - cart.totalPrice} more for free delivery!
              </p>
            )}

            <button
              onClick={() => navigate('/checkout')}
              className="w-full mt-5 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold transition-colors"
            >
              Proceed to Checkout
            </button>

            <Link
              to="/"
              className="block text-center text-sm text-blue-600 hover:text-blue-700 mt-3"
            >
              ← Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;