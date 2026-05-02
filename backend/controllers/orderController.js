const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Book = require('../models/Book');

// POST /api/orders - place order from cart
const placeOrder = async (req, res) => {
  const { shippingAddress, paymentMethod } = req.body;

  if (!shippingAddress) {
    return res.status(400).json({ message: 'Shipping address is required' });
  }

  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.book');

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    // build order items from cart data
    const orderItems = cart.items.map((item) => ({
      book: item.book._id,
      title: item.book.title,
      qty: item.qty,
      price: item.price,
      image: item.book.image,
    }));

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      totalPrice: cart.totalPrice,
      shippingAddress,
      paymentMethod: paymentMethod || 'COD',
    });

    // reduce stock for each book
    // TODO: handle edge case if stock runs out between add to cart and checkout
    for (const item of cart.items) {
      await Book.findByIdAndUpdate(item.book._id, {
        $inc: { stock: -item.qty },
      });
    }

    // clear cart after successful order
    await Cart.findOneAndUpdate(
      { user: req.user._id },
      { items: [], totalPrice: 0 }
    );

    res.status(201).json(order);
  } catch (err) {
    console.error('Place order error:', err);
    res.status(500).json({ message: 'Failed to place order' });
  }
};

// GET /api/orders/my - user's own orders
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch orders' });
  }
};

// GET /api/orders/:id
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // user can only see their own orders - unless admin
    if (
      order.user.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ message: 'Not authorized to view this order' });
    }

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch order' });
  }
};

module.exports = { placeOrder, getMyOrders, getOrderById };