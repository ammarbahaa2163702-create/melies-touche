import React, { useState } from 'react';

interface BrandImageProps {
  src: string | null | undefined;
  alt: string;
  className?: string;
  priority?: boolean;
}

export const BrandImage: React.FC<BrandImageProps> = ({
  src,
  alt,
  className = '',
  priority = false,
}) => {
  const [failed, setFailed] = useState(false);

  const resolvedSrc =
    src && src.startsWith('/demo/')
      ? `${import.meta.env.BASE_URL.replace(/\/$/, '')}${src}`
      : src;

  if (!resolvedSrc || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[var(--color-bg-pink)] via-[var(--color-cream)] to-[var(--color-primary)]/40 text-[var(--color-berry)]/50 ${className}`}
      >
        <svg viewBox="0 0 80 80" className="w-12 h-12 opacity-60" fill="none" aria-hidden="true">
          <rect x="28" y="30" width="24" height="36" rx="6" fill="currentColor" fillOpacity="0.22" />
          <rect x="31" y="14" width="18" height="16" rx="4" fill="currentColor" fillOpacity="0.45" />
          <circle cx="54" cy="22" r="4" fill="#E8658F" fillOpacity="0.55" />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
