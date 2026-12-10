import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext({
  items: [],
  addToCart: () => {},
  clearCart: () => {},
  totals: { count: 0, amount: 0 },
});

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem('shopsphere_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('shopsphere_cart', JSON.stringify(items));
  }, [items]);

  const addToCart = (product, quantity = 1) => {
    const qty = Math.max(1, Number(quantity || 1));
    setItems((prev) => {
      const existing = prev.find((i) => i._id === product._id);
      if (existing) {
        const nextQty = Math.min(existing.quantity + qty, Number(product.stock || 99));
        return prev.map((i) => (i._id === product._id ? { ...i, quantity: nextQty } : i));
      }
      return [
        ...prev,
        {
          _id: product._id,
          name: product.name,
          brand: product.brand,
          price: Number(product.price),
          stock: Number(product.stock),
          image: product.image,
          quantity: Math.min(qty, Number(product.stock || 1)),
        },
      ];
    });
  };

  const clearCart = () => setItems([]);

  const totals = useMemo(() => {
    const count = items.reduce((sum, item) => sum + item.quantity, 0);
    const amount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    return { count, amount };
  }, [items]);

  return (
    <CartContext.Provider value={{ items, addToCart, clearCart, totals }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);