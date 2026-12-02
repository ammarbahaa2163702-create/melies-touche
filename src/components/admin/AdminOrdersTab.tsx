import React, { useCallback, useEffect, useState } from 'react';
import { MessageCircle, RefreshCw } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { formatPrice, getStatusLabel } from '../../i18n/translations';
import { fetchOrders, updateOrderStatus } from '../../lib/dataService';
import type { Order, OrderStatus } from '../../types';
import { buildCustomerReplyWhatsappUrl } from '../../utils/whatsapp';

const STATUS_OPTIONS: OrderStatus[] = ['new', 'confirmed', 'shipped', 'delivered', 'cancelled'];

const STATUS_BADGE_CLASSES: Record<OrderStatus, string> = {
  new: 'bg-pink-100 text-[var(--color-berry)]',
  confirmed: 'bg-blue-100 text-blue-800',
  shipped: 'bg-amber-100 text-amber-800',
  delivered: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-neutral-200 text-neutral-700',
};

export const AdminOrdersTab: React.FC = () => {
  const { settings, showToast } = useApp();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('');

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchOrders();
      setOrders(data);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'تعذر تحميل الطلبات', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    fetchOrders()
      .then((data) => {
        if (active) setOrders(data);
      })
      .catch((err) => {
        if (active) showToast(err instanceof Error ? err.message : 'تعذر تحميل الطلبات', 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    try {
      await updateOrderStatus(orderId, nextStatus);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
      );
      showToast('تم تحديث حالة الطلب');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'تعذر تحديث الحالة', 'error');
    }
  };

  const visibleOrders = filterStatus
    ? orders.filter((o) => o.status === filterStatus)
    : orders;

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-[var(--color-border)] flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-[var(--color-ink)]">الطلبات الواردة</h2>
          <p className="text-xs text-[var(--color-muted)]">
            يتم تسجيل كل طلب هنا فور ضغط الزبونة على «إرسال الطلب عبر واتساب».
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="rounded-full bg-[var(--color-cream)] border border-[var(--color-border)] px-3.5 py-2 text-xs font-semibold"
          >
            <option value="">كل الحالات</option>
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {getStatusLabel(st, 'ar')}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => void loadOrders()}
            className="p-2 rounded-full bg-[var(--color-bg-pink)] text-[var(--color-berry)]"
            title="تحديث"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-3xl p-8 text-center text-sm text-[var(--color-muted)] border border-[var(--color-border)]">
          جاري تحميل الطلبات...
        </div>
      ) : visibleOrders.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center text-sm text-[var(--color-muted)] border border-[var(--color-border)]">
          لا توجد طلبات مسجلة حالياً.
        </div>
      ) : (
        <div className="space-y-4">
          {visibleOrders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-3xl p-5 border border-[var(--color-border)] space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[var(--color-border)]">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span dir="ltr" className="text-sm font-bold text-[var(--color-berry)]">
                      #{order.order_number}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        STATUS_BADGE_CLASSES[order.status]
                      }`}
                    >
                      {getStatusLabel(order.status, 'ar')}
                    </span>
                    {order.is_demo && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-[var(--color-gold)]/20">
                        تجريبي
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--color-muted)] mt-1">
                    {new Date(order.created_at).toLocaleString('ar-EG')}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={order.status}
                    onChange={(e) => void handleStatusChange(order.id, e.target.value as OrderStatus)}
                    className="rounded-full bg-[var(--color-cream)] border border-[var(--color-border)] px-3 py-1.5 text-xs font-semibold"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {getStatusLabel(st, 'ar')}
                      </option>
                    ))}
                  </select>

                  <a
                    href={buildCustomerReplyWhatsappUrl(order)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#25D366] text-white text-xs font-bold shadow-xs"
                  >
                    <MessageCircle className="w-3.5 h-3.5 fill-current" />
                    <span>ردّ على الزبونة عبر واتساب</span>
                  </a>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1.5 bg-[var(--color-cream)] rounded-2xl p-3.5">
                  <p>
                    <strong className="text-[var(--color-ink)]">الزبونة:</strong> {order.customer_name}
                  </p>
                  <p>
                    <strong className="text-[var(--color-ink)]">الهاتف:</strong>{' '}
                    <span dir="ltr">{order.phone}</span>
                  </p>
                  <p>
                    <strong className="text-[var(--color-ink)]">المحافظة:</strong> {order.governorate}
                  </p>
                  <p>
                    <strong className="text-[var(--color-ink)]">العنوان:</strong> {order.address}
                  </p>
                  {order.notes && (
                    <p>
                      <strong className="text-[var(--color-ink)]">ملاحظات:</strong> {order.notes}
                    </p>
                  )}
                </div>

                <div className="space-y-2 bg-[var(--color-cream)] rounded-2xl p-3.5">
                  <p className="font-bold text-[var(--color-ink)]">بنود الطلب:</p>
                  <ul className="space-y-1.5">
                    {order.items.map((item, idx) => (
                      <li key={idx} className="flex items-center justify-between gap-2">
                        <span>
                          {item.product_name_ar}
                          {item.shade_name_ar ? ` (${item.shade_name_ar})` : ''}
                          {item.size_label_ar ? ` • ${item.size_label_ar}` : ''} × {item.quantity}
                        </span>
                        <span className="font-semibold text-[var(--color-berry)]">
                          {formatPrice(item.unit_price * item.quantity, 'ar', settings)}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="pt-2 border-t border-[var(--color-border)] flex items-center justify-between font-bold text-sm text-[var(--color-berry)]">
                    <span>الإجمالي:</span>
                    <span>{formatPrice(order.total, 'ar', settings)}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
