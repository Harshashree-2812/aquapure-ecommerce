import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { loadUserCart, saveUserCart, SEED_PRODUCTS, subscribeProducts } from '../services/storeService';
import type { CartItem, Product } from '../types';
import { useAuth } from './AuthContext';

interface CartContextValue {
  products: Product[];
  items: CartItem[];
  totalCount: number;
  subtotal: number;
  retailSavings: number;
  addToCart: (product: Product, qty?: number) => void;
  updateQty: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user, isApprovedDealer } = useAuth();
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    return subscribeProducts(setProducts);
  }, []);

  useEffect(() => {
    if (!user) {
      return;
    }
    loadUserCart(user.uid, products).then(setItems);
  }, [user, products]);

  const activeItems = useMemo(() => (user ? items : []), [user, items]);

  const persist = (next: CartItem[]) => {
    setItems(next);
    if (user) {
      saveUserCart(user.uid, next);
    }
  };

  const addToCart = (product: Product, qty?: number) => {
    const minQty = isApprovedDealer ? product.minDealerQty : 1;
    const addAmount = Math.max(minQty, qty ?? minQty);
    const existing = items.find((i) => i.product.id === product.id);
    if (existing) {
      const next = items.map((i) =>
        i.product.id === product.id
          ? { ...i, quantity: Math.min(product.stock, i.quantity + (qty ?? 1)) }
          : i
      );
      persist(next);
    } else {
      persist([...items, { product, quantity: Math.min(product.stock, addAmount) }]);
    }
  };

  const updateQty = (productId: string, qty: number) => {
    const target = items.find((i) => i.product.id === productId);
    if (!target) return;
    const minQty = isApprovedDealer ? target.product.minDealerQty : 1;
    if (qty < minQty) {
      if (qty <= 0) {
        removeFromCart(productId);
      } else {
        persist(items.map((i) => (i.product.id === productId ? { ...i, quantity: minQty } : i)));
      }
      return;
    }
    persist(
      items.map((i) =>
        i.product.id === productId
          ? { ...i, quantity: Math.min(target.product.stock, qty) }
          : i
      )
    );
  };

  const removeFromCart = (productId: string) => {
    persist(items.filter((i) => i.product.id !== productId));
  };

  const clearCart = () => persist([]);

  const summary = useMemo(() => {
    const totalCount = activeItems.reduce((s, i) => s + i.quantity, 0);
    const subtotal = activeItems.reduce(
      (s, i) =>
        s + (isApprovedDealer ? i.product.dealerPrice : i.product.price) * i.quantity,
      0
    );
    const retailTotal = activeItems.reduce((s, i) => s + i.product.price * i.quantity, 0);
    return {
      totalCount,
      subtotal,
      retailSavings: isApprovedDealer ? Math.max(0, retailTotal - subtotal) : 0,
    };
  }, [activeItems, isApprovedDealer]);

  return (
    <CartContext.Provider
      value={{
        products,
        items: activeItems,
        ...summary,
        addToCart,
        updateQty,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
