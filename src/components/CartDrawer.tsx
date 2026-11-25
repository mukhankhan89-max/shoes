import React, { useEffect, useState } from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { useBoutique } from '../context/BoutiqueContext';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
    subtotal,
    discountAmount,
    shippingThreshold,
    promoCode,
    applyPromoCode,
    clearPromoCode,
    navigate,
  } = useBoutique();

  const [promoInput, setPromoInput] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!isCartOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsCartOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isCartOpen, setIsCartOpen]);

  if (!isCartOpen) return null;

  const remainingForFreeShipping = Math.max(0, shippingThreshold - subtotal);
  const progressPct = Math.min(100, Math.round((subtotal / shippingThreshold) * 100));
  const finalSubtotal = Math.max(0, subtotal - discountAmount);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    const res = applyPromoCode(promoInput);
    setPromoFeedback(res.message);
    if (res.valid) {
      setPromoInput('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping Bag">
      {/* Backdrop */}
      <div
        onClick={() => setIsCartOpen(false)}
        className="fixed inset-0 bg-[#25211E]/40 backdrop-blur-[2px] transition-opacity"
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 w-full max-w-md bg-[#F2E9DD] h-full flex flex-col border-l border-[#CFC0AE] shadow-[0_24px_48px_-12px_rgba(37,33,30,0.18)]">
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-[#CFC0AE] flex items-center justify-between bg-[#EADFD2]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#634810]" />
            <h2 className="font-serif text-lg sm:text-xl font-medium text-[#25211E]">Your Salon Bag</h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close shopping bag"
            className="min-w-[44px] min-h-[44px] rounded-lg inline-flex items-center justify-center text-[#4A423C] hover:text-[#25211E] hover:bg-[#E0D2C0] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Complimentary Delivery Progress */}
        <div className="px-4 sm:px-6 py-3.5 bg-[#E0D2C0]/70 border-b border-[#CFC0AE]">
          <p className="text-xs text-[#4E4639] mb-2">
            {remainingForFreeShipping === 0 ? (
              <span className="font-medium text-[#25211E]">
                Complimentary white-glove courier delivery unlocked.
              </span>
            ) : (
              <>
                Add{' '}
                <span className="font-semibold text-[#25211E] tabular-nums">
                  ${remainingForFreeShipping.toLocaleString()}
                </span>{' '}
                more for complimentary white-glove delivery.
              </>
            )}
          </p>
          <div className="h-1.5 w-full rounded-full bg-[#E7DCCF] overflow-hidden">
            <div
              className="h-full bg-[#C6A15B] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-4 sm:px-6 py-4 sm:py-5 space-y-5">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
              <div className="w-14 h-14 rounded-full bg-[#E0D2C0] flex items-center justify-center mb-4">
                <ShoppingBag className="w-6 h-6 text-[#634810]" />
              </div>
              <h3 className="font-serif text-xl text-[#25211E] mb-2">Your bag is empty</h3>
              <p className="text-sm text-[#4A423C] max-w-xs mb-6">
                Explore our Paris-curated collections of sculpted high heels and hand-turned ballet flats.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsCartOpen(false);
                    navigate('high-heels');
                  }}
                  className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#C6A15B] hover:bg-[#B38E46] text-[#25211E] text-xs font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer"
                >
                  Shop High Heels
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsCartOpen(false);
                    navigate('ballet-flats');
                  }}
                  className="min-h-[44px] px-5 py-2.5 rounded-lg border border-[#25211E]/30 hover:border-[#25211E] text-[#25211E] text-xs font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer"
                >
                  Shop Ballet Flats
                </button>
              </div>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={`${item.productId}-${item.size}-${item.colorName}`}
                className="flex gap-4 pb-5 border-b border-[#CFC0AE] last:border-b-0"
              >
                <button
                  type="button"
                  onClick={() => {
                    setIsCartOpen(false);
                    navigate('product', item.productId);
                  }}
                  className="w-20 h-20 sm:w-24 sm:h-20 rounded-lg overflow-hidden bg-[#E0D2C0] shrink-0 cursor-pointer"
                >
                  <img
                    src={item.image}
                    alt={item.name}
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
                        setIsCartOpen(false);
                        navigate('product', item.productId);
                      }}
                      className="font-serif text-base font-medium text-[#25211E] hover:text-[#634810] text-left truncate cursor-pointer"
                    >
                      {item.name}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        removeFromCart(item.productId, item.size, item.colorName)
                      }
                      aria-label={`Remove ${item.name}`}
                      className="min-w-[36px] min-h-[36px] -mr-1.5 -mt-1 inline-flex items-center justify-center rounded-lg text-[#4A423C] hover:text-[#BA1A1A] hover:bg-[#E0D2C0]/50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs text-[#4A423C] mt-0.5 flex items-center gap-1.5">
                    <span
                      className="inline-block w-2.5 h-2.5 rounded-full border border-[#D1C5B4]"
                      style={{ backgroundColor: item.colorHex }}
                    />
                    <span>{item.colorName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">EU {item.size}</span>
                  </p>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-[#CFC0AE] rounded-lg bg-[#EADFD2]">
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(item.productId, item.size, item.colorName, -1)
                        }
                        aria-label="Decrease quantity"
                        className="w-9 h-9 inline-flex items-center justify-center text-[#4A423C] hover:text-[#25211E] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-semibold tabular-nums text-[#25211E]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(item.productId, item.size, item.colorName, 1)
                        }
                        aria-label="Increase quantity"
                        className="w-9 h-9 inline-flex items-center justify-center text-[#4A423C] hover:text-[#25211E] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="text-sm font-semibold text-[#25211E] tabular-nums">
                      ${(item.price * item.quantity).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Totals & Checkout CTA */}
        {cart.length > 0 && (
          <div className="px-4 sm:px-6 pt-4 sm:pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] bg-[#EADFD2] border-t border-[#CFC0AE] space-y-4">
            {/* Promo Code */}
            <form onSubmit={handleApplyPromo} className="flex gap-2">
              <div className="relative flex-1 min-w-0">
                <Tag className="w-3.5 h-3.5 text-[#4A423C] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  aria-label="Privilege promo code"
                  placeholder="Privilege code (ATELIER15)"
                  className="w-full h-11 sm:h-10 pl-8 pr-3 rounded-lg bg-[#F2E9DD] border border-[#CFC0AE] focus:border-[#C6A15B] focus:outline-none text-base sm:text-xs text-[#25211E] placeholder:text-[#4A423C]/60"
                />
              </div>
              <button
                type="submit"
                className="h-11 sm:h-10 px-4 rounded-lg border border-[#25211E]/25 hover:border-[#25211E] text-xs font-semibold uppercase tracking-[0.1em] text-[#25211E] transition-colors cursor-pointer shrink-0"
              >
                Apply
              </button>
            </form>

            {(promoCode || promoFeedback) && (
              <div className="flex items-center justify-between text-xs">
                <span className={promoCode ? 'text-[#634810] font-medium' : 'text-[#4A423C]'}>
                  {promoCode
                    ? `Code ${promoCode} active (−15%)`
                    : promoFeedback}
                </span>
                {promoCode && (
                  <button
                    type="button"
                    onClick={() => {
                      clearPromoCode();
                      setPromoFeedback(null);
                    }}
                    className="text-[#4A423C] hover:text-[#25211E] underline cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
            )}

            {/* Totals */}
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#4A423C]">
                <span>Subtotal</span>
                <span className="tabular-nums">${subtotal.toLocaleString()}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#634810]">
                  <span>Atelier Privilege (15%)</span>
                  <span className="tabular-nums">−${discountAmount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-[#4A423C]">
                <span>White-Glove Delivery</span>
                <span className="tabular-nums">
                  {subtotal >= shippingThreshold ? 'Complimentary' : '$25'}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E7DCCF] font-semibold text-base text-[#25211E]">
                <span>Estimated Total</span>
                <span className="tabular-nums">
                  ${(finalSubtotal + (subtotal >= shippingThreshold ? 0 : 25)).toLocaleString()}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsCartOpen(false);
                navigate('checkout');
              }}
              className="w-full min-h-[46px] px-6 py-3 rounded-lg bg-[#C6A15B] hover:bg-[#B38E46] text-[#25211E] text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-[0_6px_20px_rgba(198,161,91,0.25)]"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
