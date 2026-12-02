import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Droplet, Heart, MessageCircle, ShieldCheck, Sparkles } from 'lucide-react';
import { BrandImage } from '../components/common/BrandImage';
import { Reveal } from '../components/common/Reveal';
import { SeoHead } from '../components/common/SeoHead';
import { ProductGridSkeleton } from '../components/common/Skeletons';
import { ProductCard } from '../components/store/ProductCard';
import { useApp } from '../contexts/AppContext';
import { BRAND_NAME, COLOR_FAMILIES } from '../i18n/translations';
import { buildGeneralWhatsappUrl } from '../utils/whatsapp';

export const HomePage: React.FC = () => {
  const { lang, dir, t, settings, categories, products, loading } = useApp();
  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const featuredProducts = products.filter((p) => p.is_featured).slice(0, 8);
  const displayFeatured = featuredProducts.length > 0 ? featuredProducts : products.slice(0, 4);
  const homeShadeFamilies = COLOR_FAMILIES.filter((f) => f.id !== 'Other');

  const renderPillarIcon = (icon: string) => {
    switch (icon) {
      case 'droplet':
        return <Droplet className="w-5 h-5" />;
      case 'heart':
        return <Heart className="w-5 h-5" />;
      case 'shield':
        return <ShieldCheck className="w-5 h-5" />;
      default:
        return <Sparkles className="w-5 h-5" />;
    }
  };

  return (
    <div className="page-enter">
      <SeoHead
        title={`${BRAND_NAME} — ${lang === 'ar' ? 'مستحضرات شفاه فاخرة' : 'Luxury Lip Essentials'}`}
        description={lang === 'ar' ? settings.hero_subtitle_ar : settings.hero_subtitle_en}
      />

      {/* 1. Editorial Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[var(--color-bg-pink)] via-[var(--color-cream)] to-[var(--color-cream)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6 text-center lg:text-start order-2 lg:order-1">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 border border-[var(--color-primary)] text-xs font-semibold text-[var(--color-berry)] shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-[var(--color-gold)]" />
                <span>{lang === 'ar' ? settings.hero_badge_ar : settings.hero_badge_en}</span>
              </span>

              <h1
                className={`text-3xl sm:text-5xl lg:text-[3.4rem] font-bold text-[var(--color-ink)] leading-[1.18] ${
                  lang === 'en' ? 'font-serif-brand tracking-tight' : ''
                }`}
              >
                {lang === 'ar' ? settings.hero_title_ar : settings.hero_title_en}
              </h1>

              <p className="text-base sm:text-lg text-[var(--color-muted)] max-w-xl mx-auto lg:mx-0 leading-relaxed">
                {lang === 'ar' ? settings.hero_subtitle_ar : settings.hero_subtitle_en}
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5 pt-2">
                <Link
                  to="/shop"
                  className="gloss-shine inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[var(--color-berry)] text-white text-sm sm:text-base font-semibold shadow-[0_12px_28px_rgba(123,30,58,0.24)] hover:opacity-95 transition-opacity"
                >
                  <span>{lang === 'ar' ? settings.hero_cta_ar : settings.hero_cta_en}</span>
                  <ArrowIcon className="w-4 h-4" />
                </Link>

                <a
                  href={buildGeneralWhatsappUrl(settings, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white border border-[var(--color-border)] text-[var(--color-berry)] text-sm font-semibold hover:bg-[var(--color-bg-pink)] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{t.home.orderViaWhatsapp}</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2">
              <div className="relative mx-auto max-w-lg lg:max-w-none">
                <div
                  aria-hidden="true"
                  className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-tr from-[var(--color-primary)]/50 via-transparent to-[var(--color-gold)]/20 blur-2xl"
                />
                <div className="relative rounded-[2.25rem] overflow-hidden border border-white shadow-[0_24px_60px_rgba(123,30,58,0.12)] bg-[var(--color-bg-pink)] aspect-[5/4]">
                  <BrandImage
                    src={settings.hero_image}
                    alt={BRAND_NAME}
                    priority
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Shop by Collection */}
      {(loading || categories.length > 0) && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
              <div>
                <h2
                  className={`text-2xl sm:text-3xl font-bold text-[var(--color-ink)] ${
                    lang === 'en' ? 'font-serif-brand' : ''
                  }`}
                >
                  {t.home.shopByCollection}
                </h2>
                <p className="text-sm sm:text-base text-[var(--color-muted)] mt-1.5">
                  {t.home.shopByCollectionSub}
                </p>
              </div>
              <Link
                to="/shop"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-berry)] hover:underline"
              >
                <span>{t.home.viewAll}</span>
                <ArrowIcon className="w-4 h-4" />
              </Link>
            </div>

            {loading && categories.length === 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-7">
                {[0, 1, 2].map((idx) => (
                  <div
                    key={idx}
                    className="rounded-[2rem] overflow-hidden bg-white border border-[var(--color-border)] animate-pulse"
                  >
                    <div className="aspect-[4/3] sm:aspect-square bg-[var(--color-bg-pink)]" />
                    <div className="p-5 flex items-center justify-between">
                      <div className="space-y-2 w-1/2">
                        <div className="h-4 rounded-full bg-[var(--color-primary)]/45 w-3/4" />
                        <div className="h-3 rounded-full bg-[var(--color-primary)]/30 w-1/2" />
                      </div>
                      <div className="w-9 h-9 rounded-full bg-[var(--color-bg-pink)]" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-7">
                {categories.map((cat) => {
                  const catName = lang === 'ar' ? cat.name_ar : cat.name_en;
                  return (
                    <Link
                      key={cat.id}
                      to={`/shop?category=${encodeURIComponent(cat.slug)}`}
                      className="gloss-shine group relative rounded-[2rem] overflow-hidden bg-white border border-[var(--color-border)] shadow-xs hover:shadow-[0_18px_38px_rgba(123,30,58,0.12)] transition-all duration-300"
                    >
                      <div className="aspect-[4/3] sm:aspect-square bg-[var(--color-bg-pink)]/45 overflow-hidden">
                        <BrandImage
                          src={cat.image}
                          alt={catName}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div className="p-5 flex items-center justify-between bg-white">
                        <div>
                          <h3 className="text-lg font-bold text-[var(--color-ink)] group-hover:text-[var(--color-berry)] transition-colors">
                            {catName}
                          </h3>
                          <p className="text-xs text-[var(--color-muted)] mt-0.5">
                            {t.home.exploreCollection}
                          </p>
                        </div>
                        <span className="w-9 h-9 rounded-full bg-[var(--color-bg-pink)] text-[var(--color-berry)] flex items-center justify-center group-hover:bg-[var(--color-berry)] group-hover:text-white transition-colors">
                          <ArrowIcon className="w-4 h-4" />
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </Reveal>
        </section>
      )}

      {/* 3. Shop by Shade */}
      <section className="bg-[var(--color-bg-pink)]/65 border-y border-[var(--color-border)] py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="text-center max-w-xl mx-auto mb-10">
              <h2
                className={`text-2xl sm:text-3xl font-bold text-[var(--color-ink)] ${
                  lang === 'en' ? 'font-serif-brand' : ''
                }`}
              >
                {t.home.shopByShade}
              </h2>
              <p className="text-sm sm:text-base text-[var(--color-muted)] mt-2">
                {t.home.shopByShadeSub}
              </p>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-4 sm:gap-6 max-w-4xl mx-auto">
              {homeShadeFamilies.map((family) => (
                <Link
                  key={family.id}
                  to={`/shop?colorFamily=${encodeURIComponent(family.id)}`}
                  className="group flex flex-col items-center gap-3 p-3 rounded-3xl hover:bg-white/80 transition-colors"
                >
                  <span
                    className="shade-swatch w-16 h-16 sm:w-20 sm:h-20 border-2 border-white"
                    style={{
                      background: `radial-gradient(circle at 35% 30%, #ffffff55 0%, ${family.swatchHex} 65%)`,
                    }}
                  />
                  <span className="text-xs sm:text-sm font-semibold text-[var(--color-ink)] group-hover:text-[var(--color-berry)] transition-colors">
                    {lang === 'ar' ? family.ar : family.en}
                  </span>
                </Link>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. Best Sellers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
            <div>
              <h2
                className={`text-2xl sm:text-3xl font-bold text-[var(--color-ink)] ${
                  lang === 'en' ? 'font-serif-brand' : ''
                }`}
              >
                {t.home.bestSellers}
              </h2>
              <p className="text-sm sm:text-base text-[var(--color-muted)] mt-1.5">
                {t.home.bestSellersSub}
              </p>
            </div>
            <Link
              to="/shop?sort=bestseller"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-berry)] hover:underline"
            >
              <span>{t.home.viewAll}</span>
              <ArrowIcon className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <ProductGridSkeleton count={4} />
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {displayFeatured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </Reveal>
      </section>

      {/* 5. Why Mélie's Touche */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <Reveal>
          <div className="rounded-[2.5rem] bg-white border border-[var(--color-border)] p-7 sm:p-12 shadow-[0_18px_48px_rgba(123,30,58,0.06)]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              <div className="lg:col-span-4 space-y-3">
                <span className="text-xs font-bold uppercase tracking-widest text-[var(--color-gold)]">
                  {BRAND_NAME}
                </span>
                <h2
                  className={`text-2xl sm:text-3xl font-bold text-[var(--color-ink)] ${
                    lang === 'en' ? 'font-serif-brand' : ''
                  }`}
                >
                  {t.home.whyTitle}
                </h2>
                <p className="text-sm sm:text-base text-[var(--color-muted)] leading-relaxed">
                  {t.home.whySub}
                </p>
              </div>

              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
                {settings.why_pillars.map((pillar) => (
                  <div
                    key={pillar.id}
                    className="rounded-3xl bg-[var(--color-cream)] border border-[var(--color-border)]/70 p-5 sm:p-6 flex items-start gap-4"
                  >
                    <div className="w-11 h-11 rounded-2xl bg-[var(--color-bg-pink)] text-[var(--color-berry)] flex items-center justify-center shrink-0">
                      {renderPillarIcon(pillar.icon)}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[var(--color-ink)]">
                        {lang === 'ar' ? pillar.title_ar : pillar.title_en}
                      </h3>
                      <p className="text-xs sm:text-sm text-[var(--color-muted)] mt-1 leading-relaxed">
                        {lang === 'ar' ? pillar.desc_ar : pillar.desc_en}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* 6. Quick WhatsApp Order Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-[var(--color-berry)] to-[#561127] text-white px-6 py-12 sm:px-14 sm:py-16 text-center">
            <div
              aria-hidden="true"
              className="absolute -top-20 -end-20 w-64 h-64 rounded-full bg-[var(--color-gloss)]/30 blur-3xl"
            />
            <div className="relative z-10 max-w-2xl mx-auto space-y-5">
              <h2
                className={`text-2xl sm:text-4xl font-bold ${
                  lang === 'en' ? 'font-serif-brand' : ''
                }`}
              >
                {t.home.quickOrderTitle}
              </h2>
              <p className="text-sm sm:text-base text-white/85 leading-relaxed">
                {t.home.quickOrderSub}
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={buildGeneralWhatsappUrl(settings, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gloss-shine inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-white text-[var(--color-berry)] text-sm sm:text-base font-bold shadow-lg hover:bg-[var(--color-bg-pink)] transition-colors"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>{t.home.orderViaWhatsapp}</span>
                </a>
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-white/35 text-white text-sm font-semibold hover:bg-white/10 transition-colors"
                >
                  <span>{t.nav.shop}</span>
                  <ArrowIcon className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
};
