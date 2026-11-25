import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
} from 'lucide-react';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  WHATSAPP_CONFIG,
} from '../config/whatsapp';
import { useBoutique } from '../context/BoutiqueContext';

interface FormErrors {
  fullName?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
}

export const CheckoutView: React.FC = () => {
  const {
    cart,
    subtotal,
    discountAmount,
    shippingThreshold,
    promoCode,
    applyPromoCode,
    clearPromoCode,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    navigate,
    showToast,
  } = useBoutique();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [notes, setNotes] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<'standard' | 'express'>('standard');
  const [errors, setErrors] = useState<FormErrors>({});

  const [preparedMessage, setPreparedMessage] = useState<string | null>(null);
  const [preparedUrl, setPreparedUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const [promoInput, setPromoInput] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);

  const hiddenLinkRef = useRef<HTMLAnchorElement | null>(null);
  const reviewPanelRef = useRef<HTMLDivElement | null>(null);

  const totalQuantity = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const standardShipping = subtotal >= shippingThreshold ? 0 : 25;
  const shippingCost = deliveryMethod === 'express' ? 45 : standardShipping;
  const totalAmount = Math.max(0, subtotal - discountAmount + shippingCost);

  const validateForm = (): FormErrors => {
    const nextErrors: FormErrors = {};

    if (!fullName.trim() || fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }

    const digitsOnly = phone.replace(/[^\d]/g, '');
    if (!phone.trim()) {
      nextErrors.phone = 'Please enter your WhatsApp or phone number.';
    } else if (digitsOnly.length < 7 || digitsOnly.length > 16) {
      nextErrors.phone =
        'Enter a valid phone number including country code (e.g. +33 6 12 34 56 78).';
    }

    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address or leave it blank.';
    }

    if (!address.trim() || address.trim().length < 5) {
      nextErrors.address = 'Please enter your complete delivery address.';
    }

    if (!city.trim() || city.trim().length < 2) {
      nextErrors.city = 'Please enter your delivery city.';
    }

    return nextErrors;
  };

  const handlePlaceOrderOnWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      showToast('Please complete all required delivery details before continuing.');
      return;
    }

    setErrors({});

    const message = buildWhatsAppOrderMessage({
      fullName,
      phone,
      email,
      address,
      city,
      postalCode,
      notes,
      deliveryMethod,
      items: cart,
      subtotal,
      discountAmount,
      shippingCost,
      totalAmount,
      promoCode,
    });

    const whatsappUrl = buildWhatsAppUrl(message);
    setPreparedMessage(message);
    setPreparedUrl(whatsappUrl);

    showToast(
      'Order message ready! Opening WhatsApp — please press Send to submit.'
    );

    // Trigger synchronously inside user submit gesture for iOS Safari / mobile compatibility
    if (hiddenLinkRef.current) {
      hiddenLinkRef.current.href = whatsappUrl;
      hiddenLinkRef.current.click();
    }

    window.requestAnimationFrame(() => {
      reviewPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    const res = applyPromoCode(promoInput);
    setPromoFeedback(res.message);
    if (res.valid) {
      setPromoInput('');
    }
  };

  const handleCopyMessage = async () => {
    if (!preparedMessage) return;
    try {
      await navigator.clipboard.writeText(preparedMessage);
      setCopied(true);
      showToast('Order summary copied to clipboard');
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      showToast('Unable to copy automatically — please use the WhatsApp button below.');
    }
  };

  if (cart.length === 0) {
    return (
      <section className="max-w-2xl mx-auto px-4 sm:px-5 py-16 sm:py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl text-[#25211E]">Your Salon Bag is Empty</h1>
        <p className="text-sm text-[#4A423C]">
          Select your preferred High Heels or Ballet Flats before proceeding to WhatsApp checkout.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('high-heels')}
            className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#C6A15B] hover:bg-[#B38E46] text-[#25211E] text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer"
          >
            Browse High Heels
          </button>
          <button
            type="button"
            onClick={() => navigate('ballet-flats')}
            className="min-h-[44px] px-5 py-2.5 rounded-lg border border-[#25211E]/25 text-[#25211E] text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer"
          >
            Browse Ballet Flats
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 lg:px-16 py-8 sm:py-10 md:py-16">
      {/* Hidden anchor used for clean Click-to-Chat navigation without window.open */}
      <a
        ref={hiddenLinkRef}
        href={preparedUrl ?? '#'}
        target="_blank"
        rel="noopener noreferrer"
        className="sr-only"
        aria-hidden="true"
        tabIndex={-1}
      >
        Launch WhatsApp
      </a>

      <button
        type="button"
        onClick={() => navigate('home')}
        className="min-h-[40px] inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#4A423C] hover:text-[#25211E] mb-6 sm:mb-8 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Continue Shopping</span>
      </button>

      {/* Mobile Collapsible Order Summary Banner */}
      <div className="lg:hidden mb-6 bg-[#F2E9DD] rounded-2xl border border-[#CFC0AE] overflow-hidden">
        <button
          type="button"
          onClick={() => setMobileSummaryOpen((prev) => !prev)}
          aria-expanded={mobileSummaryOpen}
          className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <ShoppingBag className="w-4 h-4 text-[#634810] shrink-0" />
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#25211E] truncate">
              {mobileSummaryOpen ? 'Hide Order Summary' : 'Show Order Summary'} ({totalQuantity}{' '}
              {totalQuantity === 1 ? 'pair' : 'pairs'})
            </span>
            {mobileSummaryOpen ? (
              <ChevronUp className="w-4 h-4 text-[#634810] shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#634810] shrink-0" />
            )}
          </div>
          <span className="text-base font-semibold text-[#25211E] tabular-nums shrink-0">
            ${totalAmount.toLocaleString()}
          </span>
        </button>

        {mobileSummaryOpen && (
          <div className="px-4 pb-4 pt-2 border-t border-[#CFC0AE] space-y-3">
            {cart.map((item) => (
              <div
                key={`mob-${item.productId}-${item.size}-${item.colorName}`}
                className="flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-medium text-[#25211E] truncate">{item.name}</p>
                  <p className="text-[#4A423C]">
                    {item.colorName} · EU {item.size} × {item.quantity}
                  </p>
                </div>
                <span className="font-semibold text-[#25211E] tabular-nums shrink-0">
                  ${(item.price * item.quantity).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Success Notification & WhatsApp Review Panel (Pending Manual Send) */}
      {preparedUrl && preparedMessage && (
        <div
          ref={reviewPanelRef}
          className="mb-8 sm:mb-10 bg-[#F2E9DD] border-2 border-[#C6A15B] rounded-2xl p-5 sm:p-8 space-y-5 shadow-[0_18px_36px_-12px_rgba(37,33,30,0.12)]"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#CFC0AE] pb-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-[#634810] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#634810]">
                  WhatsApp Message Ready · Pending Your Send
                </p>
                <h2 className="font-serif text-2xl text-[#25211E] mt-0.5">
                  Review & Send Your Order on WhatsApp
                </h2>
                <p className="text-xs sm:text-sm text-[#4A423C] mt-1">
                  Your order is <strong>not confirmed yet</strong>. Please review the pre-filled details below and press <strong>Send</strong> inside WhatsApp to submit it to{' '}
                  <span className="font-medium text-[#25211E] tabular-nums">
                    {WHATSAPP_CONFIG.displayNumber}
                  </span>
                  .
                </p>
              </div>
            </div>
          </div>

          <pre className="p-4 sm:p-5 rounded-xl bg-[#EAE0D3] border border-[#CFC0AE] text-xs sm:text-sm text-[#25211E] font-sans whitespace-pre-wrap leading-relaxed overflow-x-auto">
            {preparedMessage}
          </pre>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={preparedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[46px] px-6 py-3 rounded-lg bg-[#25211E] hover:bg-[#3A332E] text-[#FAF6F0] text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#C6A15B]" />
              <span>Open WhatsApp &amp; Send Order</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={handleCopyMessage}
              className="min-h-[46px] px-5 py-3 rounded-lg bg-[#EAE0D3] border border-[#CFC0AE] hover:border-[#C6A15B] text-[#25211E] text-xs font-semibold uppercase tracking-[0.12em] inline-flex items-center gap-2 cursor-pointer transition-colors"
            >
              {copied ? <Check className="w-4 h-4 text-[#634810]" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied' : 'Copy Message'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPreparedMessage(null);
                setPreparedUrl(null);
              }}
              className="min-h-[46px] px-4 py-3 rounded-lg text-xs font-medium text-[#4A423C] hover:text-[#25211E] underline cursor-pointer"
            >
              Edit Details
            </button>

            <button
              type="button"
              onClick={() => {
                clearCart();
                setPreparedMessage(null);
                setPreparedUrl(null);
                showToast('Salon Bag cleared.');
                navigate('home');
              }}
              className="min-h-[46px] px-4 py-3 rounded-lg text-xs font-medium text-[#634810] hover:text-[#25211E] ml-auto cursor-pointer"
            >
              I Have Sent My Order (Clear Bag)
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Customer & Delivery Information Form */}
        <form onSubmit={handlePlaceOrderOnWhatsApp} noValidate className="lg:col-span-7 space-y-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#634810]">
              Direct Concierge Ordering
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#25211E] mt-1">
              WhatsApp Order Checkout
            </h1>
            <p className="text-sm text-[#4A423C] mt-1.5">
              Complete your delivery information below. You will review your pre-filled order message in WhatsApp before sending.
            </p>
          </div>

          {/* Validation Summary Banner */}
          {Object.keys(errors).length > 0 && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-[#FFDAD6]/70 border border-[#BA1A1A]/35 flex items-start gap-3 text-xs sm:text-sm text-[#93000A]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Please review the highlighted required fields before continuing to WhatsApp.</span>
            </div>
          )}

          {/* Customer Details */}
          <div className="bg-[#F2E9DD] rounded-2xl border border-[#CFC0AE] p-5 sm:p-8 space-y-4">
            <h2 className="font-serif text-xl text-[#25211E]">1. Customer Information</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="checkout-fullname" className="block text-xs font-medium text-[#4E4639] mb-1.5">
                  Full Name <span className="text-[#BA1A1A]">*</span>
                </label>
                <input
                  id="checkout-fullname"
                  type="text"
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                  }}
                  placeholder="Camille Laurent"
                  className={`w-full min-h-[46px] px-3.5 rounded-lg bg-[#EAE0D3] border focus:outline-none text-base sm:text-sm text-[#25211E] ${
                    errors.fullName
                      ? 'border-[#BA1A1A] focus:border-[#BA1A1A]'
                      : 'border-[#CFC0AE] focus:border-[#C6A15B]'
                  }`}
                />
                {errors.fullName && (
                  <p className="text-xs text-[#93000A] mt-1">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label htmlFor="checkout-phone" className="block text-xs font-medium text-[#4E4639] mb-1.5">
                  WhatsApp / Phone Number <span className="text-[#BA1A1A]">*</span>
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  required
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                  }}
                  placeholder="+33 6 12 34 56 78"
                  className={`w-full min-h-[46px] px-3.5 rounded-lg bg-[#EAE0D3] border focus:outline-none text-base sm:text-sm text-[#25211E] tabular-nums ${
                    errors.phone
                      ? 'border-[#BA1A1A] focus:border-[#BA1A1A]'
                      : 'border-[#CFC0AE] focus:border-[#C6A15B]'
                  }`}
                />
                {errors.phone && (
                  <p className="text-xs text-[#93000A] mt-1">{errors.phone}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="checkout-email" className="block text-xs font-medium text-[#4E4639] mb-1.5">
                Email Address <span className="text-[#4A423C] font-normal">(optional)</span>
              </label>
              <input
                id="checkout-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                }}
                placeholder="camille@atelier.fr"
                className={`w-full min-h-[46px] px-3.5 rounded-lg bg-[#EAE0D3] border focus:outline-none text-base sm:text-sm text-[#25211E] ${
                  errors.email
                    ? 'border-[#BA1A1A] focus:border-[#BA1A1A]'
                    : 'border-[#CFC0AE] focus:border-[#C6A15B]'
                }`}
              />
              {errors.email && <p className="text-xs text-[#93000A] mt-1">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="checkout-address" className="block text-xs font-medium text-[#4E4639] mb-1.5">
                Complete Delivery Address <span className="text-[#BA1A1A]">*</span>
              </label>
              <input
                id="checkout-address"
                type="text"
                autoComplete="street-address"
                required
                value={address}
                onChange={(e) => {
                  setAddress(e.target.value);
                  if (errors.address) setErrors((prev) => ({ ...prev, address: undefined }));
                }}
                placeholder="24 Rue Cambon, Apartment 4B"
                className={`w-full min-h-[46px] px-3.5 rounded-lg bg-[#EAE0D3] border focus:outline-none text-base sm:text-sm text-[#25211E] ${
                  errors.address
                    ? 'border-[#BA1A1A] focus:border-[#BA1A1A]'
                    : 'border-[#CFC0AE] focus:border-[#C6A15B]'
                }`}
              />
              {errors.address && (
                <p className="text-xs text-[#93000A] mt-1">{errors.address}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="checkout-city" className="block text-xs font-medium text-[#4E4639] mb-1.5">
                  City <span className="text-[#BA1A1A]">*</span>
                </label>
                <input
                  id="checkout-city"
                  type="text"
                  autoComplete="address-level2"
                  required
                  value={city}
                  onChange={(e) => {
                    setCity(e.target.value);
                    if (errors.city) setErrors((prev) => ({ ...prev, city: undefined }));
                  }}
                  placeholder="Paris"
                  className={`w-full min-h-[46px] px-3.5 rounded-lg bg-[#EAE0D3] border focus:outline-none text-base sm:text-sm text-[#25211E] ${
                    errors.city
                      ? 'border-[#BA1A1A] focus:border-[#BA1A1A]'
                      : 'border-[#CFC0AE] focus:border-[#C6A15B]'
                  }`}
                />
                {errors.city && <p className="text-xs text-[#93000A] mt-1">{errors.city}</p>}
              </div>

              <div>
                <label htmlFor="checkout-postal" className="block text-xs font-medium text-[#4E4639] mb-1.5">
                  Postal Code <span className="text-[#4A423C] font-normal">(optional)</span>
                </label>
                <input
                  id="checkout-postal"
                  type="text"
                  autoComplete="postal-code"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="75001"
                  className="w-full min-h-[46px] px-3.5 rounded-lg bg-[#EAE0D3] border border-[#CFC0AE] focus:border-[#C6A15B] focus:outline-none text-base sm:text-sm text-[#25211E] tabular-nums"
                />
              </div>
            </div>
          </div>

          {/* Delivery Option */}
          <div className="bg-[#F2E9DD] rounded-2xl border border-[#CFC0AE] p-6 sm:p-8 space-y-4">
            <h2 className="font-serif text-xl text-[#25211E]">2. Courier Presentation</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDeliveryMethod('standard')}
                className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                  deliveryMethod === 'standard'
                    ? 'bg-[#E0D2C0] border-[#C6A15B]'
                    : 'bg-[#EAE0D3] border-[#CFC0AE] hover:border-[#C6A15B]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#25211E]">White-Glove Standard</span>
                  <span className="text-xs font-semibold text-[#634810] tabular-nums">
                    {standardShipping === 0 ? 'Complimentary' : '$25'}
                  </span>
                </div>
                <p className="text-xs text-[#4A423C] mt-1">3–5 business days in signature linen box</p>
              </button>

              <button
                type="button"
                onClick={() => setDeliveryMethod('express')}
                className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                  deliveryMethod === 'express'
                    ? 'bg-[#E0D2C0] border-[#C6A15B]'
                    : 'bg-[#EAE0D3] border-[#CFC0AE] hover:border-[#C6A15B]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#25211E]">Express Air Courier</span>
                  <span className="text-xs font-semibold text-[#634810] tabular-nums">$45</span>
                </div>
                <p className="text-xs text-[#4A423C] mt-1">1–2 business days priority insured transit</p>
              </button>
            </div>
          </div>

          {/* Additional Notes */}
          <div className="bg-[#F2E9DD] rounded-2xl border border-[#CFC0AE] p-5 sm:p-8 space-y-3">
            <label htmlFor="checkout-notes" className="block font-serif text-xl text-[#25211E]">
              3. Additional Order Notes{' '}
              <span className="font-sans text-xs font-normal text-[#4A423C]">(optional)</span>
            </label>
            <textarea
              id="checkout-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Gift wrapping request, preferred courier time, or sizing notes..."
              className="w-full p-3.5 rounded-lg bg-[#EAE0D3] border border-[#CFC0AE] focus:border-[#C6A15B] focus:outline-none text-base sm:text-sm text-[#25211E]"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[52px] px-6 py-3.5 rounded-lg bg-[#C6A15B] hover:bg-[#B38E46] text-[#25211E] text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-[0_6px_20px_rgba(198,161,91,0.28)]"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>Place Order on WhatsApp — ${totalAmount.toLocaleString()}</span>
          </button>
        </form>

        {/* Right: Dynamic Order Summary */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-[#F2E9DD] rounded-2xl border border-[#CFC0AE] p-5 sm:p-8 space-y-5">
          <div className="flex items-center justify-between border-b border-[#CFC0AE] pb-3">
            <h2 className="font-serif text-xl text-[#25211E]">Order Summary</h2>
            <span className="text-xs text-[#4A423C] tabular-nums">
              {totalQuantity} {totalQuantity === 1 ? 'pair' : 'pairs'}
            </span>
          </div>

          <div className="space-y-4 max-h-96 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div
                key={`${item.productId}-${item.size}-${item.colorName}`}
                className="flex gap-3.5 pb-4 border-b border-[#CFC0AE]/70 last:border-b-0 last:pb-0"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="w-16 h-14 rounded-lg object-cover bg-[#E0D2C0] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-serif text-sm font-medium text-[#25211E] truncate">
                      {item.name}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        removeFromCart(item.productId, item.size, item.colorName)
                      }
                      aria-label={`Remove ${item.name}`}
                      className="min-w-[32px] min-h-[32px] inline-flex items-center justify-center text-[#4A423C] hover:text-[#BA1A1A] cursor-pointer -mr-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-[#4A423C] tabular-nums mt-0.5">
                    {item.colorName} · EU {item.size} · ${item.price.toLocaleString()} each
                  </p>
                  <div className="flex items-center justify-between mt-2">
                    <div className="inline-flex items-center border border-[#CFC0AE] rounded-md bg-[#EAE0D3]">
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(item.productId, item.size, item.colorName, -1)
                        }
                        aria-label="Decrease quantity"
                        className="w-9 h-9 inline-flex items-center justify-center text-[#4A423C] hover:text-[#25211E] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center text-xs font-semibold tabular-nums text-[#25211E]">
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
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-sm font-semibold text-[#25211E] tabular-nums">
                      ${(item.price * item.quantity).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Privilege Code Box at Checkout */}
          <div className="pt-2 border-t border-[#CFC0AE] space-y-2">
            <form onSubmit={handleApplyPromo} className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-[#4A423C] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Privilege code (ATELIER15)"
                  aria-label="Privilege promo code"
                  className="w-full min-h-[42px] pl-8 pr-3 rounded-lg bg-[#EAE0D3] border border-[#CFC0AE] focus:border-[#C6A15B] focus:outline-none text-base sm:text-xs text-[#25211E] placeholder:text-[#4A423C]/60"
                />
              </div>
              <button
                type="submit"
                className="min-h-[42px] px-4 rounded-lg border border-[#25211E]/25 hover:border-[#25211E] text-xs font-semibold uppercase tracking-[0.1em] text-[#25211E] transition-colors cursor-pointer"
              >
                Apply
              </button>
            </form>
            {(promoCode || promoFeedback) && (
              <div className="flex items-center justify-between text-xs">
                <span className={promoCode ? 'text-[#634810] font-medium' : 'text-[#4A423C]'}>
                  {promoCode ? `Code ${promoCode} active (−15%)` : promoFeedback}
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
          </div>

          <div className="border-t border-[#CFC0AE] pt-4 space-y-2 text-sm">
            <div className="flex justify-between text-[#4A423C]">
              <span>Subtotal</span>
              <span className="tabular-nums">${subtotal.toLocaleString()}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-[#634810]">
                <span>Privilege ({promoCode})</span>
                <span className="tabular-nums">−${discountAmount.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between text-[#4A423C]">
              <span>Courier Presentation</span>
              <span className="tabular-nums">
                {shippingCost === 0 ? 'Complimentary' : `$${shippingCost}`}
              </span>
            </div>
            <div className="flex justify-between pt-3 border-t border-[#CFC0AE] text-base font-semibold text-[#25211E]">
              <span>Total Order Amount</span>
              <span className="tabular-nums">${totalAmount.toLocaleString()}</span>
            </div>
          </div>

          <p className="text-[11px] text-[#4A423C] leading-relaxed pt-1 border-t border-[#CFC0AE]">
            Orders are sent directly via WhatsApp to our Paris concierge ({WHATSAPP_CONFIG.displayNumber}). Final confirmation happens in chat after you press Send.
          </p>
        </aside>
      </div>
    </section>
  );
};
