import React from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { BrandImage } from '../components/common/BrandImage';
import { SeoHead } from '../components/common/SeoHead';
import { useApp } from '../contexts/AppContext';
import { formatNumber, formatPrice } from '../i18n/translations';

export const CartPage: React.FC = () => {
  const { lang, t, settings, cart, cartSubtotal, updateCartQty, removeFromCart } = useApp();

  return (
    <div className="page-enter max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <SeoHead title={t.cart.title} />

      <h1
        className={`text-3xl sm:text-4xl font-bold text-[var(--color-ink)] mb-8 ${
          lang === 'en' ? 'font-serif-brand' : ''
        }`}
      >
        {t.cart.title}
      </h1>

      {cart.length === 0 ? (
        <div className="rounded-[2rem] bg-white border border-[var(--color-border)] p-12 text-center max-w-lg mx-auto">
          <div className="w-16 h-16 rounded-full bg-[var(--color-bg-pink)] text-[var(--color-berry)] mx-auto flex items-center justify-center mb-4">
            <ShoppingBag className="w-7 h-7" />
          </div>
          <h2 className="text-lg font-bold text-[var(--color-ink)] mb-2">{t.cart.emptyTitle}</h2>
          <p className="text-sm text-[var(--color-muted)] mb-6">{t.cart.emptyDesc}</p>
          <Link
            to="/shop"
            className="gloss-shine inline-block px-7 py-3 rounded-full bg-[var(--color-berry)] text-white text-sm font-semibold"
          >
            {t.cart.browseShop}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-4">
            {cart.map((item) => {
              const name = lang === 'ar' ? item.name_ar : item.name_en;
              const shadeName = lang === 'ar' ? item.shade_name_ar : item.shade_name_en;
              return (
                <div
                  key={item.key}
                  className="flex gap-4 p-4 sm:p-5 rounded-3xl bg-white border border-[var(--color-border)]"
                >
                  <Link
                    to={`/product/${item.slug}`}
                    className="w-24 h-28 rounded-2xl overflow-hidden bg-[var(--color-bg-pink)]/45 shrink-0"
                  >
                    <BrandImage src={item.image_url} alt={name} className="w-full h-full object-cover" />
                  </Link>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <Link
                          to={`/product/${item.slug}`}
                          className="text-base font-bold text-[var(--color-ink)] hover:text-[var(--color-berry)]"
                        >
                          {name}
                        </Link>
                        <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-[var(--color-muted)]">
                          {shadeName && (
                            <span className="inline-flex items-center gap-1.5">
                              {item.shade_hex && (
                                <span
                                  className="w-3.5 h-3.5 rounded-full border border-white shadow-xs"
                                  style={{ backgroundColor: item.shade_hex }}
                                />
                              )}
                              <span>
                                {t.cart.shadeLabel}: {shadeName}
                              </span>
                            </span>
                          )}
                          {item.size_value && item.size_unit && (
                            <span>
                              {t.cart.sizeLabel}: {formatNumber(item.size_value, lang)}{' '}
                              {item.size_unit === 'ml'
                                ? lang === 'ar'
                                  ? 'مل'
                                  : 'ml'
                                : lang === 'ar'
                                  ? 'جم'
                                  : 'g'}
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        className="p-2 rounded-full text-[var(--color-muted)] hover:bg-[var(--color-bg-pink)] hover:text-[var(--color-berry)] transition-colors"
                        aria-label={t.cart.remove}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-[var(--color-border)] bg-[var(--color-cream)]">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.key, item.quantity - 1)}
                          className="p-2 text-[var(--color-ink)] hover:text-[var(--color-berry)]"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-sm font-semibold">
                          {formatNumber(item.quantity, lang)}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.key, item.quantity + 1)}
                          className="p-2 text-[var(--color-ink)] hover:text-[var(--color-berry)]"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-end">
                        <p className="text-base font-bold text-[var(--color-berry)]">
                          {formatPrice(item.unit_price * item.quantity, lang, settings)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <aside className="lg:col-span-4 rounded-3xl bg-white border border-[var(--color-border)] p-6 space-y-4 sticky top-24">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--color-border)]">
              <span className="text-sm font-medium text-[var(--color-muted)]">{t.cart.subtotal}</span>
              <span className="text-xl font-bold text-[var(--color-berry)]">
                {formatPrice(cartSubtotal, lang, settings)}
              </span>
            </div>
            <p className="text-xs text-[var(--color-muted)] bg-[var(--color-bg-pink)]/75 rounded-2xl p-3 leading-relaxed">
              {t.cart.shippingNote}
            </p>
            <Link
              to="/checkout"
              className="gloss-shine block w-full py-3.5 rounded-full bg-[var(--color-berry)] text-white text-sm font-semibold text-center shadow-md"
            >
              {t.cart.checkoutBtn}
            </Link>
            <Link
              to="/shop"
              className="block w-full py-2.5 rounded-full border border-[var(--color-border)] text-[var(--color-ink)] text-sm font-medium text-center hover:bg-[var(--color-bg-pink)] transition-colors"
            >
              {t.cart.continueShopping}
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
};
