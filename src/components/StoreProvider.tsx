'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { CartItem, Category, Product, PublicUser } from '@/lib/types';

const GUEST_CART_KEY = 'nexora_guest_cart';

interface ToastState {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface StoreContextValue {
  user: PublicUser | null;
  authLoading: boolean;
  products: Product[];
  categories: Category[];
  catalogLoading: boolean;
  cart: CartItem[];
  cartCount: number;
  cartStorageMode: 'localStorage' | 'database';
  refreshCatalog: () => Promise<void>;
  refreshCart: () => Promise<void>;
  addToCart: (productId: string, quantity?: number) => Promise<void>;
  updateCartQty: (productId: string, quantity: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  login: (email: string, password: string) => Promise<PublicUser>;
  register: (name: string, email: string, password: string) => Promise<PublicUser>;
  logout: () => Promise<void>;
  notify: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function readGuestCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(GUEST_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (i) => i && typeof i.productId === 'string' && typeof i.quantity === 'number' && i.quantity > 0
    );
  } catch {
    return [];
  }
}

function writeGuestCart(items: CartItem[]) {
  if (typeof window === 'undefined') return;
  try {
    if (items.length === 0) {
      window.localStorage.removeItem(GUEST_CART_KEY);
    } else {
      window.localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
    }
  } catch {
    // ignore storage quota errors
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [toast, setToast] = useState<ToastState | null>(null);

  const notify = useCallback(
    (message: string, type: 'success' | 'error' | 'info' = 'success') => {
      const id = Date.now();
      setToast({ id, message, type });
      setTimeout(() => {
        setToast((prev) => (prev?.id === id ? null : prev));
      }, 3400);
    },
    []
  );

  const refreshCatalog = useCallback(async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        fetch('/api/products', { cache: 'no-store' }),
        fetch('/api/categories', { cache: 'no-store' }),
      ]);
      if (prodRes.ok) {
        const data = (await prodRes.json()) as { products: Product[] };
        setProducts(data.products);
      }
      if (catRes.ok) {
        const data = (await catRes.json()) as { categories: Category[] };
        setCategories(data.categories);
      }
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  const refreshCart = useCallback(async () => {
    if (!user) {
      setCart(readGuestCart());
      return;
    }
    const res = await fetch('/api/cart', { cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as { items: CartItem[] };
      setCart(data.items);
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    async function bootstrap() {
      await refreshCatalog();
      try {
        const meRes = await fetch('/api/auth/me', { cache: 'no-store' });
        if (meRes.ok) {
          const data = (await meRes.json()) as { user: PublicUser | null };
          if (!active) return;
          setUser(data.user);
          if (data.user) {
            const guestItems = readGuestCart();
            if (guestItems.length > 0) {
              const syncRes = await fetch('/api/cart/sync', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ items: guestItems }),
              });
              if (syncRes.ok) {
                const syncData = (await syncRes.json()) as { items: CartItem[] };
                writeGuestCart([]);
                if (active) setCart(syncData.items);
              }
            } else {
              const cartRes = await fetch('/api/cart', { cache: 'no-store' });
              if (cartRes.ok) {
                const cartData = (await cartRes.json()) as { items: CartItem[] };
                if (active) setCart(cartData.items);
              }
            }
          } else {
            setCart(readGuestCart());
          }
        }
      } finally {
        if (active) setAuthLoading(false);
      }
    }
    bootstrap();
    return () => {
      active = false;
    };
  }, [refreshCatalog]);

  const syncAfterAuth = useCallback(
    async (loggedInUser: PublicUser) => {
      setUser(loggedInUser);
      const guestItems = readGuestCart();
      if (guestItems.length > 0) {
        const syncRes = await fetch('/api/cart/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: guestItems }),
        });
        if (syncRes.ok) {
          const syncData = (await syncRes.json()) as { items: CartItem[] };
          writeGuestCart([]);
          setCart(syncData.items);
          notify('Your saved cart items have been added to your account.', 'info');
          return;
        }
      }
      const cartRes = await fetch('/api/cart', { cache: 'no-store' });
      if (cartRes.ok) {
        const cartData = (await cartRes.json()) as { items: CartItem[] };
        setCart(cartData.items);
      }
    },
    [notify]
  );

  const login = useCallback(
    async (email: string, password: string): Promise<PublicUser> => {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Login failed');
      }
      await syncAfterAuth(data.user);
      return data.user as PublicUser;
    },
    [syncAfterAuth]
  );

  const register = useCallback(
    async (name: string, email: string, password: string): Promise<PublicUser> => {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }
      await syncAfterAuth(data.user);
      return data.user as PublicUser;
    },
    [syncAfterAuth]
  );

  const logout = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setCart(readGuestCart());
    notify('Signed out.', 'info');
  }, [notify]);

  const addToCart = useCallback(
    async (productId: string, quantity = 1) => {
      const product = products.find((p) => p.id === productId);
      if (product && product.stock <= 0) {
        notify(`${product.name} is out of stock.`, 'error');
        return;
      }

      if (!user) {
        const current = readGuestCart();
        const existing = current.find((c) => c.productId === productId);
        const targetQty = (existing?.quantity ?? 0) + quantity;
        const maxQty = product ? Math.min(targetQty, product.stock) : targetQty;
        const next = existing
          ? current.map((c) => (c.productId === productId ? { ...c, quantity: maxQty } : c))
          : [...current, { productId, quantity: maxQty }];
        writeGuestCart(next);
        setCart(next);
        notify('Added to Cart.');
        return;
      }

      const existing = cart.find((c) => c.productId === productId);
      const nextQty = (existing?.quantity ?? 0) + quantity;
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, quantity: nextQty }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || 'Could not update cart.', 'error');
        return;
      }
      setCart(data.items);
      notify('Added to Cart.');
    },
    [cart, notify, products, user]
  );

  const updateCartQty = useCallback(
    async (productId: string, quantity: number) => {
      const product = products.find((p) => p.id === productId);
      if (!user) {
        const current = readGuestCart();
        const next =
          quantity <= 0
            ? current.filter((c) => c.productId !== productId)
            : current.map((c) =>
                c.productId === productId
                  ? { ...c, quantity: product ? Math.min(quantity, product.stock) : quantity }
                  : c
              );
        writeGuestCart(next);
        setCart(next);
        return;
      }

      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, quantity }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || 'Unable to update quantity.', 'error');
        return;
      }
      setCart(data.items);
    },
    [notify, products, user]
  );

  const removeFromCart = useCallback(
    async (productId: string) => {
      await updateCartQty(productId, 0);
      notify('Removed item from cart.', 'info');
    },
    [notify, updateCartQty]
  );

  const clearCart = useCallback(async () => {
    if (!user) {
      writeGuestCart([]);
      setCart([]);
      return;
    }
    const res = await fetch('/api/cart', { method: 'DELETE' });
    if (res.ok) {
      setCart([]);
    }
  }, [user]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const value: StoreContextValue = {
    user,
    authLoading,
    products,
    categories,
    catalogLoading,
    cart,
    cartCount,
    cartStorageMode: user ? 'database' : 'localStorage',
    refreshCatalog,
    refreshCart,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    login,
    register,
    logout,
    notify,
  };

  return (
    <StoreContext.Provider value={value}>
      {children}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xl transition-all">
          <div className="flex items-center gap-2.5 text-sm font-medium">
            <span
              className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                toast.type === 'error'
                  ? 'bg-rose-500'
                  : toast.type === 'info'
                    ? 'bg-indigo-500'
                    : 'bg-emerald-500'
              }`}
            />
            <span className="text-slate-800">{toast.message}</span>
          </div>
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
