import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../contexts/AppContext';
import { formatPrice } from '../../i18n/translations';
import { getPrimaryProductImage, getProductPriceSummary, isProductInStock } from '../../lib/dataService';
import type { Product } from '../../types';
import { BrandImage } from '../common/BrandImage';

interface ProductCardProps {
  product: Product;
  previewBadge?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, previewBadge = false }) => {
  const { lang, t, settings, categories } = useApp();
  const [selectedShadeId, setSelectedShadeId] = useState<string | null>(null);

  const name = lang === 'ar' ? product.name_ar : product.name_en;
  const category = categories.find((c) => c.id === product.category_id);
  const categoryName = category ? (lang === 'ar' ? category.name_ar : category.name_en) : null;
  const inStock = isProductInStock(product);
  const { minPrice, hasRange } = getProductPriceSummary(product);

  const activeShade = product.shades.find((s) => s.id === selectedShadeId);
  const displayImage = activeShade?.image_url || getPrimaryProductImage(product);

  return (
    <article className="group rounded-3xl bg-white border border-[var(--color-border)] p-3 sm:p-4 flex flex-col justify-between transition-all duration-300 hover:shadow-[0_14px_34px_rgba(123,30,58,0.1)] hover:-translate-y-1">
      <div>
        <Link
          to={`/product/${product.slug}`}
          className="gloss-shine block relative aspect-[4/5] rounded-2xl overflow-hidden bg-[var(--color-bg-pink)]/45 mb-3.5"
        >
          <BrandImage
            src={displayImage}
            alt={name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />

          {/* Top badges */}
          <div className="absolute top-2.5 start-2.5 flex flex-wrap gap-1.5">
            {!inStock && (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[var(--color-ink)]/85 text-white backdrop-blur-xs">
                {t.product.outOfStock}
              </span>
            )}
            {product.badges?.includes('bestseller') && (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[var(--color-berry)] text-white shadow-xs">
                {t.product.bestsellerBadge}
              </span>
            )}
            {product.badges?.includes('new') && (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/90 text-[var(--color-berry)] border border-[var(--color-primary)]">
                {t.product.newBadge}
              </span>
            )}
            {(product.is_demo || previewBadge) && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[var(--color-gold)]/20 text-[var(--color-ink)] border border-[var(--color-gold)]/40">
                {t.product.demoBadge}
              </span>
            )}
          </div>
        </Link>

        {categoryName && (
          <p className="text-[11px] font-medium tracking-wide uppercase text-[var(--color-muted)] mb-1">
            {categoryName}
          </p>
        )}

        <Link to={`/product/${product.slug}`} className="block">
          <h3 className="text-sm sm:text-base font-semibold text-[var(--color-ink)] group-hover:text-[var(--color-berry)] transition-colors line-clamp-2 leading-snug">
            {name}
          </h3>
        </Link>
      </div>

      <div className="mt-3 pt-2.5 border-t border-[var(--color-border)]/70">
        {/* Shade swatches preview */}
        {product.shades.length > 0 && (
          <div className="flex items-center flex-wrap gap-1.5 mb-2.5">
            {product.shades.slice(0, 6).map((shade) => {
              const isSelected = shade.id === selectedShadeId;
              const shadeName = lang === 'ar' ? shade.name_ar : shade.name_en;
              return (
                <button
                  key={shade.id}
                  type="button"
                  title={shadeName}
                  aria-label={shadeName}
                  onClick={() => setSelectedShadeId(isSelected ? null : shade.id)}
                  style={{ backgroundColor: shade.hex }}
                  className={`shade-swatch w-5 h-5 cursor-pointer border ${
                    isSelected
                      ? 'ring-2 ring-[var(--color-berry)] ring-offset-2 border-white'
                      : 'border-white/90'
                  } ${!shade.is_available ? 'opacity-40' : ''}`}
                />
              );
            })}
            {product.shades.length > 6 && (
              <span className="text-[11px] text-[var(--color-muted)]">
                +{product.shades.length - 6}
              </span>
            )}
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <p className="text-sm sm:text-[15px] font-bold text-[var(--color-berry)]">
            {hasRange ? (
              <>
                <span className="text-xs font-normal text-[var(--color-muted)] me-1">
                  {t.product.priceFrom}
                </span>
                {formatPrice(minPrice, lang, settings)}
              </>
            ) : (
              formatPrice(minPrice, lang, settings)
            )}
          </p>

          <Link
            to={`/product/${product.slug}`}
            className="text-xs font-semibold px-3 py-1.5 rounded-full bg-[var(--color-bg-pink)] text-[var(--color-berry)] hover:bg-[var(--color-berry)] hover:text-white transition-colors"
          >
            {lang === 'ar' ? 'التفاصيل' : 'Select'}
          </Link>
        </div>
      </div>
    </article>
  );
};
