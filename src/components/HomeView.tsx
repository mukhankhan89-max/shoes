import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Sparkles, Star } from 'lucide-react';
import { useBoutique } from '../context/BoutiqueContext';
import { GLOBAL_TESTIMONIALS, IMAGES, PRODUCTS } from '../data/products';
import { ProductCard } from './ProductCard';

type HomeTab = 'best-sellers' | 'new-arrivals' | 'high-heels' | 'ballet-flats' | 'offers';

export const HomeView: React.FC = () => {
  const { navigate, showToast } = useBoutique();
  const [activeTab, setActiveTab] = useState<HomeTab>('best-sellers');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState<string | null>(null);
  const [subscribed, setSubscribed] = useState(false);

  const displayedProducts = useMemo(() => {
    switch (activeTab) {
      case 'best-sellers':
        return PRODUCTS.filter((p) => p.isBestSeller).slice(0, 6);
      case 'new-arrivals':
        return PRODUCTS.filter((p) => p.isNewArrival).slice(0, 6);
      case 'high-heels':
        return PRODUCTS.filter((p) => p.category === 'high-heels');
      case 'ballet-flats':
        return PRODUCTS.filter((p) => p.category === 'ballet-flats');
      case 'offers':
        return PRODUCTS.filter((p) => Boolean(p.originalPrice));
      default:
        return PRODUCTS.slice(0, 6);
    }
  }, [activeTab]);

  const scrollToShowcase = () => {
    const el = document.getElementById('collections-showcase');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setNewsletterError('Please enter a valid email address.');
      return;
    }
    setNewsletterError(null);
    setSubscribed(true);
    setNewsletterEmail('');
    showToast('Welcome to the Maison Haute Parure private correspondence');
  };

  return (
    <div className="space-y-12 sm:space-y-16 md:space-y-24 pb-12 sm:pb-16">
      {/* 1. Editorial Hero Showcase */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 lg:px-16 pt-5 sm:pt-8 md:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 lg:gap-12 items-stretch bg-[#F2E9DD] rounded-2xl border border-[#CFC0AE] overflow-hidden">
          {/* Left Copy Column */}
          <div className="lg:col-span-5 p-6 sm:p-10 lg:p-14 flex flex-col justify-center space-y-5 sm:space-y-6 order-2 lg:order-1">
            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-[#634810]">
              Autumn / Winter Atelier Edit
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl xl:text-[54px] font-normal leading-[1.12] tracking-tight text-[#25211E]">
              Sculpted Poise, from{' '}
              <em className="italic text-[#634810] font-normal">Stiletto</em> to Silk Flat
            </h1>
            <p className="text-sm sm:text-base text-[#4A423C] leading-relaxed max-w-md">
              Hand-lasted in Como duchess satin, supple French lambskin, and velvet suede. Two timeless silhouettes engineered for effortless grace from dawn gallery walks to candlelit evenings.
            </p>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 pt-1 sm:pt-2">
              <button
                type="button"
                onClick={scrollToShowcase}
                className="col-span-2 min-h-[46px] px-7 py-3 rounded-lg bg-[#C6A15B] hover:bg-[#B38E46] text-[#25211E] text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 transition-all cursor-pointer shadow-[0_6px_20px_rgba(198,161,91,0.25)] whitespace-nowrap"
              >
                <span>Shop Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('high-heels')}
                className="min-h-[46px] px-4 sm:px-6 py-3 rounded-lg border border-[#25211E]/25 hover:border-[#25211E] hover:bg-[#E0D2C0]/60 text-[#25211E] text-xs font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer whitespace-nowrap text-center"
              >
                High Heels
              </button>
              <button
                type="button"
                onClick={() => navigate('ballet-flats')}
                className="min-h-[46px] px-4 sm:px-6 py-3 rounded-lg border border-[#25211E]/25 hover:border-[#25211E] hover:bg-[#E0D2C0]/60 text-[#25211E] text-xs font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer whitespace-nowrap text-center"
              >
                Ballet Flats
              </button>
            </div>
          </div>

          {/* Right Media Column */}
          <div className="lg:col-span-7 relative aspect-[3/2] lg:aspect-auto lg:min-h-[500px] bg-[#E0D2C0] order-1 lg:order-2">
            <img
              src={IMAGES.hero}
              alt="Ballet Flats, Chic Sandals, and Elegant High Heels curated showcase"
              referrerPolicy="no-referrer"
              fetchPriority="high"
              decoding="sync"
              className="w-full h-full object-cover object-bottom"
            />
          </div>
        </div>

        {/* Dual Category Entry Strip */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mt-6 sm:mt-8">
          <button
            type="button"
            onClick={() => navigate('high-heels')}
            className="group p-5 sm:p-8 rounded-2xl bg-[#F2E9DD] border border-[#CFC0AE] hover:border-[#C6A15B] flex items-center justify-between gap-4 sm:gap-6 text-left transition-all cursor-pointer"
          >
            <div className="space-y-1.5 min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] sm:tracking-[0.16em] text-[#634810]">
                Collection 01 · 65mm – 105mm
              </p>
              <h2 className="font-serif text-xl sm:text-3xl text-[#25211E]">
                Elegant High Heels
              </h2>
              <p className="text-xs sm:text-sm text-[#4A423C] leading-relaxed">
                Stilettos, court pumps, architectural block heels &amp; party heels
              </p>
              <span className="inline-flex items-center gap-1.5 pt-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#25211E] group-hover:text-[#634810] transition-colors">
                <span>Enter Heels Salon</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
            <img
              src={IMAGES.stilettoChampagne}
              alt="Elegant High Heels"
              referrerPolicy="no-referrer"
              loading="lazy"
              decoding="async"
              className="w-20 h-20 sm:w-36 sm:h-28 rounded-xl object-cover bg-[#E0D2C0] shrink-0 group-hover:scale-[1.03] transition-transform duration-300"
            />
          </button>

          <button
            type="button"
            onClick={() => navigate('ballet-flats')}
            className="group p-5 sm:p-8 rounded-2xl bg-[#F2E9DD] border border-[#CFC0AE] hover:border-[#C6A15B] flex items-center justify-between gap-4 sm:gap-6 text-left transition-all cursor-pointer"
          >
            <div className="space-y-1.5 min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] sm:tracking-[0.16em] text-[#634810]">
                Collection 02 · 10mm – 15mm
              </p>
              <h2 className="font-serif text-xl sm:text-3xl text-[#25211E]">
                Artisanal Ballet Flats
              </h2>
              <p className="text-xs sm:text-sm text-[#4A423C] leading-relaxed">
                Classic lambskin, silk bow flats, pointed-toe &amp; quilted suede
              </p>
              <span className="inline-flex items-center gap-1.5 pt-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#25211E] group-hover:text-[#634810] transition-colors">
                <span>Enter Flats Salon</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
            <img
              src={IMAGES.flatClassic}
              alt="Artisanal Ballet Flats"
              referrerPolicy="no-referrer"
              loading="lazy"
              decoding="async"
              className="w-20 h-20 sm:w-36 sm:h-28 rounded-xl object-cover bg-[#E0D2C0] shrink-0 group-hover:scale-[1.03] transition-transform duration-300"
            />
          </button>
        </div>
      </section>

      {/* 2. Featured Curated Showcase (Best Sellers, New Arrivals, Heels, Flats, Seasonal Offers) */}
      <section
        id="collections-showcase"
        className="bg-[#DFD0BD] border-y border-[#CFC0AE] py-12 sm:py-14 md:py-18"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 lg:px-16 space-y-6 sm:space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6 border-b border-[#CFC0AE] pb-5 sm:pb-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#634810]">
                Curated Wardrobe
              </p>
              <h2 className="font-serif text-2xl sm:text-4xl text-[#25211E]">
                Signature Footwear Edit
              </h2>
            </div>

            {/* Interactive Filter Tabs */}
            <div className="flex items-center gap-1 p-1.5 bg-[#D4C3AE] rounded-xl border border-[#CFC0AE] overflow-x-auto scrollbar-none max-w-full">
              {[
                { id: 'best-sellers', label: 'Best Sellers' },
                { id: 'new-arrivals', label: 'New Arrivals' },
                { id: 'high-heels', label: 'High Heels' },
                { id: 'ballet-flats', label: 'Ballet Flats' },
                { id: 'offers', label: 'Seasonal Offers' },
              ].map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id as HomeTab)}
                    className={`min-h-[40px] px-3.5 sm:px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-[0.1em] sm:tracking-[0.12em] whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                      active
                        ? 'bg-[#25211E] text-[#FAF6F0]'
                        : 'text-[#4A423C] hover:text-[#25211E]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3-Column Product Plinth Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {displayedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <button
              type="button"
              onClick={() => navigate('high-heels')}
              className="px-6 py-3 rounded-lg bg-[#F2E9DD] border border-[#25211E]/25 hover:border-[#25211E] text-xs font-semibold uppercase tracking-[0.14em] text-[#25211E] transition-colors cursor-pointer"
            >
              View All High Heels
            </button>
            <button
              type="button"
              onClick={() => navigate('ballet-flats')}
              className="px-6 py-3 rounded-lg bg-[#F2E9DD] border border-[#25211E]/25 hover:border-[#25211E] text-xs font-semibold uppercase tracking-[0.14em] text-[#25211E] transition-colors cursor-pointer"
            >
              View All Ballet Flats
            </button>
          </div>
        </div>
      </section>

      {/* 3. Craftsmanship Story & Seasonal Privilege Offer */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 lg:gap-12 items-stretch bg-[#E0D2C0] rounded-2xl border border-[#CFC0AE] overflow-hidden">
          <div className="lg:col-span-6 relative aspect-[4/3] lg:aspect-auto lg:min-h-[380px]">
            <img
              src={IMAGES.atelier}
              alt="Parisian cordwainer workbench with hand-lasted satin form and leather swatches"
              referrerPolicy="no-referrer"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="lg:col-span-6 p-6 sm:p-10 lg:p-14 flex flex-col justify-center space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#634810]">
              Rue Cambon Craftsmanship · Seasonal Invitation
            </p>
            <h2 className="font-serif text-2xl sm:text-4xl text-[#25211E] leading-tight">
              Thirty-Eight Hand Steps Per Pair
            </h2>
            <p className="text-sm sm:text-base text-[#4E4639] leading-relaxed">
              Every pair is lasted in small batches across our Parisian and Milanese workshops—combining Como silk satins, vegetable-tanned kidskin linings, and anatomical arch cushioning concealed within featherlight silhouettes.
            </p>

            {/* Quiet Seasonal Offer Box */}
            <div className="p-5 rounded-xl bg-[#F2E9DD] border border-[#CFC0AE] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#634810] inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Private Atelier Privilege</span>
                </span>
                <span className="text-xs font-semibold text-[#25211E] tabular-nums">
                  15% Off Order
                </span>
              </div>
              <p className="text-xs text-[#4A423C]">
                Present privilege code{' '}
                <strong className="text-[#25211E] tracking-wider">ATELIER15</strong> in your Salon Bag for 15% off seasonal editions plus complimentary white-glove shipping over $350.
              </p>
            </div>

            <div className="pt-1 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('about')}
                className="px-6 py-3 rounded-lg bg-[#25211E] hover:bg-[#3A332E] text-[#FAF6F0] text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer"
              >
                Explore Our Atelier
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('offers')}
                className="px-6 py-3 rounded-lg border border-[#25211E]/25 hover:border-[#25211E] text-[#25211E] text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer"
              >
                Shop Seasonal Offers
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Patron Reviews & Private Newsletter */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 lg:px-16 space-y-12 sm:space-y-14">
        {/* Testimonials */}
        <div className="space-y-6 sm:space-y-8">
          <div className="max-w-xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#634810]">
              Clientele Notes
            </p>
            <h2 className="font-serif text-2xl sm:text-4xl text-[#25211E]">
              Worn Across Paris, Milan & London
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            {GLOBAL_TESTIMONIALS.map((t) => (
              <article
                key={t.id}
                className="p-6 sm:p-7 rounded-xl bg-[#F2E9DD] border border-[#CFC0AE] flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className="w-3.5 h-3.5 fill-[#C6A15B] text-[#C6A15B]"
                      />
                    ))}
                  </div>
                  <p className="text-sm text-[#4E4639] leading-relaxed">“{t.quote}”</p>
                </div>

                <div className="pt-4 border-t border-[#CFC0AE]">
                  <p className="font-serif text-base font-medium text-[#25211E]">{t.name}</p>
                  <p className="text-xs text-[#4A423C] mt-0.5">{t.role}</p>
                  <p className="text-[11px] text-[#634810] font-medium mt-1">
                    {t.productName}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Newsletter Subscription */}
        <div className="bg-[#F2E9DD] border border-[#CFC0AE] rounded-2xl p-6 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6 sm:gap-8">
          <div className="max-w-lg space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#634810]">
              La Lettre du Salon
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#25211E]">
              Receive Private Atelier Previews
            </h2>
            <p className="text-sm text-[#4A423C]">
              Early invitations to limited silk satin runs, Rue Cambon trunk shows, and seasonal privileges.
            </p>
          </div>

          {subscribed ? (
            <div className="inline-flex items-center gap-2.5 px-5 py-3.5 rounded-xl bg-[#E0D2C0] border border-[#C6A15B] text-sm text-[#25211E] font-medium">
              <Check className="w-4 h-4 text-[#634810] shrink-0" />
              <span>You are registered for private atelier invitations.</span>
            </div>
          ) : (
            <div className="w-full lg:w-auto lg:min-w-[420px] space-y-1.5">
              <form
                onSubmit={handleNewsletterSubmit}
                noValidate
                className="flex flex-col sm:flex-row gap-3 w-full"
              >
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => {
                    setNewsletterEmail(e.target.value);
                    if (newsletterError) setNewsletterError(null);
                  }}
                  placeholder="Enter your email address"
                  aria-label="Email address for newsletter"
                  className="flex-1 min-h-[48px] px-4 rounded-lg bg-[#EAE0D3] border border-[#CFC0AE] focus:border-[#C6A15B] focus:outline-none text-base sm:text-sm text-[#25211E] placeholder:text-[#4A423C]/60"
                />
                <button
                  type="submit"
                  className="min-h-[48px] px-6 rounded-lg bg-[#C6A15B] hover:bg-[#B38E46] text-[#25211E] text-xs font-semibold uppercase tracking-[0.14em] whitespace-nowrap cursor-pointer transition-colors"
                >
                  Subscribe
                </button>
              </form>
              {newsletterError && (
                <p className="text-xs text-[#93000A]">{newsletterError}</p>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
