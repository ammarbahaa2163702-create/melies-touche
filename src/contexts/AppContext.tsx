import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEFAULT_SITE_SETTINGS } from '../data/demoSeed';
import { translations } from '../i18n/translations';
import { fetchCategories, fetchProducts, fetchSiteSettings } from '../lib/dataService';
import type { CartItem, Category, Language, Product, SiteSettings } from '../types';

const LANG_KEY = 'melies_lang_v1';
const CART_KEY = 'melies_cart_v1';

interface ToastState {
  id: number;
  message: string;
  tone: 'success' | 'error' | 'info';
}

interface AppContextValue {
  lang: Language;
  dir: 'rtl' | 'ltr';
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: (typeof translations)['ar'];
  settings: SiteSettings;
  categories: Category[];
  products: Product[];
  loading: boolean;
  error: string | null;
  refreshStoreData: (includeInactive?: boolean) => Promise<void>;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  addToCart: (item: Omit<CartItem, 'key'>) => void;
  updateCartQty: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  toast: ToastState | null;
  showToast: (message: string, tone?: ToastState['tone']) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadInitialLang(): Language {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'en' || saved === 'ar') return saved;
  } catch {
    // ignore
  }
  return 'ar';
}

function loadInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(loadInitialLang);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>(loadInitialCart);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const dir: 'rtl' | 'ltr' = lang === 'ar' ? 'rtl' : 'ltr';
  const t = translations[lang] as unknown as (typeof translations)['ar'];

  const showToast = useCallback((message: string, tone: ToastState['tone'] = 'success') => {
    const id = Date.now();
    setToast({ id, message, tone });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3400);
  }, []);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      // ignore
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === 'ar' ? 'en' : 'ar');
  }, [lang, setLang]);

  // Keep HTML dir & lang synced
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  // Sync CSS theme variables from settings
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--color-primary', settings.color_primary || '#F6C6D6');
    root.style.setProperty('--color-bg-pink', settings.color_bg_pink || '#FFF0F5');
    root.style.setProperty('--color-cream', settings.color_cream || '#FFF9F7');
    root.style.setProperty('--color-berry', settings.color_berry || '#7B1E3A');
    root.style.setProperty('--color-gloss', settings.color_gloss || '#E8658F');
    root.style.setProperty('--color-ink', settings.color_ink || '#2B1B20');
    root.style.setProperty('--color-gold', settings.color_gold || '#C9A27A');
  }, [settings]);

  const refreshStoreData = useCallback(async (includeInactive = false) => {
    setLoading(true);
    setError(null);
    try {
      const [loadedSettings, loadedCategories, loadedProducts] = await Promise.all([
        fetchSiteSettings(),
        fetchCategories(includeInactive),
        fetchProducts(includeInactive),
      ]);
      setSettings(loadedSettings);
      setCategories(loadedCategories);
      setProducts(loadedProducts);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'حدث خطأ أثناء تحميل بيانات المتجر.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshStoreData(false);
  }, [refreshStoreData]);

  // Persist cart
  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  const addToCart = useCallback((item: Omit<CartItem, 'key'>) => {
    const key = `${item.product_id}::${item.shade_id ?? 'none'}::${item.size_id ?? 'base'}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: i.quantity + item.quantity } : i
        );
      }
      return [...prev, { ...item, key }];
    });
    setCartDrawerOpen(true);
  }, []);

  const updateCartQty = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => i.key !== key));
      return;
    }
    setCart((prev) => prev.map((i) => (i.key === key ? { ...i, quantity } : i)));
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);

  return (
    <AppContext.Provider
      value={{
        lang,
        dir,
        setLang,
        toggleLang,
        t,
        settings,
        categories,
        products,
        loading,
        error,
        refreshStoreData,
        cart,
        cartCount,
        cartSubtotal,
        cartDrawerOpen,
        setCartDrawerOpen,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        toast,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
