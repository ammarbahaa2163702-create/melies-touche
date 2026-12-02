import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MessageCircle, Minus, Plus, ShoppingBag, X, ZoomIn } from 'lucide-react';
import { BrandImage } from '../components/common/BrandImage';
import { SeoHead } from '../components/common/SeoHead';
import { ProductCard } from '../components/store/ProductCard';
import { useApp } from '../contexts/AppContext';
import { formatNumber, formatPrice } from '../i18n/translations';
import { isProductInStock } from '../lib/dataService';
import { buildDirectProductWhatsappUrl } from '../utils/whatsapp';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { lang, t, settings, categories, products, loading, addToCart, showToast } = useApp();

  const product = useMemo(() => products.find((p) => p.slug === slug), [products, slug]);

  const [selectedShadeId, setSelectedShadeId] = useState<string | null>(null);
  const [selectedSizeId, setSelectedSizeId] = useState<string | null>(null);
  const [activeImageUrl, setActiveImageUrl] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [zoomOpen, setZoomOpen] = useState(false);

  // Initialize default shade, size, and primary image whenever product changes
  useEffect(() => {
    if (!product) return;
    const defaultShade =
      product.shades.find((s) => s.is_available) || product.shades[0] || null;
    const defaultSize =
      product.sizes.find((s) => s.is_available) || product.sizes[0] || null;
    const primaryImg =
      product.images.find((i) => i.is_primary)?.url || product.images[0]?.url || null;

    setSelectedShadeId(defaultShade ? defaultShade.id : null);
    setSelectedSizeId(defaultSize ? defaultSize.id : null);
    setActiveImageUrl(defaultShade?.image_url || primaryImg);
    setQuantity(1);
  }, [product]);

  if (loading && !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-pulse">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="aspect-square rounded-[2rem] bg-[var(--color-bg-pink)]" />
          <div className="space-y-4 py-6">
            <div className="h-6 w-1/3 rounded-full bg-[var(--color-primary)]/40" />
            <div className="h-10 w-3/4 rounded-full bg-[var(--color-primary)]/50" />
            <div className="h-24 w-full rounded-2xl bg-[var(--color-primary)]/30" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <SeoHead title={t.product.notFoundTitle} />
        <h1 className="text-2xl font-bold text-[var(--color-ink)] mb-2">
          {t.product.notFoundTitle}
        </h1>
        <p className="text-sm text-[var(--color-muted)] mb-6">{t.product.notFoundDesc}</p>
        <Link
          to="/shop"
          className="gloss-shine inline-block px-6 py-3 rounded-full bg-[var(--color-berry)] text-white text-sm font-semibold"
        >
          {t.product.backToShop}
        </Link>
      </div>
    );
  }

  const name = lang === 'ar' ? product.name_ar : product.name_en;
  const description =
    (lang === 'ar' ? product.description_ar : product.description_en) || t.product.noDescription;
  const category = categories.find((c) => c.id === product.category_id);
  const categoryName = category ? (lang === 'ar' ? category.name_ar : category.name_en) : null;

  const selectedShade = product.shades.find((s) => s.id === selectedShadeId) || null;
  const selectedSize = product.sizes.find((s) => s.id === selectedSizeId) || null;

  const unitPrice = selectedSize ? Number(selectedSize.price) : Number(product.base_price ?? 0);
  const productInStock = isProductInStock(product);
  const currentOptionAvailable =
    productInStock &&
    (selectedShade ? selectedShade.is_available : true) &&
    (selectedSize ? selectedSize.is_available : true);

  const allThumbnails = Array.from(
    new Set(
      [
        ...product.images.map((i) => i.url),
        ...product.shades.map((s) => s.image_url).filter((u): u is string => Boolean(u)),
      ].filter(Boolean)
    )
  );

  const mainImage =
    activeImageUrl ||
    selectedShade?.image_url ||
    product.images.find((i) => i.is_primary)?.url ||
    product.images[0]?.url ||
    null;

  const handleSelectShade = (shadeId: string) => {
    setSelectedShadeId(shadeId);
    const shade = product.shades.find((s) => s.id === shadeId);
    if (shade?.image_url) {
      setActiveImageUrl(shade.image_url);
    } else {
      const primary = product.images.find((i) => i.is_primary)?.url || product.images[0]?.url || null;
      setActiveImageUrl(primary);
    }
  };

  const handleAddToCart = () => {
    if (!currentOptionAvailable) return;
    addToCart({
      product_id: product.id,
      slug: product.slug,
      name_ar: product.name_ar,
      name_en: product.name_en,
      shade_id: selectedShade?.id ?? null,
      shade_name_ar: selectedShade?.name_ar ?? null,
      shade_name_en: selectedShade?.name_en ?? null,
      shade_hex: selectedShade?.hex ?? null,
      size_id: selectedSize?.id ?? null,
      size_value: selectedSize?.size_value ?? null,
      size_unit: selectedSize?.unit ?? null,
      unit_price: unitPrice,
      quantity,
      image_url: mainImage,
    });
    showToast(t.product.addedToast);
  };

  const sizeLabel = selectedSize
    ? `${selectedSize.size_value} ${
        selectedSize.unit === 'ml' ? (lang === 'ar' ? 'مل' : 'ml') : lang === 'ar' ? 'جم' : 'g'
      }`
    : null;

  const directWhatsappUrl = buildDirectProductWhatsappUrl(settings, {
    lang,
    productName: name,
    shadeName: selectedShade ? (lang === 'ar' ? selectedShade.name_ar : selectedShade.name_en) : null,
    sizeLabel,
    quantity,
    unitPrice,
  });

  const relatedProducts = products
    .filter((p) => p.id !== product.id && (p.category_id === product.category_id || p.is_featured))
    .slice(0, 4);

  return (
    <div className="page-enter max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <SeoHead title={name} description={description} image={mainImage} />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-[var(--color-muted)] mb-6 flex items-center gap-2">
        <Link to="/" className="hover:text-[var(--color-berry)]">
          {t.nav.home}
        </Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-[var(--color-berry)]">
          {t.nav.shop}
        </Link>
        {categoryName && category && (
          <>
            <span>/</span>
            <Link
              to={`/shop?category=${encodeURIComponent(category.slug)}`}
              className="hover:text-[var(--color-berry)]"
            >
              {categoryName}
            </Link>
          </>
        )}
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Gallery */}
        <div className="lg:col-span-6 space-y-3.5">
          <button
            type="button"
            onClick={() => mainImage && setZoomOpen(true)}
            className="group relative block w-full aspect-square rounded-[2rem] overflow-hidden bg-white border border-[var(--color-border)] shadow-sm cursor-zoom-in"
          >
            <BrandImage src={mainImage} alt={name} priority className="w-full h-full object-cover" />
            {mainImage && (
              <span className="absolute bottom-3 end-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/85 backdrop-blur-xs text-[11px] font-medium text-[var(--color-ink)] shadow-xs opacity-90 group-hover:opacity-100">
                <ZoomIn className="w-3.5 h-3.5" />
                <span>{t.product.zoomHint}</span>
              </span>
            )}
          </button>

          {allThumbnails.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {allThumbnails.map((thumb, idx) => (
                <button
                  key={`${thumb}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageUrl(thumb)}
                  className={`w-20 h-20 rounded-2xl overflow-hidden border-2 shrink-0 bg-white transition-all ${
                    mainImage === thumb
                      ? 'border-[var(--color-berry)] shadow-sm'
                      : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <BrandImage src={thumb} alt={`${name} ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Details & Selectors */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2.5">
              {categoryName && (
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                  {categoryName}
                </span>
              )}
              {product.badges?.includes('new') && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--color-bg-pink)] text-[var(--color-berry)]">
                  {t.product.newBadge}
                </span>
              )}
              {product.badges?.includes('bestseller') && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--color-berry)] text-white">
                  {t.product.bestsellerBadge}
                </span>
              )}
              {!currentOptionAvailable && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--color-ink)] text-white">
                  {t.product.outOfStock}
                </span>
              )}
            </div>

            <h1
              className={`text-2xl sm:text-4xl font-bold text-[var(--color-ink)] leading-tight ${
                lang === 'en' ? 'font-serif-brand' : ''
              }`}
            >
              {name}
            </h1>

            <p className="mt-3 text-2xl sm:text-3xl font-bold text-[var(--color-berry)]">
              {formatPrice(unitPrice, lang, settings)}
            </p>
          </div>

          <p className="text-sm sm:text-base text-[var(--color-muted)] leading-relaxed whitespace-pre-line">
            {description}
          </p>

          {/* Shade Selector (hidden automatically if no shades) */}
          {product.shades.length > 0 && (
            <div className="pt-2 border-t border-[var(--color-border)]">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-bold text-[var(--color-ink)]">
                  {t.product.selectShade}:{' '}
                  <span className="font-medium text-[var(--color-berry)]">
                    {selectedShade
                      ? lang === 'ar'
                        ? selectedShade.name_ar
                        : selectedShade.name_en
                      : ''}
                  </span>
                </span>
                {selectedShade && !selectedShade.is_available && (
                  <span className="text-xs font-medium text-red-600">
                    {t.product.unavailableOption}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-3.5">
                {product.shades.map((shade) => {
                  const isSelected = shade.id === selectedShade?.id;
                  const shadeName = lang === 'ar' ? shade.name_ar : shade.name_en;
                  return (
                    <button
                      key={shade.id}
                      type="button"
                      onClick={() => handleSelectShade(shade.id)}
                      className="flex flex-col items-center gap-1.5 group max-w-[76px]"
                    >
                      <span
                        style={{ backgroundColor: shade.hex }}
                        className={`shade-swatch w-11 h-11 border-2 ${
                          isSelected
                            ? 'ring-2 ring-[var(--color-berry)] ring-offset-2 border-white scale-105'
                            : 'border-white'
                        } ${!shade.is_available ? 'opacity-40' : ''}`}
                      />
                      <span
                        className={`text-[11px] text-center leading-tight ${
                          isSelected
                            ? 'font-bold text-[var(--color-berry)]'
                            : 'text-[var(--color-muted)] group-hover:text-[var(--color-ink)]'
                        }`}
                      >
                        {shadeName}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Size Selector (hidden automatically if no sizes) */}
          {product.sizes.length > 0 && (
            <div className="pt-2 border-t border-[var(--color-border)]">
              <span className="block text-sm font-bold text-[var(--color-ink)] mb-3">
                {t.product.selectSize}
              </span>
              <div className="flex flex-wrap gap-2.5">
                {product.sizes.map((size) => {
                  const isSelected = size.id === selectedSize?.id;
                  const unitText =
                    size.unit === 'ml'
                      ? lang === 'ar'
                        ? 'مل'
                        : 'ml'
                      : lang === 'ar'
                        ? 'جم'
                        : 'g';
                  return (
                    <button
                      key={size.id}
                      type="button"
                      onClick={() => setSelectedSizeId(size.id)}
                      className={`px-4 py-2.5 rounded-2xl text-sm font-semibold border transition-all ${
                        isSelected
                          ? 'bg-[var(--color-berry)] text-white border-[var(--color-berry)] shadow-sm'
                          : 'bg-white text-[var(--color-ink)] border-[var(--color-border)] hover:border-[var(--color-berry)]'
                      } ${!size.is_available ? 'opacity-50 line-through' : ''}`}
                    >
                      {formatNumber(size.size_value, lang)} {unitText}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity + Add to Cart + Direct WhatsApp */}
          <div className="pt-3 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-full border border-[var(--color-border)] bg-white px-2 py-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2 text-[var(--color-ink)] hover:text-[var(--color-berry)]"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-bold">{formatNumber(quantity, lang)}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="p-2 text-[var(--color-ink)] hover:text-[var(--color-berry)]"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={!currentOptionAvailable}
                onClick={handleAddToCart}
                className="gloss-shine flex-1 min-w-[200px] inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[var(--color-berry)] text-white text-sm sm:text-base font-semibold shadow-[0_12px_28px_rgba(123,30,58,0.22)] hover:opacity-95 disabled:opacity-45 disabled:cursor-not-allowed transition-opacity"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>
                  {currentOptionAvailable ? t.product.addToCart : t.product.outOfStock}
                </span>
              </button>
            </div>

            <a
              href={directWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-white border border-[var(--color-berry)]/30 text-[var(--color-berry)] text-sm font-semibold hover:bg-[var(--color-bg-pink)] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{t.product.orderDirectWhatsapp}</span>
            </a>

            <p className="text-xs text-[var(--color-muted)] text-center sm:text-start">
              {t.cart.shippingNote}
            </p>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 sm:mt-20 pt-10 border-t border-[var(--color-border)]">
          <h2
            className={`text-2xl sm:text-3xl font-bold text-[var(--color-ink)] mb-7 ${
              lang === 'en' ? 'font-serif-brand' : ''
            }`}
          >
            {t.product.relatedTitle}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Lightbox Zoom Modal */}
      {zoomOpen && mainImage && (
        <div
          className="fixed inset-0 z-50 bg-[var(--color-ink)]/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            className="absolute top-5 end-5 p-2.5 rounded-full bg-white text-[var(--color-ink)] shadow-lg"
            aria-label={t.nav.close}
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={mainImage}
            alt={name}
            className="max-h-[88vh] max-w-[92vw] rounded-3xl object-contain bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};
