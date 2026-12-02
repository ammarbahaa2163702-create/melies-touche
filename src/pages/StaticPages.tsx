import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { MessageCircle, Sparkles } from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';
import { FacebookIcon, InstagramIcon, TikTokIcon } from '../components/common/SocialIcons';
import { useApp } from '../contexts/AppContext';
import { BRAND_NAME } from '../i18n/translations';
import { buildGeneralWhatsappUrl, formatDisplayPhone } from '../utils/whatsapp';

export const AboutPage: React.FC = () => {
  const { lang, t, settings } = useApp();
  const title = lang === 'ar' ? settings.about_title_ar : settings.about_title_en;
  const body = lang === 'ar' ? settings.about_body_ar : settings.about_body_en;

  return (
    <div className="page-enter max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <SeoHead title={title || t.pages.aboutTitle} />

      <div className="rounded-[2.5rem] bg-white border border-[var(--color-border)] p-8 sm:p-14 shadow-sm space-y-6">
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--color-bg-pink)] text-xs font-semibold text-[var(--color-berry)]">
          <Sparkles className="w-3.5 h-3.5 text-[var(--color-gold)]" />
          <span dir="ltr">{BRAND_NAME}</span>
        </span>
        <h1
          className={`text-3xl sm:text-5xl font-bold text-[var(--color-ink)] ${
            lang === 'en' ? 'font-serif-brand' : ''
          }`}
        >
          {title}
        </h1>
        <p className="text-base sm:text-lg text-[var(--color-muted)] leading-loose whitespace-pre-line">
          {body}
        </p>
        <div className="pt-4">
          <Link
            to="/shop"
            className="gloss-shine inline-block px-7 py-3.5 rounded-full bg-[var(--color-berry)] text-white text-sm font-semibold"
          >
            {t.home.exploreCollection}
          </Link>
        </div>
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { lang, t, settings } = useApp();
  const whatsappUrl = buildGeneralWhatsappUrl(settings, lang);

  return (
    <div className="page-enter max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <SeoHead title={t.pages.contactTitle} description={t.pages.contactSub} />

      <div className="rounded-[2.5rem] bg-white border border-[var(--color-border)] p-8 sm:p-14 text-center shadow-sm space-y-6">
        <h1
          className={`text-3xl sm:text-5xl font-bold text-[var(--color-ink)] ${
            lang === 'en' ? 'font-serif-brand' : ''
          }`}
        >
          {t.pages.contactTitle}
        </h1>
        <p className="text-base text-[var(--color-muted)] max-w-lg mx-auto leading-relaxed">
          {t.pages.contactSub}
        </p>

        <div className="pt-2">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="gloss-shine inline-flex items-center gap-3 px-8 py-4 rounded-full bg-[#25D366] text-white text-base font-bold shadow-[0_12px_28px_rgba(37,211,102,0.3)] hover:opacity-95"
          >
            <MessageCircle className="w-5 h-5 fill-current" />
            <span>{t.pages.whatsappChat}</span>
            <span dir="ltr" className="text-xs opacity-90">
              ({formatDisplayPhone(settings.whatsapp_number)})
            </span>
          </a>
        </div>

        <div className="pt-6 border-t border-[var(--color-border)] space-y-4">
          <p className="text-sm font-semibold text-[var(--color-ink)]">{t.pages.followUs}</p>
          <div className="flex items-center justify-center gap-4">
            {settings.social_instagram && (
              <a
                href={settings.social_instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[var(--color-bg-pink)] text-[var(--color-berry)] text-sm font-medium hover:bg-[var(--color-berry)] hover:text-white transition-colors"
              >
                <InstagramIcon className="w-4 h-4" />
                <span>Instagram</span>
              </a>
            )}
            {settings.social_tiktok && (
              <a
                href={settings.social_tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[var(--color-bg-pink)] text-[var(--color-berry)] text-sm font-medium hover:bg-[var(--color-berry)] hover:text-white transition-colors"
              >
                <TikTokIcon className="w-4 h-4" />
                <span>TikTok</span>
              </a>
            )}
            {settings.social_facebook && (
              <a
                href={settings.social_facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[var(--color-bg-pink)] text-[var(--color-berry)] text-sm font-medium hover:bg-[var(--color-berry)] hover:text-white transition-colors"
              >
                <FacebookIcon className="w-4 h-4" />
                <span>Facebook</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const PolicyPage: React.FC = () => {
  const { type } = useParams<{ type: string }>();
  const { lang, t, settings } = useApp();

  const isPrivacy = type === 'privacy';
  const title = isPrivacy ? t.pages.privacyTitle : t.pages.returnsTitle;
  const body = isPrivacy
    ? lang === 'ar'
      ? settings.privacy_policy_ar
      : settings.privacy_policy_en
    : lang === 'ar'
      ? settings.returns_policy_ar
      : settings.returns_policy_en;

  return (
    <div className="page-enter max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <SeoHead title={title} />
      <div className="rounded-[2rem] bg-white border border-[var(--color-border)] p-8 sm:p-12 space-y-5">
        <h1
          className={`text-2xl sm:text-4xl font-bold text-[var(--color-ink)] ${
            lang === 'en' ? 'font-serif-brand' : ''
          }`}
        >
          {title}
        </h1>
        <p className="text-sm sm:text-base text-[var(--color-muted)] leading-loose whitespace-pre-line">
          {body}
        </p>
      </div>
    </div>
  );
};

export const NotFoundPage: React.FC = () => {
  const { lang, t } = useApp();
  return (
    <div className="page-enter max-w-lg mx-auto px-4 py-20 text-center">
      <SeoHead title="404" />
      <div className="rounded-[2.25rem] bg-white border border-[var(--color-border)] p-10 space-y-4">
        <p className="font-serif-brand text-6xl font-bold text-[var(--color-berry)]">404</p>
        <h1
          className={`text-2xl font-bold text-[var(--color-ink)] ${
            lang === 'en' ? 'font-serif-brand' : ''
          }`}
        >
          {t.pages.notFoundTitle}
        </h1>
        <p className="text-sm text-[var(--color-muted)]">{t.pages.notFoundDesc}</p>
        <div className="pt-2">
          <Link
            to="/"
            className="gloss-shine inline-block px-7 py-3 rounded-full bg-[var(--color-berry)] text-white text-sm font-semibold"
          >
            {t.pages.goHome}
          </Link>
        </div>
      </div>
    </div>
  );
};
