import React, { useEffect, useState } from 'react';
import { Heart, ShoppingBag, Trash2, X } from 'lucide-react';
import { useBoutique } from '../context/BoutiqueContext';
import { PRODUCTS } from '../data/products';

export const WishlistDrawer: React.FC = () => {
  const {
    wishlist,
    isWishlistOpen,
    setIsWishlistOpen,
    toggleWishlist,
    addToCart,
    navigate,
  } = useBoutique();

  const [sizeOverrides, setSizeOverrides] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!isWishlistOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsWishlistOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isWishlistOpen, setIsWishlistOpen]);

  if (!isWishlistOpen) return null;

  const savedProducts = wishlist
    .map((entry) => {
      const product = PRODUCTS.find((p) => p.id === entry.productId);
      return product ? { entry, product } : null;
    })
    .filter(Boolean) as {
    entry: { productId: string; preferredColor: string };
    product: (typeof PRODUCTS)[number];
  }[];

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Saved Wishlist">
      <div
        onClick={() => setIsWishlistOpen(false)}
        className="fixed inset-0 bg-[#25211E]/40 backdrop-blur-[2px]"
      />

      <aside className="relative z-10 w-full max-w-md bg-[#F2E9DD] h-full flex flex-col border-l border-[#CFC0AE] shadow-[0_24px_48px_-12px_rgba(37,33,30,0.18)]">
        <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-[#CFC0AE] flex items-center justify-between bg-[#EADFD2]">
          <div className="flex items-center gap-2.5">
            <Heart className="w-5 h-5 text-[#634810]" />
            <h2 className="font-serif text-lg sm:text-xl font-medium text-[#25211E]">Saved Silhouettes</h2>
          </div>
          <button
            type="button"
            onClick={() => setIsWishlistOpen(false)}
            aria-label="Close wishlist"
            className="min-w-[44px] min-h-[44px] rounded-lg inline-flex items-center justify-center text-[#4A423C] hover:text-[#25211E] hover:bg-[#E0D2C0] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-4 sm:px-6 pt-4 sm:pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-5">
          {savedProducts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
              <div className="w-14 h-14 rounded-full bg-[#EED7D1]/60 flex items-center justify-center mb-4">
                <Heart className="w-6 h-6 text-[#634810]" />
              </div>
              <h3 className="font-serif text-xl text-[#25211E] mb-2">No saved silhouettes yet</h3>
              <p className="text-sm text-[#4A423C] max-w-xs mb-6">
                Tap the heart icon on any high heel or ballet flat to curate your personal edit.
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsWishlistOpen(false);
                  navigate('high-heels');
                }}
                className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#C6A15B] hover:bg-[#B38E46] text-[#25211E] text-xs font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            savedProducts.map(({ entry, product }) => {
              const availableSizes = product.sizes.filter((s) => s.available);
              const hasStock = availableSizes.length > 0;
              const activeSize =
                sizeOverrides[product.id] ?? availableSizes[0]?.size ?? 38;

              return (
                <div
                  key={product.id}
                  className="p-3.5 sm:p-4 rounded-xl bg-[#EADFD2] border border-[#CFC0AE] space-y-3"
                >
                  <div className="flex gap-3 sm:gap-3.5">
                    <button
                      type="button"
                      onClick={() => {
                        setIsWishlistOpen(false);
                        navigate('product', product.id);
                      }}
                      className="w-20 h-20 sm:w-24 sm:h-20 rounded-lg overflow-hidden bg-[#E0D2C0] shrink-0 cursor-pointer"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setIsWishlistOpen(false);
                            navigate('product', product.id);
                          }}
                          className="font-serif text-base font-medium text-[#25211E] hover:text-[#634810] text-left truncate cursor-pointer"
                        >
                          {product.name}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(product.id)}
                          aria-label={`Remove ${product.name} from wishlist`}
                          className="min-w-[36px] min-h-[36px] -mr-1.5 -mt-1 inline-flex items-center justify-center rounded-lg text-[#4A423C] hover:text-[#BA1A1A] hover:bg-[#E0D2C0]/50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-[#4A423C] mt-0.5 truncate">
                        {product.subcategory} · {entry.preferredColor}
                      </p>
                      <p className="text-sm font-semibold text-[#25211E] tabular-nums mt-1.5">
                        ${product.price.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <select
                      value={hasStock ? activeSize : ''}
                      disabled={!hasStock}
                      onChange={(e) =>
                        setSizeOverrides((prev) => ({
                          ...prev,
                          [product.id]: Number(e.target.value),
                        }))
                      }
                      aria-label={`Select EU size for ${product.name}`}
                      className="min-h-[44px] h-11 sm:h-10 px-3 rounded-lg bg-[#F2E9DD] border border-[#CFC0AE] text-base sm:text-xs font-medium text-[#25211E] tabular-nums focus:border-[#C6A15B] focus:outline-none disabled:opacity-60"
                    >
                      {hasStock ? (
                        availableSizes.map((s) => (
                          <option key={s.size} value={s.size}>
                            EU {s.size}
                          </option>
                        ))
                      ) : (
                        <option value="">Sold out</option>
                      )}
                    </select>

                    <button
                      type="button"
                      disabled={!hasStock}
                      onClick={() => {
                        if (!hasStock) return;
                        addToCart(product, activeSize, entry.preferredColor, true);
                        setIsWishlistOpen(false);
                      }}
                      className="flex-1 min-h-[44px] h-11 sm:h-10 px-4 rounded-lg bg-[#C6A15B] hover:bg-[#B38E46] disabled:opacity-50 disabled:cursor-not-allowed text-[#25211E] text-xs font-semibold uppercase tracking-[0.12em] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>{hasStock ? 'Move to Bag' : 'Sold Out'}</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
};
