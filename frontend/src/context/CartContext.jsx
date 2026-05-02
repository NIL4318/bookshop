import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState({ items: [], totalPrice: 0 });
  const [cartLoading, setCartLoading] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      fetchCart();
    } else {
      // clear cart state on logout
      setCart({ items: [], totalPrice: 0 });
    }
  }, [user]);

  const fetchCart = async () => {
    try {
      setCartLoading(true);
      const { data } = await api.get('/cart');
      setCart(data);
    } catch (err) {
      console.error('Failed to load cart:', err.message);
    } finally {
      setCartLoading(false);
    }
  };

  const addToCart = async (bookId, qty = 1) => {
    const { data } = await api.post('/cart/add', { bookId, qty });
    setCart(data);
  };

  const updateQty = async (bookId, qty) => {
    const { data } = await api.put('/cart/update', { bookId, qty });
    setCart(data);
  };

  const removeItem = async (bookId) => {
    const { data } = await api.delete(`/cart/remove/${bookId}`);
    setCart(data);
  };

  const clearCart = async () => {
    await api.delete('/cart/clear');
    setCart({ items: [], totalPrice: 0 });
  };

  // total number of items in cart
  const cartCount = cart.items
    ? cart.items.reduce((acc, item) => acc + item.qty, 0)
    : 0;

  return (
    <CartContext.Provider
      value={{ cart, cartLoading, fetchCart, addToCart, updateQty, removeItem, clearCart, cartCount }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);