import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Heart,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react';
import { useBoutique } from '../context/BoutiqueContext';
import { INITIAL_REVIEWS, PRODUCTS } from '../data/products';
import { ProductCard } from './ProductCard';

export const ProductDetailView: React.FC = () => {
  const {
    selectedProduct,
    navigate,
    addToCart,
    toggleWishlist,
    isWishlisted,
    reviewsByProduct,
    addProductReview,
  } = useBoutique();

  const product = selectedProduct ?? PRODUCTS[0];

  const defaultSize =
    product.sizes.find((s) => s.available)?.size ?? product.sizes[0]?.size ?? 38;

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState(product.colors[0].name);
  const [selectedSize, setSelectedSize] = useState<number>(defaultSize);
  const [provenanceOpen, setProvenanceOpen] = useState(true);

  // Review form state
  const [reviewName, setReviewName] = useState('');
  const [reviewLocation, setReviewLocation] = useState('');
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewRating, setReviewRating] = useState(5);

  React.useEffect(() => {
    setActiveImageIndex(0);
    setSelectedColor(product.colors[0].name);
    setSelectedSize(
      product.sizes.find((s) => s.available)?.size ?? product.sizes[0]?.size ?? 38
    );
  }, [product]);

  const wishlisted = isWishlisted(product.id);
  const activeColorObj =
    product.colors.find((c) => c.name === selectedColor) ?? product.colors[0];

  const productReviews = reviewsByProduct[product.id] ?? [];
  const addedReviewCount = Math.max(
    0,
    productReviews.length - (INITIAL_REVIEWS[product.id]?.length ?? 0)
  );

  const relatedProducts = useMemo(() => {
    return PRODUCTS.filter((p) => p.id !== product.id)
      .sort((a, b) =>
        a.category === product.category ? -1 : b.category === product.category ? 1 : 0
      )
      .slice(0, 3);
  }, [product]);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewName.trim() || !reviewComment.trim()) return;
    addProductReview(product.id, {
      author: reviewName.trim(),
      location: reviewLocation.trim() || 'Paris',
      rating: reviewRating,
      title: reviewTitle.trim() || 'Refined craftsmanship',
      comment: reviewComment.trim(),
      verifiedSize: selectedSize,
    });
    setReviewName('');
    setReviewLocation('');
    setReviewTitle('');
    setReviewComment('');
    setReviewRating(5);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 lg:px-16 py-6 sm:py-8 md:py-14 space-y-12 sm:space-y-16">
      {/* Breadcrumb & Back */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#4A423C]">
        <button
          type="button"
          onClick={() => navigate(product.category)}
          className="min-h-[36px] inline-flex items-center gap-2 text-[#25211E] hover:text-[#634810] font-medium transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>
            Back to {product.category === 'high-heels' ? 'High Heels' : 'Ballet Flats'}
          </span>
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="hover:text-[#25211E] cursor-pointer shrink-0"
          >
            Home
          </button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            onClick={() => navigate(product.category)}
            className="hover:text-[#25211E] cursor-pointer shrink-0"
          >
            {product.category === 'high-heels' ? 'High Heels' : 'Ballet Flats'}
          </button>
          <span aria-hidden="true">/</span>
          <span className="text-[#25211E] font-medium truncate max-w-[160px] sm:max-w-none">
            {product.name}
          </span>
        </div>
      </div>

      {/* Main Contiguous Sticky Gallery + Sticky Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
        {/* Left: Sticky Gallery */}
        <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-3 sm:space-y-4">
          <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#E0D2C0] border border-[#CFC0AE]">
            <img
              src={product.gallery[activeImageIndex] ?? product.image}
              alt={`${product.name} view ${activeImageIndex + 1}`}
              referrerPolicy="no-referrer"
              decoding="async"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
            {product.gallery.map((imgUrl, idx) => (
              <button
                key={`${product.id}-thumb-${idx}`}
                type="button"
                onClick={() => setActiveImageIndex(idx)}
                className={`aspect-[4/3] rounded-xl overflow-hidden border transition-all cursor-pointer ${
                  activeImageIndex === idx
                    ? 'border-[#C6A15B] ring-2 ring-[#C6A15B]/40'
                    : 'border-[#CFC0AE] opacity-80 hover:opacity-100'
                }`}
              >
                <img
                  src={imgUrl}
                  alt={`${product.name} alternate view ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Right: Sticky Purchase Module */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 bg-[#F2E9DD] rounded-2xl border border-[#CFC0AE] p-5 sm:p-8 space-y-5 sm:space-y-6">
          <div className="space-y-2 border-b border-[#CFC0AE] pb-5">
            <div className="flex items-center justify-between gap-2 text-xs text-[#634810] font-semibold uppercase tracking-[0.12em] sm:tracking-[0.14em]">
              <span className="truncate">
                {product.category === 'high-heels' ? 'High Heels' : 'Ballet Flats'} ·{' '}
                {product.subcategory}
              </span>
              <span className="inline-flex items-center gap-1 text-[#25211E] tabular-nums shrink-0">
                <Star className="w-3.5 h-3.5 fill-[#C6A15B] text-[#C6A15B]" />
                {product.rating.toFixed(1)} ({product.reviewCount + addedReviewCount})
              </span>
            </div>

            <h1 className="font-serif text-2xl sm:text-4xl font-normal text-[#25211E] leading-tight">
              {product.name}
            </h1>
            <p className="text-sm text-[#4A423C]">{product.subtitle}</p>

            <div className="pt-2 flex items-baseline gap-3 tabular-nums">
              <span className="text-2xl font-semibold text-[#25211E]">
                ${product.price.toLocaleString()}
              </span>
              {product.originalPrice && (
                <span className="text-sm text-[#4A423C] line-through">
                  ${product.originalPrice.toLocaleString()}
                </span>
              )}
              <span className="text-xs text-[#634810] font-medium">
                {product.heelLabel}
              </span>
            </div>
          </div>

          <p className="text-sm text-[#4E4639] leading-relaxed">{product.description}</p>

          {/* Material & Color Swatches */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="uppercase tracking-[0.14em] font-semibold text-[#4E4639]">
                Color & Material
              </span>
              <span className="text-[#25211E] font-medium">
                {activeColorObj.name} — {activeColorObj.material}
              </span>
            </div>
            <div className="flex items-center gap-3">
              {product.colors.map((c) => {
                const active = selectedColor === c.name;
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColor(c.name)}
                    aria-label={`Select ${c.name}`}
                    className={`w-9 h-9 rounded-full transition-transform cursor-pointer ${
                      active
                        ? 'ring-2 ring-[#C6A15B] ring-offset-2 ring-offset-[#F2E9DD] scale-105'
                        : 'border border-[#D1C5B4] hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                );
              })}
            </div>
          </div>

          {/* EU Size Selector */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="uppercase tracking-[0.14em] font-semibold text-[#4E4639]">
                Select Size (EU)
              </span>
              <span className="text-[#4A423C]">True to French sizing</span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {product.sizes.map(({ size, available }) => {
                const active = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    disabled={!available}
                    onClick={() => setSelectedSize(size)}
                    className={`h-11 rounded-lg text-sm font-medium tabular-nums transition-colors ${
                      !available
                        ? 'size-unavailable bg-[#E0D2C0]/70 text-[#4A423C]/45 border border-[#CFC0AE] cursor-not-allowed'
                        : active
                        ? 'bg-[#25211E] text-[#FAF6F0] border border-[#25211E] cursor-pointer'
                        : 'bg-[#EAE0D3] text-[#25211E] border border-[#CFC0AE] hover:border-[#C6A15B] cursor-pointer'
                    }`}
                  >
                    EU {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => addToCart(product, selectedSize, selectedColor, true)}
              className="flex-1 min-w-[160px] min-h-[48px] px-5 py-3 rounded-lg bg-[#C6A15B] hover:bg-[#B38E46] text-[#25211E] text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 transition-all cursor-pointer shadow-[0_6px_20px_rgba(198,161,91,0.25)]"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Add to Bag</span>
            </button>

            <button
              type="button"
              onClick={() => {
                addToCart(product, selectedSize, selectedColor, false);
                navigate('checkout');
              }}
              className="min-h-[48px] px-5 py-3 rounded-lg bg-[#25211E] hover:bg-[#3A332E] text-[#FAF6F0] text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center justify-center transition-colors cursor-pointer whitespace-nowrap"
            >
              Checkout
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id, selectedColor)}
              aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
              className={`min-w-[48px] min-h-[48px] rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                wishlisted
                  ? 'bg-[#25211E] border-[#25211E] text-[#EED7D1]'
                  : 'bg-[#EAE0D3] border-[#CFC0AE] text-[#25211E] hover:border-[#C6A15B]'
              }`}
            >
              <Heart className={`w-4 h-4 ${wishlisted ? 'fill-[#EED7D1]' : ''}`} />
            </button>
          </div>

          {/* Service Assurances */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#CFC0AE] text-xs text-[#4A423C]">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#634810] shrink-0" />
              <span>Complimentary delivery over $350</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#634810] shrink-0" />
              <span>30-day salon size exchange</span>
            </div>
          </div>

          {/* Artisan Provenance Drawer Accordion */}
          <div className="border-t border-[#CFC0AE] pt-4">
            <button
              type="button"
              onClick={() => setProvenanceOpen((prev) => !prev)}
              className="w-full flex items-center justify-between text-xs font-semibold uppercase tracking-[0.14em] text-[#25211E] cursor-pointer"
            >
              <span>Artisan Provenance & Last Notes</span>
              {provenanceOpen ? (
                <ChevronUp className="w-4 h-4 text-[#634810]" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#634810]" />
              )}
            </button>
            {provenanceOpen && (
              <div className="mt-3 space-y-2 text-xs text-[#4A423C] leading-relaxed">
                <p>{product.craftsmanshipNotes}</p>
                <p className="font-medium text-[#25211E] flex items-center gap-1.5 pt-1">
                  <Check className="w-3.5 h-3.5 text-[#634810]" />
                  <span>{product.origin}</span>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="border-t border-[#CFC0AE] pt-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#634810]">
            Patron Impressions
          </p>
          <h2 className="font-serif text-3xl text-[#25211E]">
            Client Reviews for {product.name}
          </h2>
          <p className="text-sm text-[#4A423C]">
            Verified notes on arch balance, sizing accuracy, and material patina from our private clientele.
          </p>

          {/* Write a Review Form */}
          <form
            onSubmit={handleReviewSubmit}
            className="mt-6 p-5 sm:p-6 rounded-xl bg-[#F2E9DD] border border-[#CFC0AE] space-y-4"
          >
            <h3 className="font-serif text-lg text-[#25211E]">Share Your Impression</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={reviewName}
                onChange={(e) => setReviewName(e.target.value)}
                placeholder="Your Name"
                aria-label="Reviewer name"
                className="min-h-[44px] px-3 rounded-lg bg-[#EAE0D3] border border-[#CFC0AE] focus:border-[#C6A15B] focus:outline-none text-base sm:text-sm text-[#25211E]"
              />
              <input
                type="text"
                value={reviewLocation}
                onChange={(e) => setReviewLocation(e.target.value)}
                placeholder="City (e.g. Paris)"
                aria-label="Reviewer city"
                className="min-h-[44px] px-3 rounded-lg bg-[#EAE0D3] border border-[#CFC0AE] focus:border-[#C6A15B] focus:outline-none text-base sm:text-sm text-[#25211E]"
              />
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-[#4A423C]">Rating:</span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    aria-label={`Rate ${star} stars`}
                    className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center cursor-pointer"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        star <= reviewRating
                          ? 'fill-[#C6A15B] text-[#C6A15B]'
                          : 'text-[#D1C5B4]'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <input
              type="text"
              value={reviewTitle}
              onChange={(e) => setReviewTitle(e.target.value)}
              placeholder="Headline"
              aria-label="Review headline"
              className="w-full min-h-[44px] px-3 rounded-lg bg-[#EAE0D3] border border-[#CFC0AE] focus:border-[#C6A15B] focus:outline-none text-base sm:text-sm text-[#25211E]"
            />
            <textarea
              required
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Describe fit, comfort, and finish..."
              aria-label="Review comment"
              className="w-full p-3 rounded-lg bg-[#EAE0D3] border border-[#CFC0AE] focus:border-[#C6A15B] focus:outline-none text-base sm:text-sm text-[#25211E]"
            />
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#25211E] hover:bg-[#3A332E] text-[#FAF6F0] text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer transition-colors"
            >
              Publish Review
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          {productReviews.length === 0 ? (
            <div className="p-8 rounded-xl bg-[#F2E9DD] border border-[#CFC0AE] text-sm text-[#4A423C]">
              Be the first patron to record an impression for {product.name}.
            </div>
          ) : (
            productReviews.map((rev) => (
              <article
                key={rev.id}
                className="p-6 rounded-xl bg-[#FAF6F0] border border-[#E7DCCF] space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="w-3.5 h-3.5 fill-[#C6A15B] text-[#C6A15B]"
                      />
                    ))}
                  </div>
                  <span className="text-xs text-[#5C544E]">{rev.date}</span>
                </div>
                <h3 className="font-serif text-lg text-[#25211E]">{rev.title}</h3>
                <p className="text-sm text-[#4E4639] leading-relaxed">{rev.comment}</p>
                <p className="text-xs text-[#5C544E] pt-1">
                  <span className="font-semibold text-[#25211E]">{rev.author}</span> ·{' '}
                  {rev.location} · Verified EU {rev.verifiedSize}
                </p>
              </article>
            ))
          )}
        </div>
      </section>

      {/* Related Pairings */}
      <section className="border-t border-[#E7DCCF] pt-12 space-y-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#775A1A]">
              Complete Your Wardrobe
            </p>
            <h2 className="font-serif text-3xl text-[#25211E] mt-1">
              Companion Silhouettes
            </h2>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {relatedProducts.map((rel) => (
            <ProductCard key={rel.id} product={rel} />
          ))}
        </div>
      </section>
    </div>
  );
};
