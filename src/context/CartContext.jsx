import { useState, useEffect, useCallback, useRef } from 'react';
import { CartContext } from './useCart';
import { formatProductPrice, parsePrice } from '../utils/formatters';

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('malwa-cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  // Persist cart to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('malwa-cart', JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota or private browsing write failures
    }
  }, [cartItems]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Show toast notification (supports optional actionUrl/actionLabel for WhatsApp receipt fallback)
  const showToast = useCallback((message, product, options = {}) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    const duration = options.duration ?? (options.actionUrl ? 8000 : 2500);
    setToast({
      message,
      product,
      actionUrl: options.actionUrl || null,
      actionLabel: options.actionLabel || null,
      id: Date.now(),
    });
    toastTimerRef.current = setTimeout(() => setToast(null), duration);
  }, []);

  const addToCart = useCallback(
    (product, quantity = 1) => {
      const qty = Math.max(1, parseInt(quantity, 10) || 1);
      const numericPrice = product.numericPrice ?? parsePrice(product.price);
      const formattedPrice = formatProductPrice(product.price ?? numericPrice, product.unit);
      const image = product.image_url || product.image || '/images/category-cakes.webp';

      setCartItems((prev) => {
        const existing = prev.find((item) => item.id === product.id);
        if (existing) {
          return prev.map((item) =>
            item.id === product.id ? { ...item, quantity: item.quantity + qty } : item
          );
        }
        return [
          ...prev,
          {
            ...product,
            image,
            price: formattedPrice,
            numericPrice,
            quantity: qty,
          },
        ];
      });
      showToast(qty > 1 ? `Added ${qty} to cart` : 'Added to cart', { ...product, image });
    },
    [showToast]
  );

  const removeFromCart = useCallback((productId) => {
    setCartItems((prev) => prev.filter((item) => item.id !== productId));
  }, []);

  const updateQuantity = useCallback(
    (productId, quantity) => {
      if (quantity < 1) {
        removeFromCart(productId);
        return;
      }
      setCartItems((prev) =>
        prev.map((item) => (item.id === productId ? { ...item, quantity } : item))
      );
    },
    [removeFromCart]
  );

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cartItems.reduce(
    (sum, item) => sum + (item.numericPrice ?? parsePrice(item.price)) * item.quantity,
    0
  );

  const value = {
    cartItems,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    showToast,
    totalItems,
    totalPrice,
    isCartOpen,
    setIsCartOpen,
    toast,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
