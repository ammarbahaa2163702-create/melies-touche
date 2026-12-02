import type { Language, Order, OrderItem, SiteSettings } from '../types';
import { BRAND_NAME } from '../i18n/translations';

/**
 * Strips non-digits and normalizes Egyptian/international numbers for wa.me links.
 */
export function normalizeWhatsappNumber(raw: string): string {
  const digits = (raw || '').replace(/\D/g, '');
  if (!digits) return '201117952783';
  // If starts with 01xxxxxxxxx (local Egyptian 11-digit), prepend 2
  if (digits.startsWith('01') && digits.length === 11) {
    return `2${digits}`;
  }
  return digits;
}

export function formatDisplayPhone(raw: string): string {
  const digits = normalizeWhatsappNumber(raw);
  if (digits.startsWith('20') && digits.length === 12) {
    return `+20 ${digits.slice(2, 4)} ${digits.slice(4)}`;
  }
  return `+${digits}`;
}

export function buildGeneralWhatsappUrl(
  settings: Pick<SiteSettings, 'whatsapp_number' | 'whatsapp_greeting_ar' | 'whatsapp_greeting_en'>,
  lang: Language
): string {
  const phone = normalizeWhatsappNumber(settings.whatsapp_number);
  const text =
    lang === 'ar'
      ? settings.whatsapp_greeting_ar || `مرحباً ${BRAND_NAME} 💗 أود الاستفسار عن المنتجات.`
      : settings.whatsapp_greeting_en || `Hello ${BRAND_NAME} 💗 I would like to inquire about your products.`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function buildDirectProductWhatsappUrl(
  settings: Pick<SiteSettings, 'whatsapp_number' | 'currency_symbol_ar' | 'currency_symbol_en'>,
  params: {
    lang?: Language;
    productName: string;
    shadeName?: string | null;
    sizeLabel?: string | null;
    quantity: number;
    unitPrice: number;
  }
): string {
  const phone = normalizeWhatsappNumber(settings.whatsapp_number);
  const lang = params.lang || 'ar';
  if (lang === 'en') {
    const parts = [params.productName];
    if (params.shadeName) parts.push(`Shade: ${params.shadeName}`);
    if (params.sizeLabel) parts.push(`Size: ${params.sizeLabel}`);
    parts.push(`Qty: ${params.quantity}`);
    parts.push(`Price: ${params.unitPrice * params.quantity} ${settings.currency_symbol_en}`);
    const message = `Hello ${BRAND_NAME} 💗\nI would like to order this product directly:\n\n${parts.join(' | ')}`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  }

  const parts = [params.productName];
  if (params.shadeName) parts.push(`الشيد: ${params.shadeName}`);
  if (params.sizeLabel) parts.push(`الحجم: ${params.sizeLabel}`);
  parts.push(`الكمية: ${params.quantity}`);
  parts.push(`السعر: ${params.unitPrice * params.quantity} ${settings.currency_symbol_ar}`);

  const message = `مرحباً ${BRAND_NAME} 💗\nأريد طلب هذا المنتج مباشرة:\n\n${parts.join(' | ')}`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function buildOrderWhatsappMessage(order: {
  order_number: string;
  customer_name: string;
  phone: string;
  governorate: string;
  address: string;
  notes?: string;
  items: OrderItem[];
  total: number;
}): string {
  const itemLines = order.items
    .map((item, index) => {
      const segments = [item.product_name_ar || item.product_name_en];
      if (item.shade_name_ar || item.shade_name_en) {
        segments.push(`الشيد: ${item.shade_name_ar || item.shade_name_en}`);
      }
      if (item.size_label_ar || item.size_label_en) {
        segments.push(`الحجم: ${item.size_label_ar || item.size_label_en}`);
      }
      segments.push(`الكمية: ${item.quantity}`);
      segments.push(`${item.unit_price * item.quantity}`);
      return `${index + 1}) ${segments.join(' | ')}`;
    })
    .join('\n');

  return [
    `مرحباً ${BRAND_NAME} 💗`,
    'أريد تأكيد الطلب التالي:',
    '',
    itemLines,
    '',
    `الإجمالي: ${order.total} جنيه`,
    '',
    `الاسم: ${order.customer_name}`,
    `الهاتف: ${order.phone}`,
    `المحافظة: ${order.governorate}`,
    `العنوان: ${order.address}`,
    `ملاحظات: ${order.notes?.trim() ? order.notes.trim() : 'لا يوجد'}`,
    '',
    `رقم الطلب: #${order.order_number}`,
  ].join('\n');
}

export function buildOrderWhatsappUrl(
  settings: Pick<SiteSettings, 'whatsapp_number'>,
  order: Parameters<typeof buildOrderWhatsappMessage>[0]
): string {
  const phone = normalizeWhatsappNumber(settings.whatsapp_number);
  const message = buildOrderWhatsappMessage(order);
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function buildCustomerReplyWhatsappUrl(order: Order): string {
  const phone = normalizeWhatsappNumber(order.phone);
  const text = `مرحباً ${order.customer_name} 💗\nمعكِ ${BRAND_NAME} بخصوص طلبكِ رقم #${order.order_number} (الإجمالي: ${order.total} جنيه).`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}
