import React from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { formatNumber, formatPrice } from '../../i18n/translations';
import { BrandImage } from '../common/BrandImage';

export const CartDrawer: React.FC = () => {
  const {
    lang,
    dir,
    t,
    settings,
    cart,
    cartSubtotal,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQty,
    removeFromCart,
  } = useApp();

  if (!cartDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="fixed inset-0 bg-[var(--color-ink)]/40 backdrop-blur-xs"
        onClick={() => setCartDrawerOpen(false)}
      />

      <aside
        dir={dir}
        aria-label={t.cart.title}
        className="fixed inset-y-0 end-0 w-full max-w-md bg-[var(--color-cream)] shadow-2xl flex flex-col z-10"
      >
        <div className="px-5 py-4 border-b border-[var(--color-border)] flex items-center justify-between bg-white/70">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[var(--color-berry)]" />
            <h2 className="text-lg font-bold text-[var(--color-ink)]">{t.cart.title}</h2>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            className="p-2 rounded-full hover:bg-[var(--color-bg-pink)] text-[var(--color-ink)]"
            aria-label={t.nav.close}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
              <div className="w-16 h-16 rounded-full bg-[var(--color-bg-pink)] flex items-center justify-center text-[var(--color-berry)] mb-4">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <h3 className="text-base font-semibold text-[var(--color-ink)] mb-1.5">
                {t.cart.emptyTitle}
              </h3>
              <p className="text-sm text-[var(--color-muted)] mb-6 max-w-xs">{t.cart.emptyDesc}</p>
              <Link
                to="/shop"
                onClick={() => setCartDrawerOpen(false)}
                className="gloss-shine px-6 py-2.5 rounded-full bg-[var(--color-berry)] text-white text-sm font-semibold"
              >
                {t.cart.browseShop}
              </Link>
            </div>
          ) : (
            cart.map((item) => {
              const name = lang === 'ar' ? item.name_ar : item.name_en;
              const shadeName = lang === 'ar' ? item.shade_name_ar : item.shade_name_en;
              return (
                <div
                  key={item.key}
                  className="flex gap-3.5 p-3 rounded-2xl bg-white border border-[var(--color-border)]"
                >
                  <Link
                    to={`/product/${item.slug}`}
                    onClick={() => setCartDrawerOpen(false)}
                    className="w-20 h-24 rounded-xl overflow-hidden bg-[var(--color-bg-pink)]/40 shrink-0"
                  >
                    <BrandImage src={item.image_url} alt={name} className="w-full h-full object-cover" />
                  </Link>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/product/${item.slug}`}
                          onClick={() => setCartDrawerOpen(false)}
                          className="text-sm font-semibold text-[var(--color-ink)] hover:text-[var(--color-berry)] line-clamp-1"
                        >
                          {name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.key)}
                          className="text-[var(--color-muted)] hover:text-[var(--color-berry)] p-1"
                          aria-label={t.cart.remove}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--color-muted)]">
                        {shadeName && (
                          <span className="inline-flex items-center gap-1.5">
                            {item.shade_hex && (
                              <span
                                className="w-3 h-3 rounded-full border border-white shadow-xs"
                                style={{ backgroundColor: item.shade_hex }}
                              />
                            )}
                            <span>{shadeName}</span>
                          </span>
                        )}
                        {item.size_value && item.size_unit && (
                          <span>
                            {formatNumber(item.size_value, lang)} {item.size_unit === 'ml' ? (lang === 'ar' ? 'مل' : 'ml') : (lang === 'ar' ? 'جم' : 'g')}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-[var(--color-border)] bg-[var(--color-cream)]">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.key, item.quantity - 1)}
                          className="p-1.5 text-[var(--color-ink)] hover:text-[var(--color-berry)]"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-semibold">
                          {formatNumber(item.quantity, lang)}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.key, item.quantity + 1)}
                          className="p-1.5 text-[var(--color-ink)] hover:text-[var(--color-berry)]"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="text-sm font-bold text-[var(--color-berry)]">
                        {formatPrice(item.unit_price * item.quantity, lang, settings)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-5 border-t border-[var(--color-border)] bg-white space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[var(--color-muted)]">{t.cart.subtotal}</span>
              <span className="text-lg font-bold text-[var(--color-berry)]">
                {formatPrice(cartSubtotal, lang, settings)}
              </span>
            </div>
            <p className="text-xs text-[var(--color-muted)] bg-[var(--color-bg-pink)]/70 rounded-xl px-3 py-2">
              {t.cart.shippingNote}
            </p>
            <div className="grid grid-cols-1 gap-2 pt-1">
              <Link
                to="/checkout"
                onClick={() => setCartDrawerOpen(false)}
                className="gloss-shine w-full py-3 rounded-full bg-[var(--color-berry)] text-white text-sm font-semibold text-center shadow-md hover:opacity-95 transition-opacity"
              >
                {t.cart.checkoutBtn}
              </Link>
              <Link
                to="/cart"
                onClick={() => setCartDrawerOpen(false)}
                className="w-full py-2.5 rounded-full border border-[var(--color-border)] text-[var(--color-ink)] text-sm font-medium text-center hover:bg-[var(--color-bg-pink)] transition-colors"
              >
                {t.cart.viewCartBtn}
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
