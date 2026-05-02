import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import Spinner from '../../components/Spinner';
import toast from 'react-hot-toast';

const ORDER_STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

const statusColors = {
  Pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  Processing: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  Shipped: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  Delivered: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  Cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

const ManageOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('All');
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const { data } = await api.get('/admin/orders');
      setOrders(data);
    } catch (err) {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setUpdatingId(orderId);
      const { data } = await api.put(`/admin/orders/${orderId}/status`, {
        status: newStatus,
      });
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, status: data.status } : o))
      );
      toast.success(`Order marked as ${newStatus}`);
    } catch {
      toast.error('Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredOrders =
    filterStatus === 'All'
      ? orders
      : orders.filter((o) => o.status === filterStatus);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-72">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Manage Orders ({filteredOrders.length})
        </h1>

        {/* Filter tabs */}
        <div className="flex flex-wrap gap-1.5">
          {['All', ...ORDER_STATUSES].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                filterStatus === status
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              {status}
              {status !== 'All' && (
                <span className="ml-1 opacity-70">
                  ({orders.filter((o) => o.status === status).length})
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="text-center py-16 text-gray-500 dark:text-gray-400">
          <span className="text-5xl block mb-3">📭</span>
          <p>No orders with this status</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <div
              key={order._id}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-5"
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                {/* Left side - order info */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    <span className="font-mono text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded">
                      {order.orderId}
                    </span>
                    <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${statusColors[order.status]}`}>
                      {order.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-gray-500 dark:text-gray-400 text-xs mb-0.5">Customer</p>
                      <p className="font-medium text-gray-800 dark:text-white">
                        {order.user?.name || 'Unknown'}
                      </p>
                      <p className="text-xs text-gray-500">{order.user?.email}</p>
                    </div>

                    <div>
                      <p className="text-gray-500 dark:text-gray-400 text-xs mb-0.5">
                        Shipping To
                      </p>
                      <p className="text-gray-700 dark:text-gray-300 text-xs leading-relaxed">
                        {order.shippingAddress?.name}<br />
                        {order.shippingAddress?.city} - {order.shippingAddress?.pincode}
                      </p>
                    </div>
                  </div>

                  {/* Order items */}
                  <div className="mt-3 flex gap-2 flex-wrap">
                    {order.items.map((item, idx) => (
                      <span key={idx} className="text-xs bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-400 px-2 py-1 rounded-lg">
                        {item.title} × {item.qty}
                      </span>
                    ))}
                  </div>

                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                    Placed: {new Date(order.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                    {' • '}Payment: {order.paymentMethod}
                  </p>
                </div>

                {/* Right side - amount + status update */}
                <div className="md:text-right flex md:flex-col items-center md:items-end gap-3">
                  <p className="text-xl font-bold text-gray-900 dark:text-white">
                    ₹{order.totalPrice}
                  </p>

                  <select
                    value={order.status}
                    onChange={(e) => handleStatusChange(order._id, e.target.value)}
                    disabled={updatingId === order._id || order.status === 'Delivered' || order.status === 'Cancelled'}
                    className="text-sm border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>

                  {updatingId === order._id && (
                    <span className="text-xs text-blue-600 animate-pulse">Updating...</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ManageOrders;