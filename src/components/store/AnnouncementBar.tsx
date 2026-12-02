import React from 'react';
import { useApp } from '../../contexts/AppContext';

export const AnnouncementBar: React.FC = () => {
  const { lang, settings } = useApp();

  if (!settings.announcement_enabled) return null;
  const text = lang === 'ar' ? settings.announcement_ar : settings.announcement_en;
  if (!text?.trim()) return null;

  const items = Array.from({ length: 6 }, (_, i) => (
    <span key={i} className="inline-flex items-center gap-6 px-6 text-xs sm:text-[13px] font-medium tracking-wide">
      <span>{text}</span>
      <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-gold)] opacity-80" aria-hidden="true" />
    </span>
  ));

  return (
    <div className="bg-[var(--color-berry)] text-[var(--color-cream)] overflow-hidden py-2 border-b border-white/10">
      <div className="marquee-track whitespace-nowrap" aria-live="off">
        <div className="flex items-center">{items}</div>
        <div className="flex items-center" aria-hidden="true">
          {items}
        </div>
      </div>
    </div>
  );
};
