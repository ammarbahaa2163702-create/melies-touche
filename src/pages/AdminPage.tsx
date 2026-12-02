import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ExternalLink,
  FolderKanban,
  LogOut,
  Package,
  Settings,
  ShoppingBag,
  ShieldCheck,
} from 'lucide-react';
import { BrandLogo } from '../components/common/BrandLogo';
import { SeoHead } from '../components/common/SeoHead';
import { AdminCategoriesTab } from '../components/admin/AdminCategoriesTab';
import { AdminOrdersTab } from '../components/admin/AdminOrdersTab';
import { AdminProductsTab } from '../components/admin/AdminProductsTab';
import { AdminSettingsTab } from '../components/admin/AdminSettingsTab';
import { useApp } from '../contexts/AppContext';
import {
  fetchCategories,
  fetchProducts,
  getAdminSession,
  signInAdmin,
  signOutAdmin,
} from '../lib/dataService';
import { isSupabaseConfigured } from '../lib/supabase';
import type { Category, Product } from '../types';

type AdminTab = 'products' | 'categories' | 'orders' | 'settings';

export const AdminPage: React.FC = () => {
  const { refreshStoreData, showToast } = useApp();
  const [session, setSession] = useState<{ email: string; isLocalPreview: boolean } | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [adminProducts, setAdminProducts] = useState<Product[]>([]);
  const [adminCategories, setAdminCategories] = useState<Category[]>([]);

  const loadAdminCatalog = async () => {
    try {
      const [cats, prods] = await Promise.all([fetchCategories(true), fetchProducts(true)]);
      setAdminCategories(cats);
      setAdminProducts(prods);
      await refreshStoreData(false);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'تعذر تحميل بيانات لوحة التحكم', 'error');
    }
  };

  useEffect(() => {
    (async () => {
      const s = await getAdminSession();
      setSession(s);
      setCheckingAuth(false);
      if (s) {
        await loadAdminCatalog();
      }
    })();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setLoggingIn(true);
    try {
      const s = await signInAdmin(email, password);
      setSession(s);
      await loadAdminCatalog();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'بيانات الدخول غير صحيحة');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await signOutAdmin();
    setSession(null);
  };

  if (checkingAuth) {
    return (
      <div dir="rtl" className="min-h-screen bg-[var(--color-cream)] flex items-center justify-center">
        <p className="text-sm text-[var(--color-muted)]">جاري التحقق من الجلسة...</p>
      </div>
    );
  }

  if (!session) {
    return (
      <div
        dir="rtl"
        className="min-h-screen bg-gradient-to-b from-[var(--color-bg-pink)] to-[var(--color-cream)] flex items-center justify-center p-4"
      >
        <SeoHead title="لوحة التحكم — تسجيل الدخول" />
        <div className="w-full max-w-md rounded-[2rem] bg-white border border-[var(--color-border)] p-7 sm:p-9 shadow-lg space-y-6">
          <div className="text-center space-y-2">
            <BrandLogo size="md" />
            <h1 className="text-xl font-bold text-[var(--color-ink)] pt-2">لوحة تحكم صاحبة المتجر</h1>
            <p className="text-xs text-[var(--color-muted)]">
              أديري المنتجات، الأحجام، الشيدز، الطلبات، وإعدادات المتجر بسهولة.
            </p>
          </div>

          {!isSupabaseConfigured && (
            <div className="rounded-2xl bg-[var(--color-bg-pink)]/75 border border-[var(--color-primary)] p-3.5 text-xs text-[var(--color-ink)] leading-relaxed">
              <strong>وضع المعاينة المحلي:</strong> لم يتم ربط Supabase بعد (ملف <code>.env</code>). يمكنكِ الدخول بأي بريد وكلمة مرور لتجربة لوحة التحكم محلياً على هذا المتصفح.
            </div>
          )}

          {authError && (
            <div className="rounded-2xl bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-xs">
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">البريد الإلكتروني</label>
              <input
                type="email"
                required
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@meliestouche.com"
                className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-4 py-3 text-sm text-start"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">كلمة المرور</label>
              <input
                type="password"
                required
                dir="ltr"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-4 py-3 text-sm text-start"
              />
            </div>

            <button
              type="submit"
              disabled={loggingIn}
              className="gloss-shine w-full py-3.5 rounded-full bg-[var(--color-berry)] text-white text-sm font-bold shadow-md disabled:opacity-60"
            >
              {loggingIn ? 'جاري الدخول...' : 'دخول إلى لوحة التحكم'}
            </button>
          </form>

          <div className="text-center">
            <Link to="/" className="text-xs text-[var(--color-berry)] hover:underline">
              العودة إلى المتجر
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'products', label: 'المنتجات', icon: <Package className="w-4 h-4" /> },
    { id: 'categories', label: 'التصنيفات', icon: <FolderKanban className="w-4 h-4" /> },
    { id: 'orders', label: 'الطلبات', icon: <ShoppingBag className="w-4 h-4" /> },
    { id: 'settings', label: 'الإعدادات', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div dir="rtl" className="min-h-screen bg-[var(--color-cream)] pb-24 lg:pb-12">
      <SeoHead title="لوحة التحكم" />

      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-[var(--color-border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <BrandLogo size="sm" />
            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--color-bg-pink)] text-[11px] font-bold text-[var(--color-berry)]">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>لوحة التحكم</span>
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[var(--color-border)] text-xs font-semibold text-[var(--color-ink)] hover:bg-[var(--color-bg-pink)]"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>عرض المتجر</span>
            </Link>
            <button
              type="button"
              aria-label="تسجيل الخروج"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--color-bg-pink)] text-[var(--color-berry)] text-xs font-semibold"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">خروج</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        {session.isLocalPreview && (
          <div className="mb-5 rounded-2xl bg-[var(--color-bg-pink)]/75 border border-[var(--color-primary)] px-4 py-3 text-xs text-[var(--color-ink)]">
            <strong>وضع المعاينة المحلي:</strong> التعديلات محفوظة على هذا المتصفح فقط. عند ربط مشروع Supabase عبر ملف <code>.env</code> ستُحفظ البيانات والصور في قاعدة البيانات السحابية.
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 bg-white rounded-3xl p-4 border border-[var(--color-border)] sticky top-24 space-y-1.5">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-colors ${
                  activeTab === tab.id
                    ? 'bg-[var(--color-berry)] text-white shadow-xs'
                    : 'text-[var(--color-ink)] hover:bg-[var(--color-bg-pink)]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </aside>

          {/* Main Content */}
          <main className="lg:col-span-9">
            {activeTab === 'products' && (
              <AdminProductsTab
                products={adminProducts}
                categories={adminCategories}
                onRefresh={loadAdminCatalog}
              />
            )}
            {activeTab === 'categories' && (
              <AdminCategoriesTab categories={adminCategories} onRefresh={loadAdminCatalog} />
            )}
            {activeTab === 'orders' && <AdminOrdersTab />}
            {activeTab === 'settings' && <AdminSettingsTab onRefresh={loadAdminCatalog} />}
          </main>
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="تنقل لوحة التحكم"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[var(--color-border)] grid grid-cols-4 h-16"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold ${
              activeTab === tab.id ? 'text-[var(--color-berry)]' : 'text-[var(--color-muted)]'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};
