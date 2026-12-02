import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { buildGeneralWhatsappUrl } from '../../utils/whatsapp';

export const FloatingWhatsapp: React.FC = () => {
  const { settings, lang } = useApp();
  const url = buildGeneralWhatsappUrl(settings, lang);

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={tLabel(lang)}
      className="gloss-shine fixed bottom-5 end-5 z-30 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#25D366] text-white shadow-[0_10px_28px_rgba(37,211,102,0.38)] hover:scale-105 transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-berry)]"
    >
      <MessageCircle className="w-5 h-5 fill-current" />
      <span className="hidden sm:inline text-xs font-bold">
        {lang === 'ar' ? 'اطلبي عبر واتساب' : 'WhatsApp'}
      </span>
    </a>
  );
};

function tLabel(lang: 'ar' | 'en'): string {
  return lang === 'ar' ? 'تواصلي عبر واتساب' : 'Chat on WhatsApp';
}
