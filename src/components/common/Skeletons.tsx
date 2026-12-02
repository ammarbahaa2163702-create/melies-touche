import React from 'react';

export const ProductGridSkeleton: React.FC<{ count?: number }> = ({ count = 4 }) => (
  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className="rounded-3xl bg-white p-3.5 border border-[var(--color-border)] animate-pulse"
      >
        <div className="aspect-[4/5] rounded-2xl bg-[var(--color-bg-pink)] mb-3.5" />
        <div className="h-3.5 w-3/4 rounded-full bg-[var(--color-primary)]/40 mb-2" />
        <div className="h-3 w-1/2 rounded-full bg-[var(--color-primary)]/30 mb-3" />
        <div className="flex gap-1.5">
          <span className="w-4 h-4 rounded-full bg-[var(--color-primary)]/50" />
          <span className="w-4 h-4 rounded-full bg-[var(--color-primary)]/40" />
          <span className="w-4 h-4 rounded-full bg-[var(--color-primary)]/30" />
        </div>
      </div>
    ))}
  </div>
);
