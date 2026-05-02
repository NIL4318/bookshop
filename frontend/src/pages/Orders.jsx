import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import Spinner from '../components/Spinner';

const statusColors = {
  Pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  Processing: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  Shipped: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  Delivered: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  Cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

const statusEmoji = {
  Pending: '⏳',
  Processing: '⚙️',
  Shipped: '🚚',
  Delivered: '✅',
  Cancelled: '❌',
};

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const { data } = await api.get('/orders/my');
      setOrders(data);
    } catch (err) {
      console.error('Failed to load orders:', err.message);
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

  if (orders.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <span className="text-8xl block mb-4">🧾</span>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
          No orders yet
        </h2>
        <p className="text-gray-500 dark:text-gray-400 mb-6">
          You haven't placed any orders yet. Start shopping!
        </p>

        {/* ✅ FIXED LINK */}
        <a
          href="/"
          className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-semibold transition-colors inline-block"
        >
          Browse Books
        </a>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
        My Orders ({orders.length})
      </h1>

      <div className="space-y-4">
        {orders.map((order) => (
          <div
            key={order._id}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden"
          >
            <div
              className="flex flex-col sm:flex-row sm:items-center justify-between p-5 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-750 gap-3"
              onClick={() =>
                setExpandedOrder(
                  expandedOrder === order._id ? null : order._id
                )
              }
            >
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-gray-900 dark:text-white text-sm">
                    {order.orderId}
                  </span>
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${statusColors[order.status]}`}
                  >
                    {statusEmoji[order.status]} {order.status}
                  </span>
                </div>

                <div className="flex items-center gap-4 mt-1">
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {new Date(order.createdAt).toLocaleDateString('en-IN')}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {(order.items || []).length} item
                    {(order.items || []).length !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="font-bold text-gray-900 dark:text-white">
                  ₹{order.totalPrice}
                </span>
                <span className="text-gray-400 text-sm">
                  {expandedOrder === order._id ? '▲' : '▼'}
                </span>
              </div>
            </div>

            {expandedOrder === order._id && (
              <div className="border-t dark:border-gray-700 p-5">
                <div className="space-y-3 mb-4">
                  {(order.items || []).map((item, idx) => (
                    <div key={idx} className="flex items-center gap-3">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-12 h-16 rounded object-cover"
                        onError={(e) => {
                          e.target.src =
                            'https://via.placeholder.com/48x64/6366f1/ffffff?text=📚';
                        }}
                      />
                      <div className="flex-1">
                        <p className="text-sm font-medium">
                          {item.title}
                        </p>
                        <p className="text-xs text-gray-500">
                          Qty: {item.qty} × ₹{item.price}
                        </p>
                      </div>
                      <span className="font-semibold">
                        ₹{item.qty * item.price}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 pt-4 border-t text-sm">
                  <div>
                    <p className="font-semibold mb-1">📍 Delivery</p>
                    <p className="text-xs">
                      {order.shippingAddress?.name}<br />
                      {order.shippingAddress?.address}<br />
                      {order.shippingAddress?.city} - {order.shippingAddress?.pincode}
                    </p>
                  </div>

                  <div>
                    <p className="font-semibold mb-1">💳 Payment</p>
                    <p className="text-xs">
                      {order.paymentMethod}<br />
                      ₹{order.totalPrice}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Orders;