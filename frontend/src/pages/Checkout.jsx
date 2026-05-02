import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';

const Checkout = () => {
  const { cart, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: '',
    address: '',
    city: '',
    pincode: '',
  });

  const [paymentMethod, setPaymentMethod] = useState('COD');

  const handleChange = (e) => {
    setFormData((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  const validate = () => {
    // basic validation - should improve later
    if (!formData.name || !formData.phone || !formData.address || !formData.city || !formData.pincode) {
      toast.error('Please fill all required fields');
      return false;
    }
    if (formData.phone.length !== 10) {
      toast.error('Please enter a valid 10-digit phone number');
      return false;
    }
    if (formData.pincode.length !== 6) {
      toast.error('Please enter a valid 6-digit pincode');
      return false;
    }
    return true;
  };

  const handlePlaceOrder = async () => {
    if (!validate()) return;

    if (!cart.items || cart.items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    try {
      setLoading(true);
      const { data } = await api.post('/orders', {
        shippingAddress: formData,
        paymentMethod,
      });

      await clearCart();
      toast.success('Order placed successfully! 🎉');
      navigate('/orders');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  const deliveryFee = cart.totalPrice >= 499 ? 0 : 49;
  const grandTotal = cart.totalPrice + deliveryFee;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Checkout</h1>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Left - Shipping form */}
        <div className="flex-1 space-y-5">
          {/* Shipping address */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-5 flex items-center gap-2">
              <span>📍</span> Shipping Address
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { name: 'name', label: 'Full Name', placeholder: 'Rahul Sharma', colSpan: false },
                { name: 'phone', label: 'Phone Number', placeholder: '9876543210', colSpan: false },
                { name: 'address', label: 'Address', placeholder: 'House No., Street, Area', colSpan: true },
                { name: 'city', label: 'City', placeholder: 'Mumbai', colSpan: false },
                { name: 'pincode', label: 'Pincode', placeholder: '400001', colSpan: false },
              ].map((field) => (
                <div key={field.name} className={field.colSpan ? 'sm:col-span-2' : ''}>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    {field.label} *
                  </label>
                  <input
                    type={field.name === 'phone' || field.name === 'pincode' ? 'number' : 'text'}
                    name={field.name}
                    value={formData[field.name]}
                    onChange={handleChange}
                    placeholder={field.placeholder}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Payment method */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
              <span>💳</span> Payment Method
            </h2>

            <div className="space-y-3">
              {[
                { value: 'COD', label: 'Cash on Delivery', icon: '💵', desc: 'Pay when you receive' },
                { value: 'UPI', label: 'UPI Payment', icon: '📱', desc: 'GPay, PhonePe, Paytm' },
                { value: 'Card', label: 'Credit/Debit Card', icon: '💳', desc: 'Visa, Mastercard, Rupay' },
              ].map((opt) => (
                <label
                  key={opt.value}
                  className={`flex items-center gap-3 p-4 border rounded-xl cursor-pointer transition-colors ${
                    paymentMethod === opt.value
                      ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-200 dark:border-gray-600 hover:border-blue-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={opt.value}
                    checked={paymentMethod === opt.value}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="accent-blue-600"
                  />
                  <span className="text-xl">{opt.icon}</span>
                  <div>
                    <p className="text-sm font-medium text-gray-800 dark:text-white">
                      {opt.label}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{opt.desc}</p>
                  </div>
                </label>
              ))}
            </div>

            {/* show note for non-COD since we don't have real gateway */}
            {paymentMethod !== 'COD' && (
              <p className="text-xs text-amber-600 dark:text-amber-400 mt-3 bg-amber-50 dark:bg-amber-900/20 p-2 rounded-lg">
                ⚠️ Online payment gateway not integrated yet. Order will be placed as COD.
              </p>
            )}
          </div>
        </div>

        {/* Right - Order summary */}
        <div className="lg:w-80 flex-shrink-0">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-5 sticky top-20">
            <h3 className="font-semibold text-gray-800 dark:text-white mb-4">
              Order Summary
            </h3>

            <div className="max-h-52 overflow-y-auto space-y-3 mb-4 pr-1">
              {cart.items?.map((item) => (
                <div key={item._id} className="flex gap-2 items-center">
                  <img
                    src={item.book?.image}
                    alt={item.book?.title}
                    className="w-10 h-14 rounded object-cover flex-shrink-0"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/40x56/6366f1/ffffff?text=📚';
                    }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-gray-700 dark:text-gray-300 truncate font-medium">
                      {item.book?.title}
                    </p>
                    <p className="text-xs text-gray-500">Qty: {item.qty}</p>
                  </div>
                  <span className="text-sm font-semibold text-gray-800 dark:text-white flex-shrink-0">
                    ₹{item.price * item.qty}
                  </span>
                </div>
              ))}
            </div>

            <hr className="dark:border-gray-700 mb-3" />

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Subtotal</span>
                <span>₹{cart.totalPrice}</span>
              </div>
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Delivery</span>
                <span className={deliveryFee === 0 ? 'text-green-600' : ''}>
                  {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
                </span>
              </div>
            </div>

            <hr className="dark:border-gray-700 my-3" />

            <div className="flex justify-between font-bold text-gray-900 dark:text-white text-base mb-5">
              <span>Grand Total</span>
              <span>₹{grandTotal}</span>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={loading}
              className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white py-3.5 rounded-xl font-bold transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Placing Order...
                </>
              ) : (
                '✅ Place Order'
              )}
            </button>

            <p className="text-center text-xs text-gray-400 mt-3">
              🔒 Secure checkout
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;