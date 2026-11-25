import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ExternalLink,
  Heart,
  Maximize2,
  MessageSquareHeart,
  Minus,
  Plus,
  RotateCcw,
  Send,
  ShoppingBag,
  Sparkles,
  Star,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { useBoutique } from '../context/BoutiqueContext';
import { PRODUCTS } from '../data/products';
import type { ChatClientAction, ChatMessage, Product } from '../types/footwear';

const QUICK_SUGGESTIONS = [
  'Show High Heels',
  'Ballet Flats under $550',
  'Show best sellers',
  'Show my shopping bag',
  'Take me to checkout',
];

interface ChatProductCardProps {
  product: Product;
  onAddToCart: (product: Product, size: number, colorName: string, quantity: number) => void;
  onViewDetails: (productId: string) => void;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string, colorName: string) => void;
}

const ChatProductCard: React.FC<ChatProductCardProps> = ({
  product,
  onAddToCart,
  onViewDetails,
  isWishlisted,
  onToggleWishlist,
}) => {
  const availableSizes = product.sizes.filter((s) => s.available).map((s) => s.size);
  const [selectedSize, setSelectedSize] = useState<number>(
    availableSizes.includes(38) ? 38 : (availableSizes[0] ?? 38)
  );
  const [selectedColor, setSelectedColor] = useState<string>(product.colors[0]?.name ?? 'Champagne');
  const [qty, setQty] = useState<number>(1);
  const [justAdded, setJustAdded] = useState(false);

  const discountPct =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  const handleAdd = () => {
    if (availableSizes.length === 0) return;
    onAddToCart(product, selectedSize, selectedColor, qty);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <div className="rounded-xl bg-[#EADFD2] border border-[#CFC0AE] overflow-hidden shadow-sm">
      <div className="flex gap-2.5 sm:gap-3 p-3">
        <button
          type="button"
          onClick={() => onViewDetails(product.id)}
          className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg overflow-hidden bg-[#E0D2C0] shrink-0 cursor-pointer group"
        >
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <button
              type="button"
              onClick={() => onViewDetails(product.id)}
              className="font-serif text-sm font-medium text-[#25211E] hover:text-[#634810] text-left leading-snug cursor-pointer"
            >
              {product.name}
            </button>
            <button
              type="button"
              onClick={() => onToggleWishlist(product.id, selectedColor)}
              aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
              className="min-w-[32px] min-h-[32px] -mt-1 -mr-1 rounded-full inline-flex items-center justify-center text-[#4A423C] hover:text-[#634810] cursor-pointer"
            >
              <Heart
                className={`w-4 h-4 ${isWishlisted ? 'fill-[#C6A15B] text-[#634810]' : ''}`}
              />
            </button>
          </div>

          <p className="text-[11px] text-[#4A423C] mt-0.5 truncate">
            {product.subcategory} · {product.heelLabel}
          </p>

          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <span className="text-sm font-semibold text-[#25211E] tabular-nums">
              ${product.price.toLocaleString()}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <>
                <span className="text-xs text-[#4A423C]/70 line-through tabular-nums">
                  ${product.originalPrice.toLocaleString()}
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#C6A15B]/25 text-[#634810]">
                  −{discountPct}%
                </span>
              </>
            )}
            <span className="inline-flex items-center gap-0.5 text-[11px] text-[#4A423C] ml-auto">
              <Star className="w-3 h-3 fill-[#C6A15B] text-[#C6A15B]" />
              <span className="tabular-nums font-medium text-[#25211E]">{product.rating.toFixed(1)}</span>
              <span>({product.reviewCount})</span>
            </span>
          </div>

          <p className="text-[11px] text-[#4A423C] mt-1.5 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>
      </div>

      {/* Controls: Color, Size, Qty, Actions */}
      <div className="px-3 pb-3 pt-2 border-t border-[#CFC0AE]/70 space-y-2.5 bg-[#F2E9DD]/60">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          {/* Colors */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[10px] uppercase tracking-wider text-[#4A423C]">Finish:</span>
            {product.colors.map((c) => (
              <button
                key={c.name}
                type="button"
                title={c.name}
                aria-label={`Select ${c.name}`}
                onClick={() => setSelectedColor(c.name)}
                className={`w-6 h-6 rounded-full border transition-transform cursor-pointer ${
                  selectedColor === c.name
                    ? 'border-[#25211E] scale-110 ring-1 ring-[#C6A15B]'
                    : 'border-[#CFC0AE]'
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>

          {/* Availability */}
          <span className="text-[10px] font-medium text-[#634810]">
            {availableSizes.length > 0
              ? `In Stock (${availableSizes.length} EU sizes)`
              : 'Waitlist'}
          </span>
        </div>

        {/* Size, Qty & Actions — wraps cleanly on 320px phones */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-1.5 text-[11px] text-[#4A423C]">
              <span>EU</span>
              <select
                value={selectedSize}
                onChange={(e) => setSelectedSize(Number(e.target.value))}
                aria-label={`Select EU size for ${product.name}`}
                className="h-9 sm:h-8 px-2 rounded-md bg-[#EADFD2] border border-[#CFC0AE] text-base sm:text-xs font-medium text-[#25211E] focus:outline-none focus:border-[#C6A15B] tabular-nums"
              >
                {availableSizes.map((sz) => (
                  <option key={sz} value={sz}>
                    {sz}
                  </option>
                ))}
              </select>
            </label>

            <div className="inline-flex items-center h-9 sm:h-8 rounded-md border border-[#CFC0AE] bg-[#EADFD2]">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-8 sm:w-7 h-full inline-flex items-center justify-center text-[#4A423C] hover:text-[#25211E] cursor-pointer"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="w-6 text-center text-xs font-semibold text-[#25211E] tabular-nums">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(5, q + 1))}
                aria-label="Increase quantity"
                className="w-8 sm:w-7 h-full inline-flex items-center justify-center text-[#4A423C] hover:text-[#25211E] cursor-pointer"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-1 min-w-[165px]">
            <button
              type="button"
              onClick={handleAdd}
              disabled={availableSizes.length === 0}
              className="flex-1 h-9 sm:h-8 px-3 rounded-md bg-[#C6A15B] hover:bg-[#B38E46] disabled:opacity-50 text-[#25211E] text-[11px] font-semibold uppercase tracking-[0.08em] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              {justAdded ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Add to Bag</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onViewDetails(product.id)}
              aria-label={`View details for ${product.name}`}
              className="h-9 sm:h-8 px-2.5 rounded-md border border-[#25211E]/25 hover:border-[#25211E] text-[#25211E] text-[11px] font-medium inline-flex items-center gap-1 transition-colors cursor-pointer shrink-0"
            >
              <span>Details</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const ChatCartSummaryCard: React.FC<{ onGoToCheckout: () => void }> = ({ onGoToCheckout }) => {
  const {
    cart,
    subtotal,
    discountAmount,
    shippingThreshold,
    promoCode,
    applyPromoCode,
    updateCartQuantity,
    removeFromCart,
    navigate,
  } = useBoutique();

  const shippingCost = cart.length === 0 ? 0 : subtotal >= shippingThreshold ? 0 : 25;
  const total = Math.max(0, subtotal - discountAmount + shippingCost);

  if (cart.length === 0) {
    return (
      <div className="rounded-xl bg-[#EADFD2] border border-[#CFC0AE] p-3.5 text-center space-y-2">
        <p className="font-serif text-sm text-[#25211E]">Your Salon Bag is currently empty</p>
        <p className="text-xs text-[#4A423C]">
          Ask me to recommend High Heels or Ballet Flats to begin curating your order.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-[#EADFD2] border border-[#CFC0AE] p-3.5 space-y-3 shadow-sm">
      <div className="flex items-center justify-between border-b border-[#CFC0AE] pb-2">
        <div className="flex items-center gap-1.5">
          <ShoppingBag className="w-4 h-4 text-[#634810]" />
          <span className="font-serif text-sm font-medium text-[#25211E]">
            Live Shopping Bag
          </span>
        </div>
        <span className="text-[11px] font-medium text-[#4A423C] tabular-nums">
          {cart.reduce((s, i) => s + i.quantity, 0)} item(s)
        </span>
      </div>

      <div className="space-y-2.5 max-h-48 overflow-y-auto overscroll-contain pr-1">
        {cart.map((item) => (
          <div
            key={`${item.productId}-${item.size}-${item.colorName}`}
            className="flex flex-wrap sm:flex-nowrap items-center gap-2 text-xs"
          >
            <button
              type="button"
              onClick={() => navigate('product', item.productId)}
              className="w-11 h-11 rounded-md overflow-hidden bg-[#E0D2C0] shrink-0 cursor-pointer"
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
            <div className="flex-1 min-w-[110px]">
              <p className="font-medium text-[#25211E] truncate">{item.name}</p>
              <p className="text-[11px] text-[#4A423C] truncate">
                {item.colorName} · EU {item.size}
              </p>
            </div>
            <div className="flex items-center gap-1 ml-auto">
              <button
                type="button"
                onClick={() => updateCartQuantity(item.productId, item.size, item.colorName, -1)}
                aria-label="Decrease quantity"
                className="w-7 h-7 rounded border border-[#CFC0AE] bg-[#F2E9DD] inline-flex items-center justify-center text-[#4A423C] hover:text-[#25211E] cursor-pointer"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="w-5 text-center font-semibold tabular-nums text-[#25211E]">
                {item.quantity}
              </span>
              <button
                type="button"
                onClick={() => updateCartQuantity(item.productId, item.size, item.colorName, 1)}
                aria-label="Increase quantity"
                className="w-7 h-7 rounded border border-[#CFC0AE] bg-[#F2E9DD] inline-flex items-center justify-center text-[#4A423C] hover:text-[#25211E] cursor-pointer"
              >
                <Plus className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => removeFromCart(item.productId, item.size, item.colorName)}
                aria-label={`Remove ${item.name}`}
                className="w-7 h-7 inline-flex items-center justify-center text-[#4A423C] hover:text-[#BA1A1A] cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <span className="font-semibold text-[#25211E] tabular-nums ml-1">
                ${(item.price * item.quantity).toLocaleString()}
              </span>
            </div>
          </div>
        ))}
      </div>

      {!promoCode && (
        <button
          type="button"
          onClick={() => applyPromoCode('ATELIER15')}
          className="w-full py-1.5 px-2.5 rounded-lg border border-dashed border-[#C6A15B] bg-[#C6A15B]/10 hover:bg-[#C6A15B]/20 text-[11px] font-medium text-[#634810] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <Tag className="w-3.5 h-3.5" />
          <span>Apply 15% Privilege Code (ATELIER15)</span>
        </button>
      )}

      <div className="pt-2 border-t border-[#CFC0AE] space-y-1 text-xs">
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
          <span>White-Glove Delivery</span>
          <span className="tabular-nums">
            {shippingCost === 0 ? 'Complimentary' : `$${shippingCost}`}
          </span>
        </div>
        <div className="flex justify-between pt-1.5 border-t border-[#CFC0AE]/70 font-semibold text-sm text-[#25211E]">
          <span>Total</span>
          <span className="tabular-nums">${total.toLocaleString()}</span>
        </div>
      </div>

      <button
        type="button"
        onClick={onGoToCheckout}
        className="w-full min-h-[40px] px-4 py-2 rounded-lg bg-[#C6A15B] hover:bg-[#B38E46] text-[#25211E] text-xs font-semibold uppercase tracking-[0.12em] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
      >
        <span>Proceed to WhatsApp Checkout</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

function renderFormattedText(text: string) {
  const lines = text.split('\n');
  return lines.map((line, index) => {
    const trimmed = line.trim();
    if (!trimmed) {
      return <div key={index} className="h-1.5" />;
    }
    const isBullet = /^[-•*]\s+/.test(trimmed);
    const content = isBullet ? trimmed.replace(/^[-•*]\s+/, '') : trimmed;
    const boldSegments = content.split(/(\*\*[^*]+\*\*)/g);

    const renderedLine = boldSegments.map((seg, i) => {
      if (seg.startsWith('**') && seg.endsWith('**') && seg.length > 4) {
        return (
          <strong key={i} className="font-semibold text-[#25211E]">
            {seg.slice(2, -2)}
          </strong>
        );
      }
      return <React.Fragment key={i}>{seg}</React.Fragment>;
    });

    if (isBullet) {
      return (
        <div key={index} className="flex items-start gap-2 pl-1">
          <span className="text-[#634810] mt-0.5">•</span>
          <span>{renderedLine}</span>
        </div>
      );
    }
    return <p key={index}>{renderedLine}</p>;
  });
}

function describeActionBadge(action: ChatClientAction): string | null {
  switch (action.type) {
    case 'navigate':
      if (action.page === 'checkout') return 'Opened WhatsApp Checkout';
      if (action.page === 'high-heels') return 'Opened High Heels';
      if (action.page === 'ballet-flats') return 'Opened Ballet Flats';
      if (action.page === 'product') return 'Opened Product Details';
      if (action.page === 'home') return 'Opened Home';
      if (action.page === 'about') return 'Opened Maison Heritage';
      if (action.page === 'contact') return 'Opened Boutique Contact';
      return null;
    case 'add_to_cart': {
      const prod = PRODUCTS.find((p) => p.id === action.productId);
      return prod ? `Added ${prod.name} (EU ${action.size})` : 'Added to Bag';
    }
    case 'update_cart':
      if (action.action === 'remove_last') return 'Removed last item';
      if (action.action === 'clear') return 'Cleared bag';
      if (action.action === 'remove') return 'Removed item';
      return 'Updated bag quantity';
    case 'toggle_wishlist':
      return 'Updated wishlist';
    case 'apply_promo':
      return `Applied ${action.code} (−15%)`;
    default:
      return null;
  }
}

export const ConciergeChatbot: React.FC = () => {
  const {
    route,
    selectedProductId,
    cart,
    cartCount,
    wishlist,
    promoCode,
    navigate,
    setIsCartOpen,
    setIsWishlistOpen,
    setIsSearchOpen,
    addToCartWithQuantity,
    setCartItemQuantity,
    removeFromCart,
    removeLastCartItem,
    clearCart,
    toggleWishlist,
    isWishlisted,
    applyPromoCode,
    chatMessages,
    setChatMessages,
    isChatOpen,
    setIsChatOpen,
    isChatMinimized,
    setIsChatMinimized,
    resetChat,
  } = useBoutique();

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const latestCartRef = useRef(cart);
  latestCartRef.current = cart;

  useEffect(() => {
    if (isChatOpen && !isChatMinimized) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isLoading, isChatOpen, isChatMinimized]);

  useEffect(() => {
    if (isChatOpen && !isChatMinimized) {
      window.setTimeout(() => inputRef.current?.focus(), 120);
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setIsChatMinimized(true);
        }
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isChatOpen, isChatMinimized, setIsChatMinimized]);

  const applyClientActions = (actions: ChatClientAction[]) => {
    for (const action of actions) {
      if (action.type === 'navigate') {
        navigate(action.page, action.productId);
        if (action.openDrawer === 'cart') setIsCartOpen(true);
        if (action.openDrawer === 'wishlist') setIsWishlistOpen(true);
        if (action.openDrawer === 'search') setIsSearchOpen(true);
      } else if (action.type === 'add_to_cart') {
        const prod = PRODUCTS.find((p) => p.id === action.productId);
        if (prod) {
          addToCartWithQuantity(prod, action.size, action.colorName, action.quantity, false);
        }
      } else if (action.type === 'update_cart') {
        if (action.action === 'clear') {
          clearCart();
        } else if (action.action === 'remove_last') {
          removeLastCartItem();
        } else if (action.action === 'remove' && action.productId) {
          const fallback = latestCartRef.current.find((i) => i.productId === action.productId);
          const sz = action.size ?? fallback?.size;
          const clr = action.colorName ?? fallback?.colorName;
          if (sz !== undefined && clr) {
            removeFromCart(action.productId, sz, clr);
          }
        } else if (
          action.action === 'set_quantity' &&
          action.productId &&
          action.quantity !== undefined
        ) {
          const fallback = latestCartRef.current.find((i) => i.productId === action.productId);
          const sz = action.size ?? fallback?.size;
          const clr = action.colorName ?? fallback?.colorName;
          if (sz !== undefined && clr) {
            setCartItemQuantity(action.productId, sz, clr, action.quantity);
          }
        }
      } else if (action.type === 'toggle_wishlist') {
        toggleWishlist(action.productId, action.preferredColor);
      } else if (action.type === 'apply_promo') {
        applyPromoCode(action.code);
      }
    }
  };

  const sendMessage = async (textOverride?: string) => {
    const trimmed = (textOverride ?? input).trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
      createdAt: new Date().toISOString(),
    };

    const nextHistory = [...chatMessages, userMsg];
    setChatMessages(nextHistory);
    if (!textOverride) {
      setInput('');
    }
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory
            .filter((m) => !m.isError)
            .map((m) => ({ role: m.role, text: m.text })),
          siteState: {
            route,
            selectedProductId: route === 'product' ? selectedProductId : null,
            promoCode,
            cart: cart.map((item) => ({
              productId: item.productId,
              size: item.size,
              colorName: item.colorName,
              quantity: item.quantity,
            })),
            wishlistProductIds: wishlist.map((w) => w.productId),
          },
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const errMsg =
          typeof data?.error === 'string'
            ? data.error
            : 'Unable to reach the Maison Concierge right now. Please try again.';
        setChatMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            text: errMsg,
            isError: true,
            createdAt: new Date().toISOString(),
          },
        ]);
        return;
      }

      const actions: ChatClientAction[] = Array.isArray(data.actions) ? data.actions : [];
      if (actions.length > 0) {
        applyClientActions(actions);
      }

      const products: Product[] = Array.isArray(data.products) ? data.products : [];
      const assistantMsg: ChatMessage = {
        id: `ast-${Date.now()}`,
        role: 'assistant',
        text:
          typeof data.reply === 'string' && data.reply.trim()
            ? data.reply.trim()
            : 'How else may I curate your selection today?',
        products: products.length > 0 ? products : undefined,
        showCartSummary: Boolean(data.showCartSummary),
        actions: actions.length > 0 ? actions : undefined,
        createdAt: new Date().toISOString(),
      };

      setChatMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setChatMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: 'Network interruption while contacting the concierge. Please check your connection and try again.',
          isError: true,
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage();
  };

  // Closed state: Floating Launcher Button
  if (!isChatOpen) {
    return (
      <button
        type="button"
        onClick={() => {
          setIsChatOpen(true);
          setIsChatMinimized(false);
        }}
        aria-label="Open Maison Concierge AI Assistant"
        className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 min-h-[52px] min-w-[52px] px-4 sm:px-5 rounded-full bg-[#25211E] hover:bg-[#3A322D] text-[#FAF6F0] border border-[#C6A15B]/60 shadow-[0_14px_34px_-6px_rgba(37,33,30,0.4)] inline-flex items-center justify-center gap-2.5 transition-all duration-200 cursor-pointer group"
      >
        <span className="relative inline-flex items-center justify-center">
          <Sparkles className="w-5 h-5 text-[#C6A15B] group-hover:scale-110 transition-transform" />
          {cartCount > 0 && (
            <span className="absolute -top-1.5 -right-2 min-w-[17px] h-[17px] px-1 rounded-full bg-[#C6A15B] text-[#25211E] text-[10px] font-bold inline-flex items-center justify-center tabular-nums">
              {cartCount}
            </span>
          )}
        </span>
        <span className="hidden sm:inline text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF6F0]">
          Maison Concierge
        </span>
      </button>
    );
  }

  // Minimized bar state
  if (isChatMinimized) {
    return (
      <div
        role="region"
        aria-label="Minimized Maison Concierge"
        className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 max-w-[calc(100vw-2rem)] flex items-center gap-2 pl-4 pr-2 py-2 rounded-full bg-[#25211E] text-[#FAF6F0] border border-[#C6A15B]/60 shadow-[0_14px_34px_-6px_rgba(37,33,30,0.4)]"
      >
        <button
          type="button"
          onClick={() => setIsChatMinimized(false)}
          className="flex items-center gap-2 text-left cursor-pointer pr-1"
          aria-label="Reopen Maison Concierge chat"
        >
          <Sparkles className="w-4 h-4 text-[#C6A15B]" />
          <span className="text-xs font-semibold uppercase tracking-[0.12em]">
            Maison Concierge
          </span>
          {cartCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-[#C6A15B]/25 text-[#DFCAA6] text-[10px] font-semibold tabular-nums">
              {cartCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setIsChatMinimized(false)}
          aria-label="Restore chat window"
          className="w-8 h-8 rounded-full hover:bg-[#FAF6F0]/10 inline-flex items-center justify-center text-[#FAF6F0] cursor-pointer"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setIsChatOpen(false)}
          aria-label="Close chat window"
          className="w-8 h-8 rounded-full hover:bg-[#FAF6F0]/10 inline-flex items-center justify-center text-[#FAF6F0] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  // Open Popup Window
  return (
    <section
      role="dialog"
      aria-label="Maison Haute Parure AI Shopping Concierge"
      className="fixed inset-x-2.5 bottom-2.5 sm:inset-auto sm:bottom-5 sm:right-5 z-40 sm:w-[430px] max-w-full h-[84dvh] max-h-[calc(100dvh-1.25rem)] sm:max-h-[660px] rounded-2xl bg-[#F2E9DD] border border-[#CFC0AE] shadow-[0_24px_60px_-12px_rgba(37,33,30,0.35)] flex flex-col overflow-hidden"
    >
      {/* Header */}
      <header className="px-4 py-3.5 bg-[#25211E] text-[#FAF6F0] border-b border-[#C6A15B]/30 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-full bg-[#C6A15B]/20 border border-[#C6A15B]/50 flex items-center justify-center shrink-0">
            <MessageSquareHeart className="w-4 h-4 text-[#C6A15B]" />
          </div>
          <div className="min-w-0">
            <h2 className="font-serif text-base font-medium leading-tight truncate text-[#FAF6F0]">
              Maison Concierge
            </h2>
            <p className="text-[11px] text-[#DFCAA6] truncate">
              Personal Stylist &amp; Boutique Control
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={resetChat}
            title="Start new conversation"
            aria-label="Reset conversation"
            className="w-9 h-9 rounded-lg hover:bg-[#FAF6F0]/10 inline-flex items-center justify-center text-[#DFCAA6] hover:text-[#FAF6F0] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsChatMinimized(true)}
            title="Minimize"
            aria-label="Minimize concierge"
            className="w-9 h-9 rounded-lg hover:bg-[#FAF6F0]/10 inline-flex items-center justify-center text-[#DFCAA6] hover:text-[#FAF6F0] transition-colors cursor-pointer"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsChatOpen(false)}
            title="Close"
            aria-label="Close concierge"
            className="w-9 h-9 rounded-lg hover:bg-[#FAF6F0]/10 inline-flex items-center justify-center text-[#DFCAA6] hover:text-[#FAF6F0] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Message Feed */}
      <div className="flex-1 overflow-y-auto overscroll-contain px-3 sm:px-4 py-4 space-y-4 bg-[#F2E9DD]">
        {chatMessages.map((msg) => {
          const isUser = msg.role === 'user';
          const actionLabels = (msg.actions ?? [])
            .map(describeActionBadge)
            .filter((x): x is string => Boolean(x));

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-2`}
            >
              <div
                className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed space-y-1.5 ${
                  isUser
                    ? 'bg-[#25211E] text-[#FAF6F0] rounded-br-sm'
                    : msg.isError
                    ? 'bg-[#FCE8E6] text-[#7D1D1D] border border-[#E5B7B2] rounded-bl-sm'
                    : 'bg-[#EADFD2] text-[#25211E] border border-[#CFC0AE] rounded-bl-sm'
                }`}
              >
                {renderFormattedText(msg.text)}

                {actionLabels.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1.5 border-t border-[#CFC0AE]/60">
                    {actionLabels.map((label, idx) => (
                      <span
                        key={`${label}-${idx}`}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#C6A15B]/20 text-[#634810] text-[10px] font-semibold uppercase tracking-wider"
                      >
                        <Check className="w-2.5 h-2.5" />
                        <span>{label}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Interactive Product Cards */}
              {msg.products && msg.products.length > 0 && (
                <div className="w-full space-y-2.5">
                  {msg.products.map((prod) => (
                    <ChatProductCard
                      key={prod.id}
                      product={prod}
                      onAddToCart={(p, sz, clr, q) =>
                        addToCartWithQuantity(p, sz, clr, q, false)
                      }
                      onViewDetails={(id) => navigate('product', id)}
                      isWishlisted={isWishlisted(prod.id)}
                      onToggleWishlist={(id, clr) => toggleWishlist(id, clr)}
                    />
                  ))}
                </div>
              )}

              {/* Live Synced Cart Summary */}
              {msg.showCartSummary && (
                <div className="w-full">
                  <ChatCartSummaryCard onGoToCheckout={() => navigate('checkout')} />
                </div>
              )}
            </div>
          );
        })}

        {/* Typing Indicator */}
        {isLoading && (
          <div className="flex items-start">
            <div className="rounded-2xl rounded-bl-sm bg-[#EADFD2] border border-[#CFC0AE] px-4 py-3 inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#C6A15B] motion-safe:animate-pulse" />
              <span className="w-2 h-2 rounded-full bg-[#C6A15B] motion-safe:animate-pulse [animation-delay:150ms]" />
              <span className="w-2 h-2 rounded-full bg-[#C6A15B] motion-safe:animate-pulse [animation-delay:300ms]" />
              <span className="text-[11px] text-[#4A423C] ml-1.5">Consulting atelier…</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Suggestions */}
      <div className="px-3 py-2 bg-[#EADFD2]/80 border-t border-[#CFC0AE] flex items-center gap-1.5 overflow-x-auto scrollbar-none shrink-0">
        {QUICK_SUGGESTIONS.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            disabled={isLoading}
            onClick={() => void sendMessage(suggestion)}
            className="shrink-0 min-h-[36px] px-3 py-1.5 rounded-lg bg-[#F2E9DD] hover:bg-[#E0D2C0] border border-[#CFC0AE] text-[11px] font-medium text-[#25211E] transition-colors cursor-pointer disabled:opacity-50"
          >
            {suggestion}
          </button>
        ))}
      </div>

      {/* Input Composer */}
      <form
        onSubmit={handleSubmit}
        className="px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-[#EADFD2] border-t border-[#CFC0AE] flex items-center gap-2 shrink-0"
      >
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about heels, flats, sizes, or your bag…"
          maxLength={600}
          disabled={isLoading}
          aria-label="Message Maison Concierge"
          className="flex-1 min-w-0 h-11 px-3.5 rounded-xl bg-[#F2E9DD] border border-[#CFC0AE] focus:border-[#C6A15B] focus:outline-none text-base sm:text-sm text-[#25211E] placeholder:text-[#4A423C]/65"
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          aria-label="Send message"
          className="w-11 h-11 rounded-xl bg-[#C6A15B] hover:bg-[#B38E46] disabled:opacity-45 text-[#25211E] inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </section>
  );
};
