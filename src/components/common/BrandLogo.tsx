import React from 'react';
import { useApp } from '../../contexts/AppContext';
import { BRAND_NAME } from '../../i18n/translations';

interface BrandLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ className = '', size = 'md' }) => {
  const { settings } = useApp();

  if (settings.logo_url) {
    const heightClass = size === 'sm' ? 'h-8' : size === 'lg' ? 'h-12' : 'h-10';
    return (
      <img
        src={settings.logo_url}
        alt={BRAND_NAME}
        className={`${heightClass} w-auto object-contain ${className}`}
      />
    );
  }

  const textClass =
    size === 'sm'
      ? 'text-xl sm:text-2xl'
      : size === 'lg'
        ? 'text-3xl sm:text-4xl'
        : 'text-2xl sm:text-[1.75rem]';

  return (
    <span
      dir="ltr"
      className={`inline-flex items-center gap-1.5 font-serif-brand italic font-semibold tracking-wide text-[var(--color-berry)] select-none ${textClass} ${className}`}
    >
      <span>{BRAND_NAME}</span>
      <svg
        viewBox="0 0 24 24"
        className="w-3.5 h-3.5 text-[var(--color-gold)] shrink-0"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M12 1.5l1.9 6.6L20.5 10l-6.6 1.9L12 18.5l-1.9-6.6L3.5 10l6.6-1.9L12 1.5z" />
      </svg>
    </span>
  );
};
