import React from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { BRAND_NAME } from '../../i18n/translations';
import { buildGeneralWhatsappUrl, formatDisplayPhone } from '../../utils/whatsapp';
import { BrandLogo } from '../common/BrandLogo';
import { FacebookIcon, InstagramIcon, TikTokIcon } from '../common/SocialIcons';

const CURRENT_YEAR = new Date().getFullYear();

export const Footer: React.FC = () => {
  const { lang, t, settings } = useApp();
  const whatsappUrl = buildGeneralWhatsappUrl(settings, lang);

  return (
    <footer className="bg-white border-t border-[var(--color-border)] pt-14 pb-8 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-[var(--color-border)]">
          {/* Brand summary */}
          <div className="space-y-4">
            <BrandLogo size="md" />
            <p className="text-sm text-[var(--color-muted)] leading-relaxed max-w-xs">
              {lang === 'ar' ? settings.hero_subtitle_ar : settings.hero_subtitle_en}
            </p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-berry)] hover:underline"
            >
              <MessageCircle className="w-4 h-4" />
              <span dir="ltr">{formatDisplayPhone(settings.whatsapp_number)}</span>
            </a>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-sm font-bold text-[var(--color-ink)] mb-4">{t.footer.quickLinks}</h3>
            <ul className="space-y-2.5 text-sm text-[var(--color-muted)]">
              <li>
                <Link to="/" className="hover:text-[var(--color-berry)] transition-colors">
                  {t.nav.home}
                </Link>
              </li>
              <li>
                <Link to="/shop" className="hover:text-[var(--color-berry)] transition-colors">
                  {t.nav.shop}
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[var(--color-berry)] transition-colors">
                  {t.nav.about}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[var(--color-berry)] transition-colors">
                  {t.nav.contact}
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies */}
          <div>
            <h3 className="text-sm font-bold text-[var(--color-ink)] mb-4">{t.footer.policies}</h3>
            <ul className="space-y-2.5 text-sm text-[var(--color-muted)]">
              <li>
                <Link to="/policies/returns" className="hover:text-[var(--color-berry)] transition-colors">
                  {t.pages.returnsTitle}
                </Link>
              </li>
              <li>
                <Link to="/policies/privacy" className="hover:text-[var(--color-berry)] transition-colors">
                  {t.pages.privacyTitle}
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-[var(--color-berry)] transition-colors">
                  {t.nav.admin}
                </Link>
              </li>
            </ul>
          </div>

          {/* Connect & Social */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-[var(--color-ink)]">{t.footer.connect}</h3>
            <div className="flex items-center gap-3">
              {settings.social_instagram && (
                <a
                  href={settings.social_instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-10 h-10 rounded-full bg-[var(--color-bg-pink)] text-[var(--color-berry)] flex items-center justify-center hover:bg-[var(--color-berry)] hover:text-white transition-colors"
                >
                  <InstagramIcon className="w-4 h-4" />
                </a>
              )}
              {settings.social_tiktok && (
                <a
                  href={settings.social_tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok"
                  className="w-10 h-10 rounded-full bg-[var(--color-bg-pink)] text-[var(--color-berry)] flex items-center justify-center hover:bg-[var(--color-berry)] hover:text-white transition-colors"
                >
                  <TikTokIcon className="w-4 h-4" />
                </a>
              )}
              {settings.social_facebook && (
                <a
                  href={settings.social_facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="w-10 h-10 rounded-full bg-[var(--color-bg-pink)] text-[var(--color-berry)] flex items-center justify-center hover:bg-[var(--color-berry)] hover:text-white transition-colors"
                >
                  <FacebookIcon className="w-4 h-4" />
                </a>
              )}
            </div>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="gloss-shine inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[var(--color-berry)] text-white text-xs font-semibold"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{t.footer.whatsappSupport}</span>
            </a>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--color-muted)]">
          <p>
            © {CURRENT_YEAR} <span dir="ltr">{BRAND_NAME}</span> — {t.footer.rights}
          </p>
          <p>{t.cart.shippingNote}</p>
        </div>
      </div>
    </footer>
  );
};
