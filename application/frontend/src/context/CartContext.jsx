
/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../services/api.js';
import { toast } from '../services/toastService.js';

export const CartContext = createContext();

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [cartLoading, setCartLoading] = useState(false);

  // Fetch cart from backend
  const fetchCart = useCallback(async () => {
    if (!localStorage.getItem('token')) {
      setCartItems([]);
      return;
    }

    try {
      setCartLoading(true);

      const response = await apiRequest('/cart');

      const formattedItems = response.items.map((item) => ({
        id: item.product_id,
        name: item.name,
        category: item.category,
        price: Number(item.price),
        image_url: item.image_url,
        quantity: item.quantity,
        subtotal: Number(item.subtotal),
      }));

      setCartItems(formattedItems);
    } catch (error) {
      console.error('Fetch cart error:', error.message);
      toast.error(error.message || 'Unable to load your cart.');
    } finally {
      setCartLoading(false);
    }
  }, []);

  // Load cart on login and clear it on logout
  useEffect(() => {
    const handleAuthChange = () => {
      if (localStorage.getItem('token')) {
        fetchCart();
      } else {
        setCartItems([]);
      }
    };

    handleAuthChange();

    window.addEventListener('authChanged', handleAuthChange);

    return () => {
      window.removeEventListener('authChanged', handleAuthChange);
    };
  }, [fetchCart]);

  // Add product to database cart
  const addToCart = async (product) => {
    await apiRequest('/cart', {
      method: 'POST',
      body: JSON.stringify({
        productId: product.id,
        quantity: 1,
      }),
    });

    await fetchCart();
  };

  // Update product quantity
  const updateQuantity = async (productId, quantity) => {
    if (quantity <= 0) {
      await removeFromCart(productId);
      return;
    }

    await apiRequest(`/cart/${productId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity }),
    });

    await fetchCart();
  };

  // Remove product from cart
  const removeFromCart = async (productId) => {
    await apiRequest(`/cart/${productId}`, {
      method: 'DELETE',
    });

    await fetchCart();
  };

  // Clear entire cart
  const clearCart = async () => {
    await apiRequest('/cart', {
      method: 'DELETE',
    });

    setCartItems([]);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartLoading,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        fetchCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
