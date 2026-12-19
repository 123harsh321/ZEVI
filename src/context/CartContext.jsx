import { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext(null);

const CART_STORAGE_KEY = 'zevi_cart_v1';
const PROMO_STORAGE_KEY = 'zevi_promo_v1';

export const FREE_SHIPPING_THRESHOLD = 2999;

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [promoCode, setPromoCode] = useState(() => {
    try {
      return localStorage.getItem(PROMO_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(PROMO_STORAGE_KEY, promoCode);
    } catch {
      // Ignore storage quota errors
    }
  }, [promoCode]);

  const addToCart = (product, size = 'M', color = null, quantity = 1, openDrawer = true) => {
    const selectedColor = color || product.colors?.[0]?.name || 'Obsidian Black';
    setItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) =>
          item.id === product.id &&
          item.size === size &&
          item.color === selectedColor
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity,
        };
        return updated;
      }
      return [
        ...prev,
        {
          id: product.id,
          slug: product.slug,
          name: product.name,
          price: product.price,
          image: product.images[0],
          category: product.category,
          size,
          color: selectedColor,
          quantity,
        },
      ];
    });
    if (openDrawer) {
      setIsDrawerOpen(true);
    }
  };

  const updateQuantity = (id, size, color, delta) => {
    setItems((prev) =>
      prev
        .map((item) => {
          if (item.id === id && item.size === size && item.color === color) {
            const nextQty = item.quantity + delta;
            return nextQty > 0 ? { ...item, quantity: nextQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const removeItem = (id, size, color) => {
    setItems((prev) =>
      prev.filter(
        (item) => !(item.id === id && item.size === size && item.color === color)
      )
    );
  };

  const clearCart = () => {
    setItems([]);
    setPromoCode('');
  };

  const applyPromoCode = (code) => {
    const normalized = code.trim().toUpperCase();
    if (normalized === 'ZEVI10') {
      setPromoCode('ZEVI10');
      return { valid: true, message: 'ZEVI10 applied — 10% off your order.' };
    }
    if (normalized === 'ZEVI15') {
      setPromoCode('ZEVI15');
      return { valid: true, message: 'ZEVI15 applied — 15% VIP discount.' };
    }
    return { valid: false, message: 'Invalid code. Try ZEVI10 for 10% off.' };
  };

  const removePromoCode = () => setPromoCode('');

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountRate = promoCode === 'ZEVI15' ? 0.15 : promoCode === 'ZEVI10' ? 0.1 : 0;
  const discount = Math.round(subtotal * discountRate);
  const shipping = 0;
  const total = Math.max(0, subtotal - discount + shipping);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        discount,
        shipping,
        total,
        promoCode,
        isDrawerOpen,
        setIsDrawerOpen,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        applyPromoCode,
        removePromoCode,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
