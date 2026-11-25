import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useBoutique } from '../context/BoutiqueContext';
import { PRODUCTS } from '../data/products';

export const SearchModal: React.FC = () => {
  const { isSearchOpen, setIsSearchOpen, navigate } = useBoutique();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!isSearchOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSearchOpen, setIsSearchOpen]);

  const quickTags = ['Stiletto', 'Ballet Flat', 'Champagne', 'Suede', 'Bow', 'Blush Rose', 'Pointed'];

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRODUCTS.slice(0, 6);
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.subcategory.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.colors.some((c) => c.name.toLowerCase().includes(q) || c.material.toLowerCase().includes(q))
    );
  }, [query]);

  if (!isSearchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-3 sm:pt-20 px-3 sm:px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Search Maison Catalog"
    >
      <div
        onClick={() => setIsSearchOpen(false)}
        className="fixed inset-0 bg-[#25211E]/45 backdrop-blur-xs"
      />

      <div className="relative z-10 w-full max-w-2xl max-h-[calc(100dvh-1.5rem)] sm:max-h-[82vh] flex flex-col bg-[#F2E9DD] rounded-2xl border border-[#CFC0AE] shadow-[0_24px_48px_-12px_rgba(37,33,30,0.2)] overflow-hidden">
        {/* Input Row */}
        <div className="flex items-center gap-2.5 sm:gap-3 px-3.5 sm:px-5 py-3 sm:py-4 bg-[#EADFD2] border-b border-[#CFC0AE] shrink-0">
          <Search className="w-5 h-5 text-[#634810] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search footwear catalog"
            placeholder="Search stilettos, ballet flats, satin, blush suede..."
            className="flex-1 min-w-0 bg-transparent text-base text-[#25211E] placeholder:text-[#4A423C]/60 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="min-h-[36px] text-xs font-medium text-[#4A423C] hover:text-[#25211E] px-2.5 py-1 rounded-md cursor-pointer shrink-0"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsSearchOpen(false)}
            aria-label="Close search"
            className="min-w-[44px] min-h-[44px] rounded-lg inline-flex items-center justify-center text-[#4A423C] hover:text-[#25211E] hover:bg-[#E0D2C0] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Filter Terms */}
        <div className="px-3.5 sm:px-5 py-2.5 sm:py-3 bg-[#F2E9DD] border-b border-[#CFC0AE] flex items-center gap-2 overflow-x-auto scrollbar-none shrink-0">
          <span className="text-[11px] uppercase tracking-[0.12em] text-[#4A423C] shrink-0">
            Suggested:
          </span>
          {quickTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setQuery(tag)}
              className="min-h-[34px] px-3 py-1 rounded-full bg-[#EADFD2] border border-[#CFC0AE] hover:border-[#C6A15B] text-xs text-[#25211E] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-3.5 sm:p-5 space-y-2.5 sm:space-y-3">
          {results.length === 0 ? (
            <div className="py-10 text-center">
              <p className="font-serif text-lg text-[#25211E]">No silhouettes matched “{query}”</p>
              <p className="text-xs text-[#4A423C] mt-1">
                Try searching for “Stiletto”, “Ballet”, “Ivory”, or “Champagne”.
              </p>
            </div>
          ) : (
            results.map((product) => (
              <button
                key={product.id}
                type="button"
                onClick={() => navigate('product', product.id)}
                className="w-full flex items-center gap-3 sm:gap-4 p-2.5 sm:p-3 rounded-xl bg-[#EADFD2] border border-[#CFC0AE] hover:border-[#C6A15B] transition-colors text-left cursor-pointer group"
              >
                <div className="w-16 h-14 sm:w-20 sm:h-16 rounded-lg overflow-hidden bg-[#E0D2C0] shrink-0">
                  <img
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] uppercase tracking-[0.12em] text-[#634810] truncate">
                    {product.category === 'high-heels' ? 'High Heels' : 'Ballet Flats'} ·{' '}
                    {product.subcategory}
                  </p>
                  <p className="font-serif text-sm sm:text-base font-medium text-[#25211E] truncate">
                    {product.name}
                  </p>
                  <p className="text-xs text-[#4A423C] truncate">{product.subtitle}</p>
                </div>
                <div className="text-right shrink-0 flex items-center gap-2 sm:gap-3">
                  <span className="text-sm font-semibold text-[#25211E] tabular-nums">
                    ${product.price.toLocaleString()}
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#4A423C] group-hover:text-[#25211E] transition-colors hidden sm:block" />
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
