import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { ShoeCategory } from '../types/footwear';
import { ProductCard } from './ProductCard';

interface CollectionCatalogProps {
  category: ShoeCategory;
}

const ALL_SIZES = [35, 36, 37, 38, 39, 40, 41, 42];
const ALL_COLORS = [
  { name: 'Champagne', hex: '#D8C09B' },
  { name: 'Ivory', hex: '#F3EFE6' },
  { name: 'Blush Rose', hex: '#DFB6AD' },
  { name: 'Espresso', hex: '#3B2F2A' },
  { name: 'Noir', hex: '#1B1817' },
  { name: 'Gold', hex: '#C6A15B' },
];

export const CollectionCatalog: React.FC<CollectionCatalogProps> = ({ category }) => {
  const isHeels = category === 'high-heels';

  const subcategories = isHeels
    ? ['All', 'Stilettos', 'Pumps', 'Block Heels', 'Party Heels']
    : ['All', 'Classic Ballet', 'Bow Flats', 'Pointed-Toe', 'Everyday Flats'];

  const [selectedSub, setSelectedSub] = useState<string>('All');
  const [selectedSize, setSelectedSize] = useState<number | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [priceBucket, setPriceBucket] = useState<'all' | 'under-550' | '550-700' | 'over-700'>('all');
  const [maxHeelHeight, setMaxHeelHeight] = useState<number>(isHeels ? 105 : 20);
  const [sortBy, setSortBy] = useState<'featured' | 'bestsellers' | 'newest' | 'price-asc' | 'price-desc'>('featured');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  // Reset filters & sort when switching between High Heels and Ballet Flats
  React.useEffect(() => {
    setSelectedSub('All');
    setSelectedSize(null);
    setSelectedColor(null);
    setPriceBucket('all');
    setMaxHeelHeight(isHeels ? 105 : 20);
    setSortBy('featured');
    setSearchQuery('');
    setShowFiltersMobile(false);
  }, [category, isHeels]);

  const filteredProducts = useMemo(() => {
    let list = PRODUCTS.filter((p) => p.category === category);

    if (selectedSub !== 'All') {
      list = list.filter((p) => p.subcategory === selectedSub);
    }

    if (selectedSize !== null) {
      list = list.filter((p) =>
        p.sizes.some((s) => s.size === selectedSize && s.available)
      );
    }

    if (selectedColor) {
      list = list.filter((p) => p.colors.some((c) => c.name === selectedColor));
    }

    if (priceBucket === 'under-550') {
      list = list.filter((p) => p.price < 550);
    } else if (priceBucket === '550-700') {
      list = list.filter((p) => p.price >= 550 && p.price <= 700);
    } else if (priceBucket === 'over-700') {
      list = list.filter((p) => p.price > 700);
    }

    list = list.filter((p) => p.heelHeightMm <= maxHeelHeight);

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    const sorted = [...list];
    if (sortBy === 'bestsellers') {
      sorted.sort((a, b) => Number(Boolean(b.isBestSeller)) - Number(Boolean(a.isBestSeller)));
    } else if (sortBy === 'newest') {
      sorted.sort((a, b) => Number(Boolean(b.isNewArrival)) - Number(Boolean(a.isNewArrival)));
    } else if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    }

    return sorted;
  }, [category, selectedSub, selectedSize, selectedColor, priceBucket, maxHeelHeight, searchQuery, sortBy]);

  const activeFilterCount =
    (selectedSub !== 'All' ? 1 : 0) +
    (selectedSize !== null ? 1 : 0) +
    (selectedColor !== null ? 1 : 0) +
    (priceBucket !== 'all' ? 1 : 0) +
    (maxHeelHeight < (isHeels ? 105 : 20) ? 1 : 0) +
    (searchQuery.trim().length > 0 ? 1 : 0);

  const hasActiveFilters = activeFilterCount > 0;

  const clearAllFilters = () => {
    setSelectedSub('All');
    setSelectedSize(null);
    setSelectedColor(null);
    setPriceBucket('all');
    setMaxHeelHeight(isHeels ? 105 : 20);
    setSearchQuery('');
  };

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 lg:px-16 py-8 sm:py-10 md:py-16">
      {/* Collection Editorial Header */}
      <div className="border-b border-[#CFC0AE] pb-6 sm:pb-8 mb-6 sm:mb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6">
        <div className="max-w-2xl space-y-2.5 sm:space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#634810]">
            {isHeels ? 'Evening & Atelier Architecture' : 'Rue Cambon Heritage Craft'}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-[#25211E] tracking-tight">
            {isHeels ? 'Elegant High Heels' : 'Artisanal Ballet Flats'}
          </h1>
          <p className="text-sm sm:text-base text-[#4A423C] leading-relaxed">
            {isHeels
              ? 'Sculpted stilettos, full-grain nappa court pumps, architectural block heels, and crystal-clasped party heels—balanced on archival Parisian lasts.'
              : 'Hand-turned lambskin classics, sculpted silk ribbon bow flats, sleek pointed-toe d’Orsay silhouettes, and cushioned everyday quilted suede.'}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#4A423C] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${isHeels ? 'heels' : 'flats'}...`}
              aria-label={`Search ${isHeels ? 'high heels' : 'ballet flats'}`}
              className="w-full min-h-[44px] pl-9 pr-9 rounded-lg bg-[#E5D7C6] border border-[#CFC0AE] focus:border-[#C6A15B] focus:outline-none text-base sm:text-sm text-[#25211E] placeholder:text-[#4A423C]/60"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full inline-flex items-center justify-center text-[#4A423C] hover:text-[#25211E] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            aria-label="Sort footwear"
            className="w-full sm:w-auto min-h-[44px] px-3.5 rounded-lg bg-[#E5D7C6] border border-[#CFC0AE] focus:border-[#C6A15B] focus:outline-none text-base sm:text-xs font-medium text-[#25211E]"
          >
            <option value="featured">Sort: Featured</option>
            <option value="bestsellers">Sort: Best Sellers</option>
            <option value="newest">Sort: New Arrivals</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Subcategory Segmented Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 mb-6 sm:mb-8">
        <div className="flex items-center gap-1.5 p-1.5 bg-[#DAC9B5]/70 rounded-xl border border-[#CFC0AE] overflow-x-auto scrollbar-none max-w-full">
          {subcategories.map((sub) => {
            const active = selectedSub === sub;
            return (
              <button
                key={sub}
                type="button"
                onClick={() => setSelectedSub(sub)}
                className={`min-h-[40px] px-3.5 sm:px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-[0.1em] sm:tracking-[0.12em] whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#25211E] text-[#FAF6F0] shadow-xs'
                    : 'text-[#4A423C] hover:text-[#25211E]'
                }`}
              >
                {sub}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShowFiltersMobile((prev) => !prev)}
          aria-expanded={showFiltersMobile}
          className="lg:hidden min-h-[44px] px-4 py-2 rounded-lg border border-[#CFC0AE] bg-[#E5D7C6] text-xs font-semibold uppercase tracking-[0.12em] text-[#25211E] inline-flex items-center gap-2 cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4 text-[#634810]" />
          <span>{showFiltersMobile ? 'Hide Filters' : 'Filters'}</span>
          {activeFilterCount > 0 && (
            <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#25211E] text-[#FAF6F0] text-[10px] font-bold inline-flex items-center justify-center tabular-nums">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Main Filter Sidebar + Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Filter Sidebar */}
        <aside
          className={`lg:col-span-3 space-y-6 bg-[#E5D7C6] p-6 rounded-xl border border-[#CFC0AE] ${
            showFiltersMobile ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="flex items-center justify-between border-b border-[#CFC0AE] pb-3">
            <h2 className="font-serif text-lg font-medium text-[#25211E]">Refine Edit</h2>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-xs font-medium text-[#634810] hover:text-[#25211E] inline-flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>

          {/* EU Size Filter */}
          <div className="space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4E4639]">
              EU Size
            </p>
            <div className="grid grid-cols-4 gap-1.5">
              {ALL_SIZES.map((size) => {
                const active = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(active ? null : size)}
                    className={`min-h-[40px] rounded-lg text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#25211E] text-[#FAF6F0] border border-[#25211E]'
                        : 'bg-[#F2E9DD] text-[#4A423C] border border-[#CFC0AE] hover:border-[#C6A15B] hover:text-[#25211E]'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Color Filter */}
          <div className="space-y-2.5 pt-2 border-t border-[#CFC0AE]">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4E4639]">
              Material Tone
            </p>
            <div className="space-y-1.5">
              {ALL_COLORS.map((color) => {
                const active = selectedColor === color.name;
                return (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => setSelectedColor(active ? null : color.name)}
                    className={`w-full min-h-[42px] px-3 py-2 rounded-lg flex items-center justify-between text-xs transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#DAC9B5] text-[#25211E] font-semibold border border-[#C6A15B]'
                        : 'bg-[#F2E9DD] text-[#4A423C] border border-[#CFC0AE] hover:border-[#C6A15B]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className="w-4 h-4 rounded-full border border-[#D1C5B4]"
                        style={{ backgroundColor: color.hex }}
                      />
                      <span>{color.name}</span>
                    </span>
                    {active && <span className="text-[10px] text-[#634810]">Selected</span>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Price Range Filter */}
          <div className="space-y-2.5 pt-2 border-t border-[#CFC0AE]">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4E4639]">
              Price Range
            </p>
            <div className="space-y-1.5">
              {[
                { key: 'all', label: 'All Silhouettes' },
                { key: 'under-550', label: 'Under $550' },
                { key: '550-700', label: '$550 – $700' },
                { key: 'over-700', label: 'Above $700' },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setPriceBucket(opt.key as typeof priceBucket)}
                  className={`w-full min-h-[42px] text-left px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                    priceBucket === opt.key
                      ? 'bg-[#25211E] text-[#FAF6F0] font-medium'
                      : 'bg-[#F2E9DD] text-[#4A423C] border border-[#CFC0AE] hover:border-[#C6A15B]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Bespoke Heel Height Slider */}
          <div className="space-y-2.5 pt-2 border-t border-[#CFC0AE]">
            <div className="flex items-center justify-between">
              <label
                htmlFor="heel-height-slider"
                className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4E4639]"
              >
                Max Heel Height
              </label>
              <span className="text-xs font-semibold text-[#634810] tabular-nums">
                {maxHeelHeight}mm
              </span>
            </div>
            <input
              id="heel-height-slider"
              type="range"
              min={isHeels ? 65 : 10}
              max={isHeels ? 105 : 20}
              step={5}
              value={maxHeelHeight}
              onChange={(e) => setMaxHeelHeight(Number(e.target.value))}
              className="w-full h-6 accent-[#C6A15B] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-[#4A423C] tabular-nums">
              <span>{isHeels ? '65mm Block' : '10mm Classic'}</span>
              <span>{isHeels ? '105mm Stiletto' : '20mm Lift'}</span>
            </div>
          </div>

          {/* Mobile Apply / Collapse CTA */}
          <div className="lg:hidden pt-3 border-t border-[#CFC0AE]">
            <button
              type="button"
              onClick={() => setShowFiltersMobile(false)}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#25211E] text-[#FAF6F0] text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer"
            >
              Show {filteredProducts.length}{' '}
              {filteredProducts.length === 1 ? 'Silhouette' : 'Silhouettes'}
            </button>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9 min-w-0">
          <div className="flex items-center justify-between mb-5 text-xs text-[#4A423C]">
            <span>
              Showing{' '}
              <strong className="font-semibold text-[#25211E] tabular-nums">
                {filteredProducts.length}
              </strong>{' '}
              curated {filteredProducts.length === 1 ? 'silhouette' : 'silhouettes'}
            </span>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="bg-[#F2E9DD] border border-[#CFC0AE] rounded-xl p-8 sm:p-12 text-center space-y-3">
              <h3 className="font-serif text-2xl text-[#25211E]">
                No footwear matched your current selection
              </h3>
              <p className="text-sm text-[#4A423C] max-w-md mx-auto">
                Adjust your EU size, tone, or heel height criteria to reveal more silhouettes from our Paris salon.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-[#C6A15B] hover:bg-[#B38E46] text-[#25211E] text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
