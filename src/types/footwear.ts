export type ShoeCategory = 'high-heels' | 'ballet-flats';

export type HeelSubcategory = 'Stilettos' | 'Pumps' | 'Block Heels' | 'Party Heels';
export type FlatSubcategory = 'Classic Ballet' | 'Bow Flats' | 'Pointed-Toe' | 'Everyday Flats';
export type ShoeSubcategory = HeelSubcategory | FlatSubcategory;

export interface ColorOption {
  name: string;
  hex: string;
  material: string;
}

export interface ProductReview {
  id: string;
  author: string;
  location: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  verifiedSize: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: ShoeCategory;
  subcategory: ShoeSubcategory;
  price: number;
  originalPrice?: number;
  image: string;
  gallery: string[];
  heelHeightMm: number;
  heelLabel: string;
  description: string;
  craftsmanshipNotes: string;
  origin: string;
  colors: ColorOption[];
  sizes: { size: number; available: boolean }[];
  rating: number;
  reviewCount: number;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  badgeText?: string;
}

export interface CartItem {
  productId: string;
  name: string;
  category: ShoeCategory;
  subcategory: ShoeSubcategory;
  price: number;
  image: string;
  colorName: string;
  colorHex: string;
  size: number;
  quantity: number;
}

export interface WishlistItem {
  productId: string;
  preferredColor: string;
  addedAt: string;
}

export type PageRoute =
  | 'home'
  | 'high-heels'
  | 'ballet-flats'
  | 'product'
  | 'checkout'
  | 'about'
  | 'contact';

export interface OrderConfirmation {
  orderNumber: string;
  date: string;
  customerName: string;
  email: string;
  shippingAddress: string;
  paymentMethod: 'card' | 'cod';
  deliveryMethod: 'standard' | 'express';
  items: CartItem[];
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
}

export type ChatClientAction =
  | {
      type: 'navigate';
      page: PageRoute;
      productId?: string;
      openDrawer?: 'cart' | 'wishlist' | 'search' | 'none';
    }
  | {
      type: 'add_to_cart';
      productId: string;
      size: number;
      colorName: string;
      quantity: number;
    }
  | {
      type: 'update_cart';
      action: 'set_quantity' | 'increase' | 'decrease' | 'remove' | 'remove_last' | 'clear';
      productId?: string;
      size?: number;
      colorName?: string;
      quantity?: number;
    }
  | {
      type: 'toggle_wishlist';
      productId: string;
      preferredColor?: string;
    }
  | {
      type: 'apply_promo';
      code: string;
    };

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  products?: Product[];
  showCartSummary?: boolean;
  actions?: ChatClientAction[];
  isError?: boolean;
  createdAt: string;
}

