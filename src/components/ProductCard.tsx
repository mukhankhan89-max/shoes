import React, { useState } from 'react';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { useBoutique } from '../context/BoutiqueContext';
import { Product } from '../types/footwear';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { navigate, addToCart, toggleWishlist, isWishlisted } = useBoutique();

  const availableSizes = product.sizes.filter((s) => s.available);
  const hasAvailableSize = availableSizes.length > 0;
  const defaultSize = availableSizes[0]?.size ?? product.sizes[0]?.size ?? 38;

  const [selectedColor, setSelectedColor] = useState(product.colors[0].name);
  const [selectedSize, setSelectedSize] = useState<number>(defaultSize);
  const [imageError, setImageError] = useState(false);

  const wishlisted = isWishlisted(product.id);
  const categoryLabel =
    product.category === 'high-heels' ? 'High Heels' : 'Ballet Flats';

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!hasAvailableSize) return;
    addToCart(product, selectedSize, selectedColor, true);
  };

  return (
    <article className="group flex flex-col bg-[#F2E9DD] rounded-xl border border-[#CFC0AE] overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-12px_rgba(37,33,30,0.08),0_6px_14px_-4px_rgba(198,161,91,0.08)]">
      {/* Product Media Plinth (4:3) */}
      <div
        onClick={() => navigate('product', product.id)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            navigate('product', product.id);
          }
        }}
        aria-label={`View details for ${product.name}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#E0D2C0] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C6A15B]"
      >
        {!imageError ? (
          <img
            src={product.image}
            alt={`${product.name} — ${product.subtitle}`}
            referrerPolicy="no-referrer"
            loading="lazy"
            decoding="async"
            onError={() => setImageError(true)}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#F3E9DC] via-[#FAF6F0] to-[#EED7D1]">
            <span className="font-serif text-lg text-[#25211E]">{product.name}</span>
            <span className="text-xs text-[#4A423C] mt-1">{product.subtitle}</span>
          </div>
        )}

        {/* Top-Right Wishlist Toggle */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id, selectedColor);
          }}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute top-2.5 right-2.5 min-w-[42px] min-h-[42px] rounded-full flex items-center justify-center transition-all duration-150 cursor-pointer backdrop-blur-sm focus-visible:outline-2 focus-visible:outline-[#C6A15B] ${
            wishlisted
              ? 'bg-[#25211E] text-[#FAF6F0]'
              : 'bg-[#F2E9DD]/90 text-[#25211E] hover:bg-[#F2E9DD]'
          }`}
        >
          <Heart className={`w-4 h-4 ${wishlisted ? 'fill-[#EED7D1] text-[#EED7D1]' : ''}`} />
        </button>

        {/* Quiet Single Editorial Tag */}
        {product.badgeText && (
          <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded bg-[#F2E9DD]/90 backdrop-blur-sm text-[10px] font-semibold uppercase tracking-[0.16em] text-[#634810] border border-[#CFC0AE]">
            {product.badgeText}
          </span>
        )}
      </div>

      {/* Product Details */}
      <div className="flex flex-col flex-1 p-4 sm:p-5 gap-3.5">
        {/* Clean Unboxed Metadata */}
        <div className="flex items-center justify-between gap-2 text-xs text-[#4A423C]">
          <div className="flex items-center gap-1.5 truncate min-w-0">
            <span className="uppercase tracking-[0.1em] font-medium truncate">{categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{product.subcategory}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums shrink-0">{product.heelHeightMm}mm</span>
          </div>
          <div className="flex items-center gap-1 shrink-0 tabular-nums text-[#25211E]">
            <Star className="w-3.5 h-3.5 fill-[#C6A15B] text-[#C6A15B]" />
            <span className="font-medium">{product.rating.toFixed(1)}</span>
            <span className="text-[#4A423C]">({product.reviewCount})</span>
          </div>
        </div>

        {/* Title & Price */}
        <div className="flex items-start justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate('product', product.id)}
            className="text-left font-serif text-lg font-medium leading-snug text-[#25211E] hover:text-[#634810] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C6A15B] rounded"
          >
            {product.name}
          </button>
          <div className="text-right shrink-0 tabular-nums">
            <span className="text-base font-semibold text-[#25211E]">
              ${product.price.toLocaleString()}
            </span>
            {product.originalPrice && (
              <span className="block text-xs text-[#4A423C] line-through">
                ${product.originalPrice.toLocaleString()}
              </span>
            )}
          </div>
        </div>

        <p className="text-xs text-[#4A423C] line-clamp-2 leading-relaxed">
          {product.subtitle}
        </p>

        {/* Material / Color Swatches */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-2.5">
            {product.colors.map((color) => {
              const active = selectedColor === color.name;
              return (
                <button
                  key={color.name}
                  type="button"
                  onClick={() => setSelectedColor(color.name)}
                  title={`${color.name} — ${color.material}`}
                  aria-label={`Select color ${color.name}`}
                  className={`w-7 h-7 rounded-full transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C6A15B] ${
                    active
                      ? 'ring-2 ring-[#C6A15B] ring-offset-2 ring-offset-[#F2E9DD] scale-105'
                      : 'border border-[#D1C5B4] hover:scale-105'
                  }`}
                  style={{ backgroundColor: color.hex }}
                />
              );
            })}
          </div>
          <span className="text-[11px] text-[#4A423C] truncate">{selectedColor}</span>
        </div>

        {/* Quick EU Size Selection */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-[11px] text-[#4A423C]">
            <span className="uppercase tracking-[0.12em] font-medium">EU Size</span>
            <span className="tabular-nums font-medium text-[#25211E]">EU {selectedSize}</span>
          </div>
          <div className="grid grid-cols-4 2xl:grid-cols-8 gap-1.5">
            {product.sizes.map(({ size, available }) => {
              const isSelected = selectedSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  disabled={!available}
                  onClick={() => setSelectedSize(size)}
                  aria-label={`Size EU ${size}${available ? '' : ' unavailable'}`}
                  className={`h-9 rounded-md text-xs font-medium tabular-nums transition-colors ${
                    !available
                      ? 'size-unavailable bg-[#E0D2C0]/60 text-[#4A423C]/50 border border-[#CFC0AE] cursor-not-allowed'
                      : isSelected
                      ? 'bg-[#25211E] text-[#FAF6F0] border border-[#25211E] cursor-pointer'
                      : 'bg-[#EAE0D3] text-[#4A423C] border border-[#CFC0AE] hover:border-[#C6A15B] hover:text-[#25211E] cursor-pointer'
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>

        {/* Primary Add to Bag Action */}
        <div className="mt-auto pt-2 flex items-center gap-2">
          <button
            type="button"
            disabled={!hasAvailableSize}
            onClick={handleQuickAdd}
            className="flex-1 min-h-[44px] px-4 py-2.5 rounded-lg bg-[#C6A15B] hover:bg-[#B38E46] disabled:opacity-50 text-[#25211E] text-xs font-semibold uppercase tracking-[0.12em] inline-flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer whitespace-nowrap shadow-[0_4px_14px_rgba(198,161,91,0.2)] focus-visible:outline-2 focus-visible:outline-[#25211E]"
          >
            <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
            <span>{hasAvailableSize ? 'Add to Bag' : 'Sold Out'}</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('product', product.id)}
            className="min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#25211E]/25 hover:border-[#25211E] hover:bg-[#E0D2C0]/60 text-[#25211E] text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C6A15B]"
          >
            Details
          </button>
        </div>
      </div>
    </article>
  );
};
