const Cart = require('../models/Cart');
const Book = require('../models/Book');

// GET /api/cart
const getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id }).populate('items.book');
    if (!cart) {
      // return empty cart instead of 404
      return res.json({ items: [], totalPrice: 0 });
    }
    res.json(cart);
  } catch (err) {
    res.status(500).json({ message: 'Failed to get cart' });
  }
};

// POST /api/cart/add
const addToCart = async (req, res) => {
  const { bookId, qty = 1 } = req.body;

  try {
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    if (book.stock < qty) {
      return res.status(400).json({ message: 'Not enough stock available' });
    }

    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    // check if already in cart - increase qty
    const existingItem = cart.items.find(
      (item) => item.book.toString() === bookId
    );

    if (existingItem) {
      existingItem.qty += qty;
    } else {
      cart.items.push({ book: bookId, qty, price: book.price });
    }

    // quick total recalculate
    cart.totalPrice = cart.items.reduce(
      (acc, item) => acc + item.price * item.qty,
      0
    );

    await cart.save();
    await cart.populate('items.book');

    res.json(cart);
  } catch (err) {
    console.error('Add to cart error:', err);
    res.status(500).json({ message: 'Failed to add to cart' });
  }
};

// PUT /api/cart/update
const updateCartItem = async (req, res) => {
  const { bookId, qty } = req.body;

  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    const item = cart.items.find((item) => item.book.toString() === bookId);

    if (!item) {
      return res.status(404).json({ message: 'Item not in cart' });
    }

    if (qty <= 0) {
      // remove item if qty is 0 or less
      cart.items = cart.items.filter((item) => item.book.toString() !== bookId);
    } else {
      item.qty = qty;
    }

    cart.totalPrice = cart.items.reduce(
      (acc, item) => acc + item.price * item.qty,
      0
    );

    await cart.save();
    await cart.populate('items.book');

    res.json(cart);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update cart' });
  }
};

// DELETE /api/cart/remove/:bookId
const removeFromCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    cart.items = cart.items.filter(
      (item) => item.book.toString() !== req.params.bookId
    );

    cart.totalPrice = cart.items.reduce(
      (acc, item) => acc + item.price * item.qty,
      0
    );

    await cart.save();
    await cart.populate('items.book');

    res.json(cart);
  } catch (err) {
    res.status(500).json({ message: 'Failed to remove item' });
  }
};

// DELETE /api/cart/clear
const clearCart = async (req, res) => {
  try {
    await Cart.findOneAndUpdate(
      { user: req.user._id },
      { items: [], totalPrice: 0 }
    );
    res.json({ message: 'Cart cleared' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to clear cart' });
  }
};

module.exports = { getCart, addToCart, updateCartItem, removeFromCart, clearCart };