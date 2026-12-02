import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';
import { ProductGridSkeleton } from '../components/common/Skeletons';
import { ProductCard } from '../components/store/ProductCard';
import { useApp } from '../contexts/AppContext';
import { COLOR_FAMILIES, formatNumber } from '../i18n/translations';
import { getProductPriceSummary, isProductInStock } from '../lib/dataService';

type SortOption = 'newest' | 'bestseller' | 'price_asc' | 'price_desc';

export const ShopPage: React.FC = () => {
  const { lang, dir, t, categories, products, loading } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const selectedCategory = searchParams.get('category') || '';
  const selectedColorFamily = searchParams.get('colorFamily') || '';
  const selectedSize = searchParams.get('size') || '';
  const availableOnly = searchParams.get('available') === '1';
  const query = searchParams.get('q') || '';
  const sort = (searchParams.get('sort') as SortOption) || 'newest';
  const minPriceParam = searchParams.get('minPrice') || '';
  const maxPriceParam = searchParams.get('maxPrice') || '';

  // Local input states prevent dropped keystrokes / URL-sync race conditions while typing
  const [localQuery, setLocalQuery] = useState(query);
  const [localMinPrice, setLocalMinPrice] = useState(minPriceParam);
  const [localMaxPrice, setLocalMaxPrice] = useState(maxPriceParam);

  useEffect(() => {
    setLocalQuery(query);
  }, [query]);

  useEffect(() => {
    setLocalMinPrice(minPriceParam);
  }, [minPriceParam]);

  useEffect(() => {
    setLocalMaxPrice(maxPriceParam);
  }, [maxPriceParam]);

  // Debounce syncing local text/price inputs back to URL query params
  useEffect(() => {
    const timer = setTimeout(() => {
      const next = new URLSearchParams(searchParams);
      let changed = false;

      const syncKey = (key: string, val: string) => {
        const trimmed = val.trim();
        const cur = next.get(key) || '';
        if (trimmed !== cur) {
          if (trimmed) next.set(key, trimmed);
          else next.delete(key);
          changed = true;
        }
      };

      syncKey('q', localQuery);
      syncKey('minPrice', localMinPrice);
      syncKey('maxPrice', localMaxPrice);

      if (changed) {
        setSearchParams(next, { replace: true });
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [localQuery, localMinPrice, localMaxPrice, searchParams, setSearchParams]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  const clearAllFilters = () => {
    setLocalQuery('');
    setLocalMinPrice('');
    setLocalMaxPrice('');
    setSearchParams({}, { replace: true });
  };

  const availableSizes = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      p.sizes.forEach((s) => set.add(`${s.size_value}-${s.unit}`));
    });
    return Array.from(set).sort((a, b) => parseFloat(a) - parseFloat(b));
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = localQuery.trim().toLowerCase();
    const minP = localMinPrice ? Number(localMinPrice) : null;
    const maxP = localMaxPrice ? Number(localMaxPrice) : null;

    const list = products.filter((p) => {
      if (selectedCategory) {
        const cat = categories.find((c) => c.slug === selectedCategory || c.id === selectedCategory);
        if (!cat || p.category_id !== cat.id) return false;
      }

      if (selectedColorFamily) {
        const hasShade = p.shades.some(
          (sh) =>
            sh.color_family === selectedColorFamily &&
            (!availableOnly || sh.is_available)
        );
        if (!hasShade) return false;
      }

      if (selectedSize) {
        const hasSize = p.sizes.some(
          (sz) =>
            `${sz.size_value}-${sz.unit}` === selectedSize &&
            (!availableOnly || sz.is_available)
        );
        if (!hasSize) return false;
      }

      if (availableOnly && !isProductInStock(p)) return false;

      const { minPrice, maxPrice } = getProductPriceSummary(p);
      if (minP !== null && !Number.isNaN(minP) && maxPrice < minP) return false;
      if (maxP !== null && !Number.isNaN(maxP) && minPrice > maxP) return false;

      if (q) {
        const haystack = [
          p.name_ar,
          p.name_en,
          p.description_ar,
          p.description_en,
          ...p.shades.map((s) => `${s.name_ar} ${s.name_en} ${s.color_family}`),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    return list.sort((a, b) => {
      if (sort === 'bestseller') {
        const aBest = a.badges?.includes('bestseller') ? 1 : 0;
        const bBest = b.badges?.includes('bestseller') ? 1 : 0;
        if (bBest !== aBest) return bBest - aBest;
      }
      if (sort === 'price_asc') {
        return getProductPriceSummary(a).minPrice - getProductPriceSummary(b).minPrice;
      }
      if (sort === 'price_desc') {
        return getProductPriceSummary(b).minPrice - getProductPriceSummary(a).minPrice;
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [
    products,
    categories,
    selectedCategory,
    selectedColorFamily,
    selectedSize,
    availableOnly,
    localMinPrice,
    localMaxPrice,
    localQuery,
    sort,
  ]);

  const hasActiveFilters = Boolean(
    selectedCategory ||
      selectedColorFamily ||
      selectedSize ||
      availableOnly ||
      localQuery ||
      localMinPrice ||
      localMaxPrice
  );

  const filterControls = (
    <div className="space-y-6">
      {/* Category */}
      <div>
        <h3 className="text-sm font-bold text-[var(--color-ink)] mb-2.5">{t.shop.category}</h3>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => updateParam('category', '')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              !selectedCategory
                ? 'bg-[var(--color-berry)] text-white border-[var(--color-berry)]'
                : 'bg-white text-[var(--color-ink)] border-[var(--color-border)] hover:bg-[var(--color-bg-pink)]'
            }`}
          >
            {t.shop.allCategories}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => updateParam('category', selectedCategory === cat.slug ? '' : cat.slug)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                selectedCategory === cat.slug
                  ? 'bg-[var(--color-berry)] text-white border-[var(--color-berry)]'
                  : 'bg-white text-[var(--color-ink)] border-[var(--color-border)] hover:bg-[var(--color-bg-pink)]'
              }`}
            >
              {lang === 'ar' ? cat.name_ar : cat.name_en}
            </button>
          ))}
        </div>
      </div>

      {/* Color Family */}
      <div>
        <h3 className="text-sm font-bold text-[var(--color-ink)] mb-2.5">{t.shop.colorFamily}</h3>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => updateParam('colorFamily', '')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              !selectedColorFamily
                ? 'bg-[var(--color-berry)] text-white border-[var(--color-berry)]'
                : 'bg-white text-[var(--color-ink)] border-[var(--color-border)] hover:bg-[var(--color-bg-pink)]'
            }`}
          >
            {t.shop.allColors}
          </button>
          {COLOR_FAMILIES.map((cf) => (
            <button
              key={cf.id}
              type="button"
              onClick={() => updateParam('colorFamily', selectedColorFamily === cf.id ? '' : cf.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                selectedColorFamily === cf.id
                  ? 'bg-[var(--color-berry)] text-white border-[var(--color-berry)]'
                  : 'bg-white text-[var(--color-ink)] border-[var(--color-border)] hover:bg-[var(--color-bg-pink)]'
              }`}
            >
              <span
                className="w-3 h-3 rounded-full border border-white/90 shadow-xs"
                style={{ backgroundColor: cf.swatchHex }}
              />
              <span>{lang === 'ar' ? cf.ar : cf.en}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Size (ml/g) */}
      {availableSizes.length > 0 && (
        <div>
          <h3 className="text-sm font-bold text-[var(--color-ink)] mb-2.5">{t.shop.size}</h3>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => updateParam('size', '')}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                !selectedSize
                  ? 'bg-[var(--color-berry)] text-white border-[var(--color-berry)]'
                  : 'bg-white text-[var(--color-ink)] border-[var(--color-border)] hover:bg-[var(--color-bg-pink)]'
              }`}
            >
              {t.shop.allSizes}
            </button>
            {availableSizes.map((szKey) => {
              const [val, unit] = szKey.split('-');
              const label = `${formatNumber(Number(val), lang)} ${
                unit === 'ml' ? (lang === 'ar' ? 'مل' : 'ml') : lang === 'ar' ? 'جم' : 'g'
              }`;
              return (
                <button
                  key={szKey}
                  type="button"
                  onClick={() => updateParam('size', selectedSize === szKey ? '' : szKey)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                    selectedSize === szKey
                      ? 'bg-[var(--color-berry)] text-white border-[var(--color-berry)]'
                      : 'bg-white text-[var(--color-ink)] border-[var(--color-border)] hover:bg-[var(--color-bg-pink)]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Price Range */}
      <div>
        <h3 className="text-sm font-bold text-[var(--color-ink)] mb-2.5">{t.shop.priceRange}</h3>
        <div className="grid grid-cols-2 gap-2.5">
          <input
            id="shop-min-price"
            name="minPrice"
            type="number"
            min={0}
            aria-label={t.shop.minPrice}
            value={localMinPrice}
            onChange={(e) => setLocalMinPrice(e.target.value)}
            placeholder={t.shop.minPrice}
            className="w-full rounded-xl bg-white border border-[var(--color-border)] px-3 py-2 text-xs focus:outline-none focus:border-[var(--color-berry)]"
          />
          <input
            id="shop-max-price"
            name="maxPrice"
            type="number"
            min={0}
            aria-label={t.shop.maxPrice}
            value={localMaxPrice}
            onChange={(e) => setLocalMaxPrice(e.target.value)}
            placeholder={t.shop.maxPrice}
            className="w-full rounded-xl bg-white border border-[var(--color-border)] px-3 py-2 text-xs focus:outline-none focus:border-[var(--color-berry)]"
          />
        </div>
      </div>

      {/* Available only */}
      <label className="flex items-center gap-2.5 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={availableOnly}
          onChange={(e) => updateParam('available', e.target.checked ? '1' : '')}
          className="w-4 h-4 accent-[var(--color-berry)] rounded"
        />
        <span className="text-sm font-medium text-[var(--color-ink)]">{t.shop.availableOnly}</span>
      </label>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={clearAllFilters}
          className="w-full py-2.5 rounded-full border border-[var(--color-berry)]/30 text-xs font-semibold text-[var(--color-berry)] hover:bg-[var(--color-bg-pink)] transition-colors"
        >
          {t.shop.clearFilters}
        </button>
      )}
    </div>
  );

  return (
    <div className="page-enter max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <SeoHead title={t.shop.title} description={t.shop.subtitle} />

      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1
            className={`text-3xl sm:text-4xl font-bold text-[var(--color-ink)] ${
              lang === 'en' ? 'font-serif-brand' : ''
            }`}
          >
            {t.shop.title}
          </h1>
          <p className="text-sm sm:text-base text-[var(--color-muted)] mt-1">{t.shop.subtitle}</p>
        </div>

        {/* Search + Sort + Mobile Filters button */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:flex-initial sm:w-60">
            <Search className="w-4 h-4 text-[var(--color-muted)] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
            <input
              id="shop-search"
              name="q"
              type="search"
              aria-label={t.nav.searchTitle}
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              placeholder={t.nav.searchPlaceholder}
              className="w-full rounded-full bg-white border border-[var(--color-border)] ps-9 pe-4 py-2 text-xs sm:text-sm focus:outline-none focus:border-[var(--color-berry)]"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            aria-label={t.shop.sortBy}
            className="rounded-full bg-white border border-[var(--color-border)] px-3.5 py-2 text-xs sm:text-sm font-medium text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-berry)]"
          >
            <option value="newest">{t.shop.sortNewest}</option>
            <option value="bestseller">{t.shop.sortBestseller}</option>
            <option value="price_asc">{t.shop.sortPriceAsc}</option>
            <option value="price_desc">{t.shop.sortPriceDesc}</option>
          </select>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 rounded-full bg-white border border-[var(--color-border)] px-3.5 py-2 text-xs font-semibold text-[var(--color-berry)]"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{t.shop.filters}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Desktop sidebar */}
        <aside className="hidden lg:block lg:col-span-3 rounded-3xl bg-white border border-[var(--color-border)] p-6 sticky top-24">
          <div className="flex items-center justify-between mb-5 pb-3 border-b border-[var(--color-border)]">
            <h2 className="text-sm font-bold text-[var(--color-ink)]">{t.shop.filters}</h2>
            <span className="text-xs text-[var(--color-muted)]">
              {formatNumber(filteredProducts.length, lang)} {t.shop.resultsCount}
            </span>
          </div>
          {filterControls}
        </aside>

        {/* Product grid */}
        <div className="lg:col-span-9">
          {loading ? (
            <ProductGridSkeleton count={6} />
          ) : filteredProducts.length === 0 ? (
            <div className="rounded-3xl bg-white border border-[var(--color-border)] p-10 sm:p-14 text-center max-w-lg mx-auto my-6">
              <div className="w-14 h-14 rounded-full bg-[var(--color-bg-pink)] text-[var(--color-berry)] mx-auto flex items-center justify-center mb-4">
                <Search className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-[var(--color-ink)] mb-1.5">
                {t.shop.emptyTitle}
              </h2>
              <p className="text-sm text-[var(--color-muted)] mb-6">{t.shop.emptyDesc}</p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="gloss-shine px-6 py-2.5 rounded-full bg-[var(--color-berry)] text-white text-sm font-semibold"
              >
                {t.shop.resetAll}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-[var(--color-ink)]/40 backdrop-blur-xs"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <aside
            dir={dir}
            className="fixed inset-y-0 start-0 w-[85%] max-w-sm bg-[var(--color-cream)] p-6 overflow-y-auto z-10 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-[var(--color-border)]">
              <h2 className="text-base font-bold text-[var(--color-ink)]">{t.shop.filters}</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1.5 rounded-full hover:bg-[var(--color-bg-pink)]"
                aria-label={t.nav.close}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {filterControls}
          </aside>
        </div>
      )}
    </div>
  );
};
