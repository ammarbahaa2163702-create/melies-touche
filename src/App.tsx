import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { AnnouncementBar } from './components/store/AnnouncementBar';
import { CartDrawer } from './components/store/CartDrawer';
import { FloatingWhatsapp } from './components/store/FloatingWhatsapp';
import { Footer } from './components/store/Footer';
import { Navbar } from './components/store/Navbar';
import { AppProvider, useApp } from './contexts/AppContext';
import { HomePage } from './pages/HomePage';

const ShopPage = lazy(() => import('./pages/ShopPage').then((m) => ({ default: m.ShopPage })));
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const CartPage = lazy(() => import('./pages/CartPage').then((m) => ({ default: m.CartPage })));
const CheckoutPage = lazy(() =>
  import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const AboutPage = lazy(() => import('./pages/StaticPages').then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.ContactPage }))
);
const PolicyPage = lazy(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.PolicyPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.NotFoundPage }))
);
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));

const PageLoader: React.FC = () => (
  <div className="min-h-[45vh] flex items-center justify-center p-8">
    <div className="w-8 h-8 rounded-full border-2 border-[var(--color-primary)] border-t-[var(--color-berry)] animate-spin" />
  </div>
);

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
};

const ToastBanner: React.FC = () => {
  const { toast } = useApp();
  if (!toast) return null;

  const toneClasses =
    toast.tone === 'error'
      ? 'bg-red-700 text-white'
      : toast.tone === 'info'
        ? 'bg-[var(--color-ink)] text-white'
        : 'bg-[var(--color-berry)] text-white';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed top-20 start-1/2 -translate-x-1/2 rtl:translate-x-1/2 z-50 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold shadow-xl transition-all ${toneClasses}`}
    >
      {toast.message}
    </div>
  );
};

const StorefrontLayout: React.FC = () => {
  const { error, refreshStoreData } = useApp();

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-cream)] text-[var(--color-ink)]">
      <AnnouncementBar />
      <Navbar />

      {error && (
        <div className="max-w-7xl mx-auto px-4 pt-4 w-full">
          <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs sm:text-sm text-red-700 flex items-center justify-between gap-3">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => void refreshStoreData(false)}
              className="px-3 py-1 rounded-full bg-red-600 text-white text-xs font-semibold shrink-0"
            >
              إعادة المحاولة
            </button>
          </div>
        </div>
      )}

      <main className="flex-1">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>

      <Footer />
      <CartDrawer />
      <FloatingWhatsapp />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <ScrollToTop />
        <ToastBanner />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route element={<StorefrontLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/shop" element={<ShopPage />} />
              <Route path="/product/:slug" element={<ProductDetailPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/policies/:type" element={<PolicyPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
            <Route path="/admin" element={<AdminPage />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
