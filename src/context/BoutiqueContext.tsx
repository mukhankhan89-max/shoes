import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { INITIAL_REVIEWS, PRODUCTS } from '../data/products';
import {
  CartItem,
  ChatMessage,
  OrderConfirmation,
  PageRoute,
  Product,
  ProductReview,
  WishlistItem,
} from '../types/footwear';

interface BoutiqueContextValue {
  route: PageRoute;
  selectedProduct: Product | null;
  selectedProductId: string | null;
  navigate: (route: PageRoute, productId?: string) => void;
  cart: CartItem[];
  wishlist: WishlistItem[];
  isCartOpen: boolean;
  isWishlistOpen: boolean;
  isSearchOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  setIsWishlistOpen: (open: boolean) => void;
  setIsSearchOpen: (open: boolean) => void;
  addToCart: (product: Product, size: number, colorName?: string, openDrawer?: boolean) => void;
  addToCartWithQuantity: (
    product: Product,
    size: number,
    colorName?: string,
    quantity?: number,
    openDrawer?: boolean
  ) => void;
  setCartItemQuantity: (
    productId: string,
    size: number,
    colorName: string,
    quantity: number
  ) => void;
  removeLastCartItem: () => void;
  removeFromCart: (productId: string, size: number, colorName: string) => void;
  updateCartQuantity: (productId: string, size: number, colorName: string, delta: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string, preferredColor?: string) => void;
  isWishlisted: (productId: string) => boolean;
  promoCode: string;
  applyPromoCode: (code: string) => { valid: boolean; message: string };
  clearPromoCode: () => void;
  subtotal: number;
  discountAmount: number;
  shippingThreshold: number;
  cartCount: number;
  wishlistCount: number;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  reviewsByProduct: Record<string, ProductReview[]>;
  addProductReview: (productId: string, review: Omit<ProductReview, 'id' | 'date'>) => void;
  lastOrder: OrderConfirmation | null;
  setLastOrder: (order: OrderConfirmation | null) => void;
  chatMessages: ChatMessage[];
  setChatMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  isChatOpen: boolean;
  setIsChatOpen: (open: boolean) => void;
  isChatMinimized: boolean;
  setIsChatMinimized: (minimized: boolean) => void;
  resetChat: () => void;
}

const BoutiqueContext = createContext<BoutiqueContextValue | undefined>(undefined);

const CART_STORAGE_KEY = 'mhp_cart_v1';
const WISHLIST_STORAGE_KEY = 'mhp_wishlist_v1';
const CHAT_STORAGE_KEY = 'mhp_concierge_chat_v1';

const createWelcomeMessage = (): ChatMessage => ({
  id: 'welcome-msg',
  role: 'assistant',
  text:
    'Welcome to Maison Haute Parure. I am your personal footwear concierge—ask me to explore High Heels or Ballet Flats, filter by budget or color, manage your shopping bag, or guide you to WhatsApp Checkout.',
  createdAt: new Date().toISOString(),
});

export const BoutiqueProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<PageRoute>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .map((item): CartItem | null => {
          if (!item || typeof item !== 'object') return null;
          const prod = PRODUCTS.find((p) => p.id === item.productId);
          if (!prod) return null;
          const size = Number(item.size);
          const qty = Math.max(1, Math.min(20, Math.floor(Number(item.quantity) || 1)));
          const color =
            prod.colors.find((c) => c.name === item.colorName) ?? prod.colors[0];
          return {
            productId: prod.id,
            name: prod.name,
            category: prod.category,
            subcategory: prod.subcategory,
            price: prod.price,
            image: prod.image,
            colorName: color.name,
            colorHex: color.hex,
            size: Number.isFinite(size) ? size : 38,
            quantity: qty,
          };
        })
        .filter((x): x is CartItem => x !== null);
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState<WishlistItem[]>(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (w): w is WishlistItem =>
          Boolean(w) &&
          typeof w === 'object' &&
          typeof w.productId === 'string' &&
          PRODUCTS.some((p) => p.id === w.productId)
      );
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [promoCode, setPromoCode] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [reviewsByProduct, setReviewsByProduct] =
    useState<Record<string, ProductReview[]>>(INITIAL_REVIEWS);
  const [lastOrder, setLastOrder] = useState<OrderConfirmation | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isChatMinimized, setIsChatMinimized] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = sessionStorage.getItem(CHAT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage errors
    }
    return [createWelcomeMessage()];
  });

  useEffect(() => {
    try {
      sessionStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(chatMessages.slice(-30)));
    } catch {
      // Ignore storage quota errors
    }
  }, [chatMessages]);

  const resetChat = () => {
    setChatMessages([createWelcomeMessage()]);
  };

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlist]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const navigate = (nextRoute: PageRoute, productId?: string) => {
    setRoute(nextRoute);
    if (productId) {
      setSelectedProductId(productId);
    }
    setIsSearchOpen(false);
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  const selectedProduct = useMemo(() => {
    if (!selectedProductId) return PRODUCTS[0];
    return PRODUCTS.find((p) => p.id === selectedProductId) ?? PRODUCTS[0];
  }, [selectedProductId]);

  const addToCartWithQuantity = (
    product: Product,
    size: number,
    colorName?: string,
    quantity = 1,
    openDrawer = true
  ) => {
    const chosenColor =
      product.colors.find((c) => c.name === colorName) ?? product.colors[0];
    const safeQty = Math.max(1, Math.min(20, Math.floor(quantity)));

    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) =>
          item.productId === product.id &&
          item.size === size &&
          item.colorName === chosenColor.name
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: Math.min(20, updated[existingIndex].quantity + safeQty),
        };
        return updated;
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          category: product.category,
          subcategory: product.subcategory,
          price: product.price,
          image: product.image,
          colorName: chosenColor.name,
          colorHex: chosenColor.hex,
          size,
          quantity: safeQty,
        },
      ];
    });

    showToast(`Added ${safeQty > 1 ? `${safeQty}× ` : ''}${product.name} (EU ${size}) to your bag`);
    if (openDrawer) {
      setIsCartOpen(true);
    }
  };

  const addToCart = (
    product: Product,
    size: number,
    colorName?: string,
    openDrawer = true
  ) => {
    addToCartWithQuantity(product, size, colorName, 1, openDrawer);
  };

  const setCartItemQuantity = (
    productId: string,
    size: number,
    colorName: string,
    quantity: number
  ) => {
    const safeQty = Math.floor(quantity);
    if (safeQty <= 0) {
      removeFromCart(productId, size, colorName);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId && item.size === size && item.colorName === colorName
          ? { ...item, quantity: Math.min(20, safeQty) }
          : item
      )
    );
  };

  const removeLastCartItem = () => {
    setCart((prev) => {
      if (prev.length === 0) return prev;
      const removed = prev[prev.length - 1];
      showToast(`Removed ${removed.name} (EU ${removed.size}) from your bag`);
      return prev.slice(0, -1);
    });
  };

  const removeFromCart = (productId: string, size: number, colorName: string) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          !(item.productId === productId && item.size === size && item.colorName === colorName)
      )
    );
  };

  const updateCartQuantity = (
    productId: string,
    size: number,
    colorName: string,
    delta: number
  ) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (
            item.productId === productId &&
            item.size === size &&
            item.colorName === colorName
          ) {
            const nextQty = item.quantity + delta;
            return nextQty > 0 ? { ...item, quantity: nextQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const clearCart = () => {
    setCart([]);
    setPromoCode('');
  };

  const toggleWishlist = (productId: string, preferredColor?: string) => {
    const product = PRODUCTS.find((p) => p.id === productId);
    setWishlist((prev) => {
      const exists = prev.some((w) => w.productId === productId);
      if (exists) {
        if (product) showToast(`Removed ${product.name} from wishlist`);
        return prev.filter((w) => w.productId !== productId);
      }
      if (product) showToast(`Saved ${product.name} to wishlist`);
      return [
        ...prev,
        {
          productId,
          preferredColor: preferredColor ?? product?.colors[0]?.name ?? 'Champagne',
          addedAt: new Date().toISOString(),
        },
      ];
    });
  };

  const isWishlisted = (productId: string) =>
    wishlist.some((item) => item.productId === productId);

  const applyPromoCode = (code: string) => {
    const normalized = code.trim().toUpperCase();
    if (normalized === 'ATELIER15' || normalized === 'PARURE15') {
      setPromoCode(normalized);
      return { valid: true, message: '15% Seasonal Privilege applied.' };
    }
    return { valid: false, message: 'Code not recognized. Try ATELIER15.' };
  };

  const clearPromoCode = () => setPromoCode('');

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const discountAmount = useMemo(() => {
    if (promoCode === 'ATELIER15' || promoCode === 'PARURE15') {
      return Math.round(subtotal * 0.15);
    }
    return 0;
  }, [promoCode, subtotal]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const wishlistCount = wishlist.length;
  const shippingThreshold = 350;

  const addProductReview = (
    productId: string,
    review: Omit<ProductReview, 'id' | 'date'>
  ) => {
    const newReview: ProductReview = {
      ...review,
      id: `rev-${Date.now()}`,
      date: 'November 2026',
    };
    setReviewsByProduct((prev) => ({
      ...prev,
      [productId]: [newReview, ...(prev[productId] ?? [])],
    }));
    showToast('Thank you for sharing your atelier review');
  };

  return (
    <BoutiqueContext.Provider
      value={{
        route,
        selectedProduct,
        selectedProductId,
        navigate,
        cart,
        wishlist,
        isCartOpen,
        isWishlistOpen,
        isSearchOpen,
        setIsCartOpen,
        setIsWishlistOpen,
        setIsSearchOpen,
        addToCart,
        addToCartWithQuantity,
        setCartItemQuantity,
        removeLastCartItem,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        toggleWishlist,
        isWishlisted,
        promoCode,
        applyPromoCode,
        clearPromoCode,
        subtotal,
        discountAmount,
        shippingThreshold,
        cartCount,
        wishlistCount,
        toastMessage,
        showToast,
        reviewsByProduct,
        addProductReview,
        lastOrder,
        setLastOrder,
        chatMessages,
        setChatMessages,
        isChatOpen,
        setIsChatOpen,
        isChatMinimized,
        setIsChatMinimized,
        resetChat,
      }}
    >
      {children}
    </BoutiqueContext.Provider>
  );
};

export const useBoutique = (): BoutiqueContextValue => {
  const ctx = useContext(BoutiqueContext);
  if (!ctx) {
    throw new Error('useBoutique must be used within BoutiqueProvider');
  }
  return ctx;
};
