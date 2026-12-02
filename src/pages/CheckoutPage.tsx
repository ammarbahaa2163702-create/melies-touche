import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, MessageCircle, ShoppingBag } from 'lucide-react';
import { BrandImage } from '../components/common/BrandImage';
import { SeoHead } from '../components/common/SeoHead';
import { useApp } from '../contexts/AppContext';
import { EGYPT_GOVERNORATES, formatNumber, formatPrice } from '../i18n/translations';
import { createOrder } from '../lib/dataService';
import type { Order, OrderItem } from '../types';
import { buildOrderWhatsappUrl } from '../utils/whatsapp';

export const CheckoutPage: React.FC = () => {
  const { lang, t, settings, cart, cartSubtotal, clearCart, showToast } = useApp();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [governorate, setGovernorate] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = useState<{ order: Order; whatsappUrl: string } | null>(
    null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const nameTrimmed = customerName.trim();
    const phoneTrimmed = phone.trim();
    const govTrimmed = governorate.trim();
    const addressTrimmed = address.trim();

    if (!nameTrimmed || !phoneTrimmed || !govTrimmed || !addressTrimmed) {
      setFormError(t.checkout.validationRequired);
      return;
    }
    if (phoneTrimmed.replace(/\D/g, '').length < 9) {
      setFormError(t.checkout.validationPhone);
      return;
    }
    if (cart.length === 0) return;

    setSubmitting(true);
    try {
      const orderItems: OrderItem[] = cart.map((item) => ({
        product_id: item.product_id,
        product_name_ar: item.name_ar,
        product_name_en: item.name_en,
        shade_id: item.shade_id,
        shade_name_ar: item.shade_name_ar,
        shade_name_en: item.shade_name_en,
        shade_hex: item.shade_hex,
        size_id: item.size_id,
        size_label_ar:
          item.size_value && item.size_unit
            ? `${item.size_value} ${item.size_unit === 'ml' ? 'مل' : 'جم'}`
            : null,
        size_label_en:
          item.size_value && item.size_unit ? `${item.size_value} ${item.size_unit}` : null,
        quantity: item.quantity,
        unit_price: item.unit_price,
        image_url: item.image_url,
      }));

      const savedOrder = await createOrder({
        customer_name: nameTrimmed,
        phone: phoneTrimmed,
        governorate: govTrimmed,
        address: addressTrimmed,
        notes: notes.trim(),
        items: orderItems,
        total: cartSubtotal,
      });

      const whatsappUrl = buildOrderWhatsappUrl(settings, savedOrder);
      clearCart();
      setCompletedOrder({ order: savedOrder, whatsappUrl });
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    } catch {
      setFormError(t.checkout.errorSaving);
      showToast(t.checkout.errorSaving, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (completedOrder) {
    return (
      <div className="page-enter max-w-xl mx-auto px-4 py-14 sm:py-20">
        <SeoHead title={t.checkout.thankYouTitle} />
        <div className="rounded-[2.25rem] bg-white border border-[var(--color-border)] p-8 sm:p-10 text-center shadow-sm space-y-5">
          <div className="w-16 h-16 rounded-full bg-[var(--color-bg-pink)] text-[var(--color-berry)] mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h1
            className={`text-2xl sm:text-3xl font-bold text-[var(--color-ink)] ${
              lang === 'en' ? 'font-serif-brand' : ''
            }`}
          >
            {t.checkout.thankYouTitle}
          </h1>
          <p className="text-sm sm:text-base text-[var(--color-muted)] leading-relaxed">
            {t.checkout.thankYouDesc}
          </p>
          <div className="inline-block px-5 py-2.5 rounded-2xl bg-[var(--color-bg-pink)]/70 border border-[var(--color-primary)]">
            <span className="text-xs text-[var(--color-muted)] me-2">
              {t.checkout.orderNumberLabel}:
            </span>
            <span dir="ltr" className="text-sm font-bold text-[var(--color-berry)]">
              #{completedOrder.order.order_number}
            </span>
          </div>

          <div className="pt-3 flex flex-col gap-3">
            <a
              href={completedOrder.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="gloss-shine inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#25D366] text-white text-sm font-bold shadow-md"
            >
              <MessageCircle className="w-4 h-4 fill-current" />
              <span>{t.checkout.reopenWhatsapp}</span>
            </a>
            <Link
              to="/"
              className="inline-flex items-center justify-center px-6 py-3 rounded-full border border-[var(--color-border)] text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-bg-pink)]"
            >
              {t.checkout.backHome}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="page-enter max-w-lg mx-auto px-4 py-16 text-center">
        <SeoHead title={t.checkout.title} />
        <div className="rounded-3xl bg-white border border-[var(--color-border)] p-10">
          <div className="w-14 h-14 rounded-full bg-[var(--color-bg-pink)] text-[var(--color-berry)] mx-auto flex items-center justify-center mb-4">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <h1 className="text-lg font-bold text-[var(--color-ink)] mb-2">{t.cart.emptyTitle}</h1>
          <p className="text-sm text-[var(--color-muted)] mb-6">{t.cart.emptyDesc}</p>
          <Link
            to="/shop"
            className="gloss-shine inline-block px-6 py-3 rounded-full bg-[var(--color-berry)] text-white text-sm font-semibold"
          >
            {t.cart.browseShop}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-enter max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <SeoHead title={t.checkout.title} description={t.checkout.subtitle} />

      <div className="mb-8">
        <h1
          className={`text-3xl sm:text-4xl font-bold text-[var(--color-ink)] ${
            lang === 'en' ? 'font-serif-brand' : ''
          }`}
        >
          {t.checkout.title}
        </h1>
        <p className="text-sm sm:text-base text-[var(--color-muted)] mt-1.5">{t.checkout.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 rounded-3xl bg-white border border-[var(--color-border)] p-6 sm:p-8 space-y-5"
        >
          {formError && (
            <div className="rounded-2xl bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
              {formError}
            </div>
          )}

          <div>
            <label htmlFor="checkout-name" className="block text-sm font-semibold text-[var(--color-ink)] mb-1.5">
              {t.checkout.nameLabel} *
            </label>
            <input
              id="checkout-name"
              name="customer_name"
              type="text"
              autoComplete="name"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder={t.checkout.namePlaceholder}
              className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-4 py-3 text-sm focus:outline-none focus:border-[var(--color-berry)]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="checkout-phone" className="block text-sm font-semibold text-[var(--color-ink)] mb-1.5">
                {t.checkout.phoneLabel} *
              </label>
              <input
                id="checkout-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                required
                dir="ltr"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t.checkout.phonePlaceholder}
                className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-4 py-3 text-sm text-start focus:outline-none focus:border-[var(--color-berry)]"
              />
            </div>

            <div>
              <label htmlFor="checkout-governorate" className="block text-sm font-semibold text-[var(--color-ink)] mb-1.5">
                {t.checkout.governorateLabel} *
              </label>
              <select
                id="checkout-governorate"
                name="governorate"
                required
                value={governorate}
                onChange={(e) => setGovernorate(e.target.value)}
                className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-4 py-3 text-sm focus:outline-none focus:border-[var(--color-berry)]"
              >
                <option value="">{t.checkout.governoratePlaceholder}</option>
                {EGYPT_GOVERNORATES.map((gov) => (
                  <option key={gov.en} value={gov.ar}>
                    {lang === 'ar' ? gov.ar : gov.en}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="checkout-address" className="block text-sm font-semibold text-[var(--color-ink)] mb-1.5">
              {t.checkout.addressLabel} *
            </label>
            <textarea
              id="checkout-address"
              name="address"
              autoComplete="street-address"
              required
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder={t.checkout.addressPlaceholder}
              className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-4 py-3 text-sm focus:outline-none focus:border-[var(--color-berry)]"
            />
          </div>

          <div>
            <label htmlFor="checkout-notes" className="block text-sm font-semibold text-[var(--color-ink)] mb-1.5">
              {t.checkout.notesLabel}
            </label>
            <textarea
              id="checkout-notes"
              name="notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.checkout.notesPlaceholder}
              className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-4 py-3 text-sm focus:outline-none focus:border-[var(--color-berry)]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="gloss-shine w-full inline-flex items-center justify-center gap-2.5 py-4 rounded-full bg-[var(--color-berry)] text-white text-base font-bold shadow-[0_12px_28px_rgba(123,30,58,0.22)] hover:opacity-95 disabled:opacity-60 transition-opacity"
          >
            <MessageCircle className="w-5 h-5" />
            <span>{submitting ? t.checkout.submitting : t.checkout.submitBtn}</span>
          </button>
        </form>

        {/* Order Summary */}
        <aside className="lg:col-span-5 rounded-3xl bg-white border border-[var(--color-border)] p-6 space-y-4 sticky top-24">
          <h2 className="text-lg font-bold text-[var(--color-ink)] pb-3 border-b border-[var(--color-border)]">
            {t.checkout.orderSummary}
          </h2>

          <div className="space-y-3 max-h-80 overflow-y-auto pe-1">
            {cart.map((item) => {
              const name = lang === 'ar' ? item.name_ar : item.name_en;
              const shadeName = lang === 'ar' ? item.shade_name_ar : item.shade_name_en;
              return (
                <div key={item.key} className="flex items-center gap-3">
                  <div className="w-14 h-16 rounded-xl overflow-hidden bg-[var(--color-bg-pink)]/50 shrink-0">
                    <BrandImage src={item.image_url} alt={name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[var(--color-ink)] truncate">{name}</p>
                    <p className="text-xs text-[var(--color-muted)]">
                      {[
                        shadeName,
                        item.size_value && item.size_unit
                          ? `${formatNumber(item.size_value, lang)} ${
                              item.size_unit === 'ml'
                                ? lang === 'ar'
                                  ? 'مل'
                                  : 'ml'
                                : lang === 'ar'
                                  ? 'جم'
                                  : 'g'
                            }`
                          : null,
                        `× ${formatNumber(item.quantity, lang)}`,
                      ]
                        .filter(Boolean)
                        .join(' • ')}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-[var(--color-berry)]">
                    {formatPrice(item.unit_price * item.quantity, lang, settings)}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[var(--color-border)] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[var(--color-muted)]">{t.cart.subtotal}</span>
              <span className="text-xl font-bold text-[var(--color-berry)]">
                {formatPrice(cartSubtotal, lang, settings)}
              </span>
            </div>
            <p className="text-xs text-[var(--color-muted)] bg-[var(--color-bg-pink)]/75 rounded-2xl p-3 leading-relaxed">
              {t.cart.shippingNote}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
