import React, { createContext, useContext, useMemo, useState } from 'react';
import type { CartItem, Product } from '../lib/types';
import {
  addToCart,
  calculateCartTotal,
  countCartItems,
  removeFromCart,
  updateCartQuantity,
} from '../lib/orderLogic';

interface CartContextValue {
  items: CartItem[];
  total: number;
  count: number;
  addItem: (product: Product) => void;
  changeQuantity: (productId: string, delta: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      total: calculateCartTotal(items),
      count: countCartItems(items),
      addItem: (product) => setItems((prev) => addToCart(prev, product)),
      changeQuantity: (productId, delta) =>
        setItems((prev) => updateCartQuantity(prev, productId, delta)),
      removeItem: (productId) =>
        setItems((prev) => removeFromCart(prev, productId)),
      clearCart: () => setItems([]),
    }),
    [items]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
