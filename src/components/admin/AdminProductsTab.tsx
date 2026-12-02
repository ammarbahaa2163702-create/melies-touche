import React, { useMemo, useState } from 'react';
import { Copy, Eye, EyeOff, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { formatPrice } from '../../i18n/translations';
import {
  deleteProduct,
  duplicateProduct,
  getPrimaryProductImage,
  getProductPriceSummary,
  toggleProductActive,
} from '../../lib/dataService';
import type { Category, Product } from '../../types';
import { BrandImage } from '../common/BrandImage';
import { AdminProductForm } from './AdminProductForm';

interface AdminProductsTabProps {
  products: Product[];
  categories: Category[];
  onRefresh: () => Promise<void>;
}

export const AdminProductsTab: React.FC<AdminProductsTabProps> = ({
  products,
  categories,
  onRefresh,
}) => {
  const { settings, showToast } = useApp();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [editingProduct, setEditingProduct] = useState<Product | null | undefined>(undefined);
  const [confirmDelete, setConfirmDelete] = useState<Product | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (catFilter && p.category_id !== catFilter) return false;
      if (q) {
        const text = `${p.name_ar} ${p.name_en} ${p.slug}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [products, search, catFilter]);

  if (editingProduct !== undefined) {
    return (
      <AdminProductForm
        initial={editingProduct}
        categories={categories}
        onCancel={() => setEditingProduct(undefined)}
        onSaved={async () => {
          setEditingProduct(undefined);
          await onRefresh();
        }}
      />
    );
  }

  const handleToggle = async (product: Product) => {
    try {
      await toggleProductActive(product.id, !product.is_active);
      showToast(product.is_active ? 'تم إخفاء المنتج عن الزوار' : 'تم إظهار المنتج في المتجر');
      await onRefresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'تعذر تغيير حالة المنتج', 'error');
    }
  };

  const handleDuplicate = async (product: Product) => {
    try {
      await duplicateProduct(product);
      showToast('تم نسخ المنتج بنجاح');
      await onRefresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'تعذر نسخ المنتج', 'error');
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      await deleteProduct(confirmDelete.id);
      showToast('تم حذف المنتج');
      setConfirmDelete(null);
      await onRefresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'تعذر حذف المنتج', 'error');
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-[var(--color-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[190px]">
            <Search className="w-4 h-4 text-[var(--color-muted)] absolute top-1/2 -translate-y-1/2 start-3.5" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحثي باسم المنتج..."
              className="w-full rounded-full bg-[var(--color-cream)] border border-[var(--color-border)] ps-9 pe-4 py-2 text-sm"
            />
          </div>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="rounded-full bg-[var(--color-cream)] border border-[var(--color-border)] px-3.5 py-2 text-sm"
          >
            <option value="">كل التصنيفات</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name_ar}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => setEditingProduct(null)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[var(--color-berry)] text-white text-sm font-bold shadow-sm hover:opacity-95"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة منتج جديد</span>
        </button>
      </div>

      {/* Product cards list (great on both mobile & desktop) */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center border border-[var(--color-border)] text-sm text-[var(--color-muted)]">
          لا توجد منتجات حالياً. اضغطي على «إضافة منتج جديد» للبدء.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((product) => {
            const cat = categories.find((c) => c.id === product.category_id);
            const { minPrice } = getProductPriceSummary(product);
            const primaryImg = getPrimaryProductImage(product);

            return (
              <div
                key={product.id}
                className={`bg-white rounded-3xl p-4 border transition-opacity flex gap-3.5 ${
                  product.is_active
                    ? 'border-[var(--color-border)]'
                    : 'border-dashed border-[var(--color-muted)]/40 opacity-75'
                }`}
              >
                <div className="w-20 h-24 rounded-2xl overflow-hidden bg-[var(--color-bg-pink)]/50 shrink-0">
                  <BrandImage src={primaryImg} alt={product.name_ar} className="w-full h-full object-cover" />
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-[var(--color-ink)] line-clamp-1">
                        {product.name_ar}
                      </h3>
                      <div className="flex items-center gap-1 shrink-0">
                        {product.is_demo && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[var(--color-gold)]/20 text-[var(--color-ink)]">
                            تجريبي
                          </span>
                        )}
                        {!product.is_active && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-neutral-200 text-neutral-700">
                            مخفي
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-[var(--color-muted)] mt-0.5">
                      {cat ? cat.name_ar : 'بدون تصنيف'} • {formatPrice(minPrice, 'ar', settings)}
                    </p>
                    <p className="text-[11px] text-[var(--color-muted)] mt-1">
                      {product.sizes.length} أحجام • {product.shades.length} شيدز
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 mt-3">
                    <button
                      type="button"
                      onClick={() => setEditingProduct(product)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[var(--color-bg-pink)] text-[var(--color-berry)] text-xs font-semibold"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>تعديل</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDuplicate(product)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[var(--color-cream)] border border-[var(--color-border)] text-xs font-medium text-[var(--color-ink)]"
                      title="نسخ"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>نسخ</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleToggle(product)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[var(--color-cream)] border border-[var(--color-border)] text-xs font-medium text-[var(--color-ink)]"
                    >
                      {product.is_active ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>إخفاء</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>إظهار</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(product)}
                      className="p-1.5 rounded-full text-red-600 hover:bg-red-50 ms-auto"
                      aria-label="حذف"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Confirm Delete Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-[var(--color-ink)]">تأكيد الحذف</h3>
            <p className="text-sm text-[var(--color-muted)]">
              هل أنتِ متأكدة من حذف المنتج «{confirmDelete.name_ar}»؟ لا يمكن التراجع عن هذه الخطوة.
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 rounded-full border border-[var(--color-border)] text-xs font-semibold"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={() => void handleDelete()}
                className="px-5 py-2 rounded-full bg-red-600 text-white text-xs font-bold"
              >
                نعم، احذفي
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
