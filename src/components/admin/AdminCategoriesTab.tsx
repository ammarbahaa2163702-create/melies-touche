import React, { useState } from 'react';
import { Eye, EyeOff, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { deleteCategory, uploadWebPImage, upsertCategory } from '../../lib/dataService';
import type { Category } from '../../types';
import { slugify } from '../../utils/image';
import { BrandImage } from '../common/BrandImage';

interface AdminCategoriesTabProps {
  categories: Category[];
  onRefresh: () => Promise<void>;
}

export const AdminCategoriesTab: React.FC<AdminCategoriesTabProps> = ({
  categories,
  onRefresh,
}) => {
  const { showToast } = useApp();
  const [editing, setEditing] = useState<Partial<Category> | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    setEditing({
      name_ar: '',
      name_en: '',
      slug: '',
      image: null,
      sort_order: categories.length + 1,
      is_active: true,
      is_demo: false,
    });
  };

  const handleImageUpload = async (file: File | null) => {
    if (!file || !editing) return;
    setUploading(true);
    try {
      const url = await uploadWebPImage(file, 'categories');
      setEditing({ ...editing, image: url });
      showToast('تم رفع صورة التصنيف');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'فشل رفع الصورة', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name_ar?.trim()) {
      showToast('يرجى إدخال اسم التصنيف بالعربية', 'error');
      return;
    }
    setSaving(true);
    try {
      await upsertCategory({
        id: editing.id,
        name_ar: editing.name_ar.trim(),
        name_en: editing.name_en?.trim() || editing.name_ar.trim(),
        slug: editing.slug?.trim() || slugify(editing.name_en || editing.name_ar),
        image: editing.image ?? null,
        sort_order: Number(editing.sort_order ?? 1),
        is_active: editing.is_active ?? true,
        is_demo: Boolean(editing.is_demo),
      });
      showToast('تم حفظ التصنيف بنجاح');
      setEditing(null);
      await onRefresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'تعذر حفظ التصنيف', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat: Category) => {
    if (!window.confirm(`حذف التصنيف "${cat.name_ar}"؟`)) return;
    try {
      await deleteCategory(cat.id);
      showToast('تم حذف التصنيف');
      await onRefresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'تعذر حذف التصنيف', 'error');
    }
  };

  const toggleActive = async (cat: Category) => {
    try {
      await upsertCategory({ ...cat, is_active: !cat.is_active });
      await onRefresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'تعذر تحديث التصنيف', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-[var(--color-border)] flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-[var(--color-ink)]">التصنيفات</h2>
          <p className="text-xs text-[var(--color-muted)]">
            تظهر التصنيفات النشطة في الصفحة الرئيسية (Shop by Collection) وفلاتر المتجر.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[var(--color-berry)] text-white text-xs sm:text-sm font-bold"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة تصنيف</span>
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="bg-white rounded-3xl p-5 sm:p-6 border border-[var(--color-berry)]/30 space-y-4 shadow-sm"
        >
          <h3 className="text-sm font-bold text-[var(--color-berry)]">
            {editing.id ? 'تعديل تصنيف' : 'تصنيف جديد'}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-semibold mb-1">الاسم (عربي) *</label>
              <input
                type="text"
                required
                value={editing.name_ar || ''}
                onChange={(e) => setEditing({ ...editing, name_ar: e.target.value })}
                className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">الاسم (إنجليزي)</label>
              <input
                type="text"
                dir="ltr"
                value={editing.name_en || ''}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    name_en: e.target.value,
                    slug: editing.id ? editing.slug : slugify(e.target.value),
                  })
                }
                className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-3.5 py-2.5 text-sm text-start"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">الترتيب</label>
              <input
                type="number"
                min={1}
                value={editing.sort_order ?? 1}
                onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })}
                className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--color-bg-pink)] text-[var(--color-berry)] text-xs font-bold cursor-pointer">
              <Upload className="w-4 h-4" />
              <span>{uploading ? 'جاري الرفع...' : 'صورة غلاف التصنيف'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => void handleImageUpload(e.target.files?.[0] || null)}
              />
            </label>
            {editing.image && (
              <img
                src={editing.image}
                alt="غلاف"
                className="w-12 h-12 rounded-xl object-cover border border-[var(--color-border)]"
              />
            )}
            <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={editing.is_active ?? true}
                onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })}
                className="accent-[var(--color-berry)]"
              />
              <span>ظاهر في الموقع</span>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 rounded-full border border-[var(--color-border)] text-xs font-medium"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="px-6 py-2 rounded-full bg-[var(--color-berry)] text-white text-xs font-bold"
            >
              {saving ? 'جاري الحفظ...' : 'حفظ'}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="bg-white rounded-3xl p-4 border border-[var(--color-border)] flex items-center gap-3.5"
          >
            <div className="w-16 h-16 rounded-2xl overflow-hidden bg-[var(--color-bg-pink)]/50 shrink-0">
              <BrandImage src={cat.image} alt={cat.name_ar} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="text-sm font-bold text-[var(--color-ink)] truncate">{cat.name_ar}</h3>
                {cat.is_demo && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-[var(--color-gold)]/20">
                    تجريبي
                  </span>
                )}
              </div>
              <p className="text-xs text-[var(--color-muted)]">{cat.name_en} • ترتيب #{cat.sort_order}</p>
              <div className="flex items-center gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => setEditing(cat)}
                  className="p-1.5 rounded-full bg-[var(--color-bg-pink)] text-[var(--color-berry)]"
                  title="تعديل"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => void toggleActive(cat)}
                  className="p-1.5 rounded-full bg-[var(--color-cream)] border border-[var(--color-border)] text-[var(--color-ink)]"
                  title={cat.is_active ? 'إخفاء' : 'إظهار'}
                >
                  {cat.is_active ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(cat)}
                  className="p-1.5 rounded-full text-red-600 hover:bg-red-50 ms-auto"
                  title="حذف"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
