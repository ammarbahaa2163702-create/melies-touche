import React, { useEffect, useState } from 'react';
import { RotateCcw, Trash2, Upload } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { DEFAULT_SITE_SETTINGS } from '../../data/demoSeed';
import { deleteAllDemoData, saveSiteSettings, uploadWebPImage } from '../../lib/dataService';
import type { SiteSettings } from '../../types';

interface AdminSettingsTabProps {
  onRefresh: () => Promise<void>;
}

export const AdminSettingsTab: React.FC<AdminSettingsTabProps> = ({ onRefresh }) => {
  const { settings, showToast } = useApp();
  const [form, setForm] = useState<SiteSettings>({ ...settings });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [confirmClearDemo, setConfirmClearDemo] = useState(false);
  const [clearingDemo, setClearingDemo] = useState(false);

  useEffect(() => {
    setForm({ ...settings });
  }, [settings]);

  const handleUpload = async (field: 'hero_image' | 'logo_url', file: File | null) => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadWebPImage(file, 'brand');
      setForm((prev) => ({ ...prev, [field]: url }));
      showToast('تم رفع الصورة بنجاح');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'فشل رفع الصورة', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSiteSettings(form);
      await onRefresh();
      showToast('تم حفظ إعدادات الموقع بنجاح');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'تعذر حفظ الإعدادات', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleResetColors = () => {
    setForm((prev) => ({
      ...prev,
      color_primary: DEFAULT_SITE_SETTINGS.color_primary,
      color_bg_pink: DEFAULT_SITE_SETTINGS.color_bg_pink,
      color_cream: DEFAULT_SITE_SETTINGS.color_cream,
      color_berry: DEFAULT_SITE_SETTINGS.color_berry,
      color_gloss: DEFAULT_SITE_SETTINGS.color_gloss,
      color_ink: DEFAULT_SITE_SETTINGS.color_ink,
      color_gold: DEFAULT_SITE_SETTINGS.color_gold,
    }));
  };

  const handleClearDemo = async () => {
    setClearingDemo(true);
    try {
      await deleteAllDemoData();
      setConfirmClearDemo(false);
      await onRefresh();
      showToast('تم حذف جميع البيانات التجريبية بنجاح');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'تعذر حذف البيانات التجريبية', 'error');
    } finally {
      setClearingDemo(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-[var(--color-border)] flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-[var(--color-ink)]">إعدادات الموقع والهوية</h2>
          <p className="text-xs text-[var(--color-muted)]">
            أي تعديل هنا ينعكس فوراً على المتجر ورسائل الواتساب.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving || uploading}
          className="px-6 py-2.5 rounded-full bg-[var(--color-berry)] text-white text-sm font-bold shadow-sm disabled:opacity-50"
        >
          {saving ? 'جاري الحفظ...' : 'حفظ الإعدادات'}
        </button>
      </div>

      {/* WhatsApp & Currency */}
      <section className="bg-white rounded-3xl p-5 sm:p-6 border border-[var(--color-border)] space-y-4">
        <h3 className="text-sm font-bold text-[var(--color-berry)]">واتساب والعملة</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">رقم الواتساب (مع كود الدولة)</label>
            <input
              type="text"
              dir="ltr"
              value={form.whatsapp_number}
              onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
              placeholder="+201117952783"
              className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-3.5 py-2.5 text-sm text-start"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs font-semibold mb-1.5">كود العملة</label>
              <input
                type="text"
                dir="ltr"
                value={form.currency_code}
                onChange={(e) => setForm({ ...form, currency_code: e.target.value })}
                className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-3 py-2.5 text-sm text-start"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">رمز عربي</label>
              <input
                type="text"
                value={form.currency_symbol_ar}
                onChange={(e) => setForm({ ...form, currency_symbol_ar: e.target.value })}
                className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">رمز إنجليزي</label>
              <input
                type="text"
                dir="ltr"
                value={form.currency_symbol_en}
                onChange={(e) => setForm({ ...form, currency_symbol_en: e.target.value })}
                className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-3 py-2.5 text-sm text-start"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">رسالة الترحيب التلقائية (عربي)</label>
            <input
              type="text"
              value={form.whatsapp_greeting_ar}
              onChange={(e) => setForm({ ...form, whatsapp_greeting_ar: e.target.value })}
              className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">رسالة الترحيب التلقائية (إنجليزي)</label>
            <input
              type="text"
              dir="ltr"
              value={form.whatsapp_greeting_en}
              onChange={(e) => setForm({ ...form, whatsapp_greeting_en: e.target.value })}
              className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-3.5 py-2.5 text-sm text-start"
            />
          </div>
        </div>
      </section>

      {/* Announcement Bar */}
      <section className="bg-white rounded-3xl p-5 sm:p-6 border border-[var(--color-border)] space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[var(--color-berry)]">شريط الإعلانات العلوي</h3>
          <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={form.announcement_enabled}
              onChange={(e) => setForm({ ...form, announcement_enabled: e.target.checked })}
              className="accent-[var(--color-berry)]"
            />
            <span>مفعّل</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">نص الشريط (عربي)</label>
            <input
              type="text"
              value={form.announcement_ar}
              onChange={(e) => setForm({ ...form, announcement_ar: e.target.value })}
              className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">نص الشريط (إنجليزي)</label>
            <input
              type="text"
              dir="ltr"
              value={form.announcement_en}
              onChange={(e) => setForm({ ...form, announcement_en: e.target.value })}
              className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-3.5 py-2.5 text-sm text-start"
            />
          </div>
        </div>
      </section>

      {/* Hero Section */}
      <section className="bg-white rounded-3xl p-5 sm:p-6 border border-[var(--color-border)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-[var(--color-berry)]">قسم الواجهة الرئيسية (Hero)</h3>
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--color-bg-pink)] text-[var(--color-berry)] text-xs font-bold cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>{uploading ? 'جاري الرفع...' : 'تغيير صورة Hero'}</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => void handleUpload('hero_image', e.target.files?.[0] || null)}
            />
          </label>
        </div>

        {form.hero_image && (
          <img
            src={form.hero_image}
            alt="Hero preview"
            className="h-32 w-52 rounded-2xl object-cover border border-[var(--color-border)]"
          />
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">العنوان الرئيسي (عربي)</label>
            <input
              type="text"
              value={form.hero_title_ar}
              onChange={(e) => setForm({ ...form, hero_title_ar: e.target.value })}
              className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">العنوان الرئيسي (إنجليزي)</label>
            <input
              type="text"
              dir="ltr"
              value={form.hero_title_en}
              onChange={(e) => setForm({ ...form, hero_title_en: e.target.value })}
              className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-3.5 py-2.5 text-sm text-start"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">الوصف المختصر (عربي)</label>
            <textarea
              rows={2}
              value={form.hero_subtitle_ar}
              onChange={(e) => setForm({ ...form, hero_subtitle_ar: e.target.value })}
              className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">الوصف المختصر (إنجليزي)</label>
            <textarea
              rows={2}
              dir="ltr"
              value={form.hero_subtitle_en}
              onChange={(e) => setForm({ ...form, hero_subtitle_en: e.target.value })}
              className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-3.5 py-2.5 text-sm text-start"
            />
          </div>
        </div>
      </section>

      {/* Logo & Brand Colors */}
      <section className="bg-white rounded-3xl p-5 sm:p-6 border border-[var(--color-border)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-[var(--color-berry)]">اللوجو والألوان</h3>
          <div className="flex items-center gap-2">
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--color-bg-pink)] text-[var(--color-berry)] text-xs font-bold cursor-pointer">
              <Upload className="w-4 h-4" />
              <span>رفع لوجو</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => void handleUpload('logo_url', e.target.files?.[0] || null)}
              />
            </label>
            {form.logo_url && (
              <button
                type="button"
                onClick={() => setForm({ ...form, logo_url: '' })}
                className="px-3 py-2 rounded-full border border-[var(--color-border)] text-xs"
              >
                إزالة اللوجو
              </button>
            )}
            <button
              type="button"
              onClick={handleResetColors}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-full border border-[var(--color-border)] text-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>ألوان افتراضية</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {(
            [
              ['color_primary', 'وردي أساسي'],
              ['color_bg_pink', 'خلفية وردية'],
              ['color_cream', 'كريمي'],
              ['color_berry', 'عنابي الأزرار'],
              ['color_gloss', 'وردي لامع'],
              ['color_ink', 'لون النص'],
              ['color_gold', 'ذهبي هادئ'],
            ] as const
          ).map(([key, label]) => (
            <div key={key} className="p-2.5 rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)]">
              <label className="block text-[11px] font-semibold mb-1.5">{label}</label>
              <div className="flex items-center gap-1.5">
                <input
                  type="color"
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="w-8 h-7 rounded cursor-pointer border-0"
                />
                <span dir="ltr" className="text-[11px] font-mono">
                  {form[key]}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Social Links */}
      <section className="bg-white rounded-3xl p-5 sm:p-6 border border-[var(--color-border)] space-y-4">
        <h3 className="text-sm font-bold text-[var(--color-berry)]">روابط السوشيال ميديا</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">Instagram</label>
            <input
              type="url"
              dir="ltr"
              value={form.social_instagram}
              onChange={(e) => setForm({ ...form, social_instagram: e.target.value })}
              className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-3.5 py-2.5 text-sm text-start"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">TikTok</label>
            <input
              type="url"
              dir="ltr"
              value={form.social_tiktok}
              onChange={(e) => setForm({ ...form, social_tiktok: e.target.value })}
              className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-3.5 py-2.5 text-sm text-start"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Facebook</label>
            <input
              type="url"
              dir="ltr"
              value={form.social_facebook}
              onChange={(e) => setForm({ ...form, social_facebook: e.target.value })}
              className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-3.5 py-2.5 text-sm text-start"
            />
          </div>
        </div>
      </section>

      {/* About & Policies */}
      <section className="bg-white rounded-3xl p-5 sm:p-6 border border-[var(--color-border)] space-y-4">
        <h3 className="text-sm font-bold text-[var(--color-berry)]">نصوص الصفحات (من نحن والسياسات)</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">قصة البراند (عربي)</label>
            <textarea
              rows={4}
              value={form.about_body_ar}
              onChange={(e) => setForm({ ...form, about_body_ar: e.target.value })}
              className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">قصة البراند (إنجليزي)</label>
            <textarea
              rows={4}
              dir="ltr"
              value={form.about_body_en}
              onChange={(e) => setForm({ ...form, about_body_en: e.target.value })}
              className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-3.5 py-2.5 text-sm text-start"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">سياسة الاستبدال والاسترجاع (عربي)</label>
            <textarea
              rows={3}
              value={form.returns_policy_ar}
              onChange={(e) => setForm({ ...form, returns_policy_ar: e.target.value })}
              className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">سياسة الخصوصية (عربي)</label>
            <textarea
              rows={3}
              value={form.privacy_policy_ar}
              onChange={(e) => setForm({ ...form, privacy_policy_ar: e.target.value })}
              className="w-full rounded-2xl bg-[var(--color-cream)] border border-[var(--color-border)] px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>
      </section>

      {/* Delete All Demo Data */}
      <section className="bg-red-50/70 rounded-3xl p-5 sm:p-6 border border-red-200 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-red-800">البيانات التجريبية (Demo Seed)</h3>
          <p className="text-xs text-red-700/80 mt-0.5">
            عند جاهزيتكِ لإضافة منتجاتكِ الحقيقية، يمكنكِ حذف جميع المنتجات والتصنيفات والطلبات التجريبية بضغطة واحدة.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setConfirmClearDemo(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-red-600 text-white text-xs font-bold hover:bg-red-700"
        >
          <Trash2 className="w-4 h-4" />
          <span>حذف كل البيانات التجريبية</span>
        </button>
      </section>

      {confirmClearDemo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-[var(--color-ink)]">حذف البيانات التجريبية</h3>
            <p className="text-sm text-[var(--color-muted)]">
              سيتم حذف كل المنتجات والتصنيفات والطلبات الموسومة كـ «تجريبي»، مع الإبقاء على أي منتجات أو طلبات أضفتِها بنفسكِ.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmClearDemo(false)}
                className="px-4 py-2 rounded-full border border-[var(--color-border)] text-xs font-semibold"
              >
                إلغاء
              </button>
              <button
                type="button"
                disabled={clearingDemo}
                onClick={() => void handleClearDemo()}
                className="px-5 py-2 rounded-full bg-red-600 text-white text-xs font-bold"
              >
                {clearingDemo ? 'جاري الحذف...' : 'تأكيد الحذف'}
              </button>
            </div>
          </div>
        </div>
      )}
    </form>
  );
};
