import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, ImagePlus, Plus, Star, Trash2, Upload } from 'lucide-react';
import { ProductCard } from '../store/ProductCard';
import { useApp } from '../../contexts/AppContext';
import { COLOR_FAMILIES } from '../../i18n/translations';
import { saveProduct, uploadWebPImage, type ProductInput } from '../../lib/dataService';
import type { Category, ColorFamily, Product, ProductBadge } from '../../types';
import { slugify } from '../../utils/image';

interface AdminProductFormProps {
  initial?: Product | null;
  categories: Category[];
  onSaved: () => Promise<void>;
  onCancel: () => void;
}

export const AdminProductForm: React.FC<AdminProductFormProps> = ({
  initial,
  categories,
  onSaved,
  onCancel,
}) => {
  const { showToast } = useApp();

  const [nameAr, setNameAr] = useState(initial?.name_ar || '');
  const [nameEn, setNameEn] = useState(initial?.name_en || '');
  const [slug, setSlug] = useState(initial?.slug || '');
  const [categoryId, setCategoryId] = useState(initial?.category_id || categories[0]?.id || '');
  const [descAr, setDescAr] = useState(initial?.description_ar || '');
  const [descEn, setDescEn] = useState(initial?.description_en || '');
  const [basePrice, setBasePrice] = useState<string>(
    initial?.base_price != null ? String(initial.base_price) : ''
  );
  const [badges, setBadges] = useState<ProductBadge[]>(initial?.badges || []);
  const [isFeatured, setIsFeatured] = useState(initial?.is_featured ?? false);
  const [isActive, setIsActive] = useState(initial?.is_active ?? true);

  const [images, setImages] = useState<ProductInput['images']>(
    initial?.images.map((i) => ({
      id: i.id,
      url: i.url,
      sort_order: i.sort_order,
      is_primary: i.is_primary,
    })) || []
  );

  const [sizes, setSizes] = useState<ProductInput['sizes']>(
    initial?.sizes.map((s) => ({
      id: s.id,
      size_value: s.size_value,
      unit: s.unit,
      price: s.price,
      is_available: s.is_available,
      sort_order: s.sort_order,
    })) || []
  );

  const [shades, setShades] = useState<ProductInput['shades']>(
    initial?.shades.map((sh) => ({
      id: sh.id,
      name_ar: sh.name_ar,
      name_en: sh.name_en,
      hex: sh.hex,
      color_family: sh.color_family,
      image_url: sh.image_url,
      is_available: sh.is_available,
      sort_order: sh.sort_order,
    })) || []
  );

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleImageUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setUploadError(null);
    try {
      const uploaded: ProductInput['images'] = [];
      for (const file of Array.from(files)) {
        const url = await uploadWebPImage(file, 'products');
        uploaded.push({
          url,
          sort_order: images.length + uploaded.length + 1,
          is_primary: images.length === 0 && uploaded.length === 0,
        });
      }
      setImages((prev) => [...prev, ...uploaded]);
      showToast('تم ضغط الصور وتحويلها إلى WebP بنجاح');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'فشل رفع الصور';
      setUploadError(msg);
      showToast(msg, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleShadeImageUpload = async (index: number, file: File | null) => {
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const url = await uploadWebPImage(file, 'shades');
      setShades((prev) => prev.map((sh, i) => (i === index ? { ...sh, image_url: url } : sh)));
      showToast('تم رفع صورة الشيد بنجاح');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'فشل رفع صورة الشيد';
      setUploadError(msg);
      showToast(msg, 'error');
    } finally {
      setUploading(false);
    }
  };

  const moveImage = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    setImages((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy.map((img, i) => ({ ...img, sort_order: i + 1 }));
    });
  };

  const setPrimaryImage = (index: number) => {
    setImages((prev) => prev.map((img, i) => ({ ...img, is_primary: i === index })));
  };

  const removeImage = (index: number) => {
    setImages((prev) => {
      const filtered = prev.filter((_, i) => i !== index);
      if (filtered.length > 0 && !filtered.some((i) => i.is_primary)) {
        filtered[0].is_primary = true;
      }
      return filtered;
    });
  };

  const toggleBadge = (badge: ProductBadge) => {
    setBadges((prev) =>
      prev.includes(badge) ? prev.filter((b) => b !== badge) : [...prev, badge]
    );
  };

  const addSizeRow = () => {
    setSizes((prev) => [
      ...prev,
      {
        size_value: 4,
        unit: 'ml',
        price: 150,
        is_available: true,
        sort_order: prev.length + 1,
      },
    ]);
  };

  const addShadeRow = () => {
    setShades((prev) => [
      ...prev,
      {
        name_ar: '',
        name_en: '',
        hex: '#E8658F',
        color_family: 'Pinks',
        image_url: null,
        is_available: true,
        sort_order: prev.length + 1,
      },
    ]);
  };

  const livePreviewProduct: Product = useMemo(
    () => ({
      id: initial?.id || 'preview',
      category_id: categoryId || null,
      name_ar: nameAr || 'اسم المنتج بالعربية',
      name_en: nameEn || nameAr || 'Product Name',
      slug: slug || slugify(nameEn || nameAr || 'preview'),
      description_ar: descAr,
      description_en: descEn,
      base_price: sizes.length === 0 ? Number(basePrice || 0) : null,
      badges,
      is_featured: isFeatured,
      is_active: isActive,
      created_at: initial?.created_at || '2026-01-01T00:00:00Z',
      images: images.map((img, i) => ({
        id: `prev-img-${i}`,
        product_id: 'preview',
        url: img.url,
        sort_order: i + 1,
        is_primary: img.is_primary,
      })),
      sizes: sizes.map((sz, i) => ({
        id: `prev-sz-${i}`,
        product_id: 'preview',
        size_value: Number(sz.size_value || 0),
        unit: sz.unit,
        price: Number(sz.price || 0),
        is_available: sz.is_available,
        sort_order: i + 1,
      })),
      shades: shades.map((sh, i) => ({
        id: `prev-sh-${i}`,
        product_id: 'preview',
        name_ar: sh.name_ar || 'شيد',
        name_en: sh.name_en || sh.name_ar || 'Shade',
        hex: sh.hex || '#E8658F',
        color_family: sh.color_family,
        image_url: sh.image_url,
        is_available: sh.is_available,
        sort_order: i + 1,
      })),
    }),
    [initial, categoryId, nameAr, nameEn, slug, descAr, descEn, basePrice, badges, isFeatured, isActive, images, sizes, shades]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameAr.trim()) {
      showToast('يرجى كتابة اسم المنتج بالعربية على الأقل.', 'error');
      return;
    }
    if (sizes.length === 0 && (!basePrice || Number(basePrice) < 0)) {
      showToast('أضيفي حجماً واحداً على الأقل أو أدخلي سعراً موحداً للمنتج.', 'error');
      return;
    }

    setSaving(true);
    try {
      await saveProduct({
        id: initial?.id,
        category_id: categoryId || null,
        name_ar: nameAr.trim(),
        name_en: nameEn.trim() || nameAr.trim(),
        slug: slug.trim() || slugify(nameEn.trim() || nameAr.trim()),
        description_ar: descAr.trim(),
        description_en: descEn.trim(),
        base_price: sizes.length === 0 ? Number(basePrice || 0) : null,
        badges,
        is_featured: isFeatured,
        is_active: isActive,
        is_demo: initial?.is_demo ?? false,
        images,
        sizes: sizes.map((s, i) => ({
          ...s,
          size_value: Number(s.size_value),
          price: Number(s.price),
          sort_order: i + 1,
        })),
        shades: shades.map((sh, i) => ({
          ...sh,
          name_ar: sh.name_ar.trim() || sh.name_en.trim() || `شيد ${i + 1}`,
          name_en: sh.name_en.trim() || sh.name_ar.trim() || `Shade ${i + 1}`,
          sort_order: i + 1,
        })),
      });
      showToast(initial ? 'تم تحديث المنتج بنجاح' : 'تمت إضافة المنتج بنجاح');
      await onSaved();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'تعذر حفظ المنتج', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-3xl p-4 sm:p-5 border border-[var(--color-border)]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="p-2 rounded-full bg-[var(--color-bg-pink)] text-[var(--color-berry)] hover:bg-[var(--color-berry)] hover:text-white transition-colors"
            aria-label="رجوع"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
          <h2 className="text-lg font-bold text-[var(--color-ink)]">
            {initial ? 'تعديل المنتج' : 'إضافة منتج جديد'}
          </h2>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-full border border-[var(--color-border)] text-xs sm:text-sm font-medium text-[var(--color-ink)]"
          >
            إلغاء
          </button>
          <button
            type="submit"
            disabled={saving || uploading}
            className="px-6 py-2 rounded-full bg-[var(--color-berry)] text-white text-xs sm:text-sm font-bold shadow-sm disabled:opacity-50"
          >
            {saving ? 'جاري الحفظ...' : 'حفظ المنتج'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* Basic Info */}
          <section className="bg-white rounded-3xl p-5 sm:p-6 border border-[var(--color-border)] space-y-4">
            <h3 className="text-base font-bold text-[var(--color-ink)]">البيانات الأساسية</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">اسم المنتج (عربي) *</label>
                <input
                  type="text"
                  required
                  value={nameAr}
                  onChange={(e) => setNameAr(e.target.value)}
                  placeholder="مثال: ليب جلوس لمعة الكريستال"
                  className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">اسم المنتج (إنجليزي)</label>
                <input
                  type="text"
                  dir="ltr"
                  value={nameEn}
                  onChange={(e) => {
                    setNameEn(e.target.value);
                    if (!initial) setSlug(slugify(e.target.value));
                  }}
                  placeholder="Crystal Shine Lip Gloss"
                  className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-3.5 py-2.5 text-sm text-start"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">التصنيف</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-3.5 py-2.5 text-sm"
                >
                  <option value="">بدون تصنيف</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name_ar} ({cat.name_en})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">الرابط (Slug)</label>
                <input
                  type="text"
                  dir="ltr"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="crystal-lip-gloss"
                  className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-3.5 py-2.5 text-sm text-start"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">الوصف (عربي)</label>
                <textarea
                  rows={3}
                  value={descAr}
                  onChange={(e) => setDescAr(e.target.value)}
                  className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">الوصف (إنجليزي)</label>
                <textarea
                  rows={3}
                  dir="ltr"
                  value={descEn}
                  onChange={(e) => setDescEn(e.target.value)}
                  className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-3.5 py-2.5 text-sm text-start"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-4 pt-2">
              <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={badges.includes('new')}
                  onChange={() => toggleBadge('new')}
                  className="w-4 h-4 accent-[var(--color-berry)]"
                />
                <span>شارة: جديد</span>
              </label>
              <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={badges.includes('bestseller')}
                  onChange={() => toggleBadge('bestseller')}
                  className="w-4 h-4 accent-[var(--color-berry)]"
                />
                <span>شارة: الأكثر مبيعاً</span>
              </label>
              <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="w-4 h-4 accent-[var(--color-berry)]"
                />
                <span>مميز في الصفحة الرئيسية</span>
              </label>
              <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 accent-[var(--color-berry)]"
                />
                <span>ظاهر في المتجر</span>
              </label>
            </div>
          </section>

          {/* Images (WebP compression & Reordering) */}
          <section className="bg-white rounded-3xl p-5 sm:p-6 border border-[var(--color-border)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-[var(--color-ink)]">صور المنتج</h3>
                <p className="text-xs text-[var(--color-muted)]">
                  يتم ضغط الصور وتحويلها تلقائياً إلى WebP لسرعة التصفح.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--color-bg-pink)] text-[var(--color-berry)] text-xs font-bold cursor-pointer hover:bg-[var(--color-berry)] hover:text-white transition-colors">
                <Upload className="w-4 h-4" />
                <span>{uploading ? 'جاري الرفع...' : 'رفع صور'}</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    void handleImageUpload(e.target.files);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>

            {uploadError && (
              <div
                role="alert"
                className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-medium text-red-700"
              >
                {uploadError}
              </div>
            )}

            {images.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--color-border)] p-6 text-center text-xs text-[var(--color-muted)]">
                لا توجد صور مرفوعة بعد. ارفعي صورة أو أكثر من الزر بالأعلى.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {images.map((img, idx) => (
                  <div
                    key={`${img.url.slice(0, 32)}-${idx}`}
                    className={`rounded-2xl border p-2 bg-[var(--color-cream)] space-y-2 ${
                      img.is_primary ? 'border-[var(--color-berry)] ring-1 ring-[var(--color-berry)]' : 'border-[var(--color-border)]'
                    }`}
                  >
                    <div className="aspect-square rounded-xl overflow-hidden bg-white">
                      <img src={img.url} alt={`صورة ${idx + 1}`} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <button
                        type="button"
                        onClick={() => setPrimaryImage(idx)}
                        title="تعيين كصورة رئيسية"
                        className={`p-1.5 rounded-full text-xs ${
                          img.is_primary
                            ? 'bg-[var(--color-berry)] text-white'
                            : 'bg-white text-[var(--color-muted)] hover:text-[var(--color-berry)]'
                        }`}
                      >
                        <Star className="w-3.5 h-3.5" />
                      </button>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveImage(idx, -1)}
                          disabled={idx === 0}
                          className="p-1 rounded bg-white text-[var(--color-ink)] disabled:opacity-30"
                          title="تحريك للأمام"
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveImage(idx, 1)}
                          disabled={idx === images.length - 1}
                          className="p-1 rounded bg-white text-[var(--color-ink)] disabled:opacity-30"
                          title="تحريك للخلف"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="p-1.5 rounded-full bg-white text-red-600 hover:bg-red-50"
                        title="حذف"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Sizes & Prices */}
          <section className="bg-white rounded-3xl p-5 sm:p-6 border border-[var(--color-border)] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[var(--color-ink)]">الأحجام والأسعار</h3>
                <p className="text-xs text-[var(--color-muted)]">
                  يمكنكِ إضافة أحجام بالمل/الجرام، أو ترك الجدول فارغاً وإدخال سعر موحد للمنتج.
                </p>
              </div>
              <button
                type="button"
                onClick={addSizeRow}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[var(--color-bg-pink)] text-[var(--color-berry)] text-xs font-bold"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة حجم</span>
              </button>
            </div>

            {sizes.length === 0 ? (
              <div className="max-w-xs">
                <label className="block text-xs font-semibold mb-1.5">السعر الموحد للمنتج</label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={basePrice}
                  onChange={(e) => setBasePrice(e.target.value)}
                  placeholder="مثال: 180"
                  className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-3.5 py-2.5 text-sm"
                />
              </div>
            ) : (
              <div className="space-y-2.5">
                {sizes.map((sz, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-12 gap-2 items-center p-3 rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)]"
                  >
                    <div className="col-span-3">
                      <label className="block text-[11px] text-[var(--color-muted)] mb-1">الحجم</label>
                      <input
                        type="number"
                        min={0}
                        step="0.5"
                        value={sz.size_value}
                        onChange={(e) =>
                          setSizes((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, size_value: Number(e.target.value) } : item
                            )
                          )
                        }
                        className="w-full rounded-xl bg-white border border-[var(--color-border)] px-2.5 py-2 text-xs"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-[11px] text-[var(--color-muted)] mb-1">الوحدة</label>
                      <select
                        value={sz.unit}
                        onChange={(e) =>
                          setSizes((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, unit: e.target.value as 'ml' | 'g' } : item
                            )
                          )
                        }
                        className="w-full rounded-xl bg-white border border-[var(--color-border)] px-2 py-2 text-xs"
                      >
                        <option value="ml">مل (ml)</option>
                        <option value="g">جم (g)</option>
                      </select>
                    </div>
                    <div className="col-span-3">
                      <label className="block text-[11px] text-[var(--color-muted)] mb-1">السعر</label>
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        value={sz.price}
                        onChange={(e) =>
                          setSizes((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, price: Number(e.target.value) } : item
                            )
                          )
                        }
                        className="w-full rounded-xl bg-white border border-[var(--color-border)] px-2.5 py-2 text-xs"
                      />
                    </div>
                    <div className="col-span-3 flex items-center justify-center pt-4">
                      <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={sz.is_available}
                          onChange={(e) =>
                            setSizes((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, is_available: e.target.checked } : item
                              )
                            )
                          }
                          className="accent-[var(--color-berry)]"
                        />
                        <span>متاح</span>
                      </label>
                    </div>
                    <div className="col-span-1 flex justify-end pt-4">
                      <button
                        type="button"
                        onClick={() => setSizes((prev) => prev.filter((_, i) => i !== idx))}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-full"
                        aria-label="حذف الحجم"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Shades */}
          <section className="bg-white rounded-3xl p-5 sm:p-6 border border-[var(--color-border)] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[var(--color-ink)]">الشيدز (الألوان)</h3>
                <p className="text-xs text-[var(--color-muted)]">
                  اتركي هذا القسم فارغاً للمنتجات التي لا تحتوي على درجات ألوان.
                </p>
              </div>
              <button
                type="button"
                onClick={addShadeRow}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[var(--color-bg-pink)] text-[var(--color-berry)] text-xs font-bold"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة شيد</span>
              </button>
            </div>

            {shades.length > 0 && (
              <div className="space-y-3">
                {shades.map((sh, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] space-y-3"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                      <div className="sm:col-span-3">
                        <label className="block text-[11px] text-[var(--color-muted)] mb-1">
                          اسم الشيد (عربي)
                        </label>
                        <input
                          type="text"
                          value={sh.name_ar}
                          onChange={(e) =>
                            setShades((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, name_ar: e.target.value } : item
                              )
                            )
                          }
                          placeholder="وردي ناعم"
                          className="w-full rounded-xl bg-white border border-[var(--color-border)] px-2.5 py-2 text-xs"
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <label className="block text-[11px] text-[var(--color-muted)] mb-1">
                          اسم الشيد (إنجليزي)
                        </label>
                        <input
                          type="text"
                          dir="ltr"
                          value={sh.name_en}
                          onChange={(e) =>
                            setShades((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, name_en: e.target.value } : item
                              )
                            )
                          }
                          placeholder="Soft Rose"
                          className="w-full rounded-xl bg-white border border-[var(--color-border)] px-2.5 py-2 text-xs text-start"
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <label className="block text-[11px] text-[var(--color-muted)] mb-1">
                          عائلة اللون
                        </label>
                        <select
                          value={sh.color_family}
                          onChange={(e) =>
                            setShades((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? { ...item, color_family: e.target.value as ColorFamily }
                                  : item
                              )
                            )
                          }
                          className="w-full rounded-xl bg-white border border-[var(--color-border)] px-2.5 py-2 text-xs"
                        >
                          {COLOR_FAMILIES.map((cf) => (
                            <option key={cf.id} value={cf.id}>
                              {cf.ar} ({cf.en})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-3">
                        <label className="block text-[11px] text-[var(--color-muted)] mb-1">
                          اللون (Hex)
                        </label>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="color"
                            value={sh.hex}
                            onChange={(e) =>
                              setShades((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, hex: e.target.value } : item
                                )
                              )
                            }
                            className="w-9 h-8 rounded-lg border border-[var(--color-border)] bg-white p-0.5 cursor-pointer"
                          />
                          <input
                            type="text"
                            dir="ltr"
                            value={sh.hex}
                            onChange={(e) =>
                              setShades((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, hex: e.target.value } : item
                                )
                              )
                            }
                            className="flex-1 min-w-0 rounded-xl bg-white border border-[var(--color-border)] px-2 py-1.5 text-xs"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="flex items-center gap-2.5">
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[var(--color-border)] text-xs font-medium cursor-pointer hover:bg-[var(--color-bg-pink)]">
                          <ImagePlus className="w-3.5 h-3.5 text-[var(--color-berry)]" />
                          <span>{sh.image_url ? 'تغيير صورة الشيد' : 'صورة خاصة بالشيد (اختياري)'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              void handleShadeImageUpload(idx, e.target.files?.[0] || null)
                            }
                          />
                        </label>
                        {sh.image_url && (
                          <img
                            src={sh.image_url}
                            alt={sh.name_ar}
                            className="w-8 h-8 rounded-lg object-cover border border-[var(--color-border)]"
                          />
                        )}
                      </div>

                      <div className="flex items-center gap-4">
                        <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                          <input
                            type="checkbox"
                            checked={sh.is_available}
                            onChange={(e) =>
                              setShades((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, is_available: e.target.checked } : item
                                )
                              )
                            }
                            className="accent-[var(--color-berry)]"
                          />
                          <span>متاح</span>
                        </label>

                        <button
                          type="button"
                          onClick={() => setShades((prev) => prev.filter((_, i) => i !== idx))}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded-full"
                          aria-label="حذف الشيد"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Live Product Card Preview */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-3">
          <div className="bg-white rounded-3xl p-4 sm:p-5 border border-[var(--color-border)]">
            <h3 className="text-sm font-bold text-[var(--color-ink)] mb-3">
              معاينة حية لكرت المنتج في المتجر
            </h3>
            <div className="max-w-[270px] mx-auto pointer-events-none">
              <ProductCard product={livePreviewProduct} />
            </div>
          </div>
        </aside>
      </div>
    </form>
  );
};
