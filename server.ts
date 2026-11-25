import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import {
  type Content,
  type FunctionDeclaration,
  GoogleGenAI,
  type Part,
  Type,
} from '@google/genai';
import { PRODUCTS } from './src/data/products.ts';
import type { Product } from './src/types/footwear.ts';

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';
const SHIPPING_THRESHOLD = 350;
const SHIPPING_FEE = 25;

interface IncomingChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

interface IncomingCartItem {
  productId: string;
  size: number;
  colorName: string;
  quantity: number;
}

interface IncomingSiteState {
  route?: string;
  selectedProductId?: string | null;
  promoCode?: string;
  cart?: IncomingCartItem[];
  wishlistProductIds?: string[];
}

export type ClientAction =
  | {
      type: 'navigate';
      page: 'home' | 'high-heels' | 'ballet-flats' | 'product' | 'checkout' | 'about' | 'contact';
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

interface WorkingCartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  colorName: string;
  size: number;
  quantity: number;
}

function resolveProduct(identifier?: string): Product | undefined {
  if (!identifier || typeof identifier !== 'string') return undefined;
  const normalized = identifier.trim().toLowerCase();
  return (
    PRODUCTS.find((p) => p.id.toLowerCase() === normalized) ||
    PRODUCTS.find((p) => p.slug.toLowerCase() === normalized) ||
    PRODUCTS.find((p) => p.name.toLowerCase() === normalized) ||
    PRODUCTS.find((p) => p.name.toLowerCase().includes(normalized))
  );
}

function summarizeProductForModel(product: Product) {
  const availableSizes = product.sizes.filter((s) => s.available).map((s) => s.size);
  const discountPercent =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;
  return {
    id: product.id,
    name: product.name,
    subtitle: product.subtitle,
    category: product.category,
    subcategory: product.subcategory,
    priceUSD: product.price,
    originalPriceUSD: product.originalPrice ?? null,
    discountPercent,
    heelLabel: product.heelLabel,
    rating: product.rating,
    reviewCount: product.reviewCount,
    origin: product.origin,
    colors: product.colors.map((c) => c.name),
    availableSizesEU: availableSizes,
    inStock: availableSizes.length > 0,
    isBestSeller: Boolean(product.isBestSeller),
    isNewArrival: Boolean(product.isNewArrival),
    description: product.description,
  };
}

function computeTotals(cart: WorkingCartItem[], promoCode: string) {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const normalizedPromo = promoCode.trim().toUpperCase();
  const hasPromo = normalizedPromo === 'ATELIER15' || normalizedPromo === 'PARURE15';
  const discount = hasPromo ? Math.round(subtotal * 0.15) : 0;
  const shipping = cart.length === 0 ? 0 : subtotal >= SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const total = Math.max(0, subtotal - discount + shipping);
  return {
    itemCount: cart.reduce((sum, item) => sum + item.quantity, 0),
    subtotalUSD: subtotal,
    promoCode: hasPromo ? normalizedPromo : '',
    discountUSD: discount,
    shippingUSD: shipping,
    freeShippingRemainingUSD: Math.max(0, SHIPPING_THRESHOLD - subtotal),
    totalUSD: total,
    items: cart.map((item) => ({
      productId: item.productId,
      name: item.name,
      colorName: item.colorName,
      sizeEU: item.size,
      quantity: item.quantity,
      unitPriceUSD: item.price,
      lineTotalUSD: item.price * item.quantity,
    })),
  };
}

const searchProductsDeclaration: FunctionDeclaration = {
  name: 'search_products',
  description:
    'Search and filter the Maison Haute Parure footwear catalog (High Heels & Ballet Flats). Call this whenever a customer asks about shoes, styles, prices, discounts, best sellers, new arrivals, colors, or sizes so real product cards appear in chat.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      query: {
        type: Type.STRING,
        description:
          'Optional search keywords (e.g. pearl, bow, crystal, velvet, satin, lace, party, bridal, office, mary jane, mule).',
      },
      category: {
        type: Type.STRING,
        description: "Filter by main category: 'high-heels' or 'ballet-flats'.",
      },
      subcategory: {
        type: Type.STRING,
        description:
          "Filter by subcategory: 'Stilettos', 'Pumps', 'Block Heels', 'Party Heels', 'Classic Ballet', 'Bow Flats', 'Pointed-Toe', or 'Everyday Flats'.",
      },
      color: {
        type: Type.STRING,
        description:
          "Filter by color name: e.g. 'Blush Rose', 'Ivory', 'Champagne', 'Gold', 'Noir', 'Espresso'.",
      },
      maxPrice: {
        type: Type.NUMBER,
        description: 'Maximum price in USD.',
      },
      minPrice: {
        type: Type.NUMBER,
        description: 'Minimum price in USD.',
      },
      size: {
        type: Type.NUMBER,
        description: 'Required available EU size (35 to 42).',
      },
      onlyBestSellers: {
        type: Type.BOOLEAN,
        description: 'Set true to show only best-selling silhouettes.',
      },
      onlyNewArrivals: {
        type: Type.BOOLEAN,
        description: 'Set true to show only new arrivals.',
      },
      onlyDiscounted: {
        type: Type.BOOLEAN,
        description: 'Set true to show only seasonal privilege / discounted items.',
      },
      sortBy: {
        type: Type.STRING,
        description: "Sort order: 'featured', 'price-asc', 'price-desc', or 'rating'.",
      },
      limit: {
        type: Type.NUMBER,
        description: 'Maximum number of products to return (1 to 6, default 4).',
      },
    },
  },
};

const getProductDetailsDeclaration: FunctionDeclaration = {
  name: 'get_product_details',
  description:
    'Fetch full details, materials, heel height, available EU sizes, colors, and pricing for a specific shoe by productId or name.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      productId: {
        type: Type.STRING,
        description: 'The product ID or exact product name.',
      },
    },
    required: ['productId'],
  },
};

const navigateToPageDeclaration: FunctionDeclaration = {
  name: 'navigate_to_page',
  description:
    'Navigate the storefront UI to a specific page or open a boutique drawer (home, high-heels, ballet-flats, product, checkout, about, contact).',
  parameters: {
    type: Type.OBJECT,
    properties: {
      page: {
        type: Type.STRING,
        description:
          "Target page route: 'home', 'high-heels', 'ballet-flats', 'product', 'checkout', 'about', or 'contact'.",
      },
      productId: {
        type: Type.STRING,
        description: "Required when page is 'product'. ID of the product to display.",
      },
      openDrawer: {
        type: Type.STRING,
        description: "Optional drawer to open: 'cart', 'wishlist', 'search', or 'none'.",
      },
    },
    required: ['page'],
  },
};

const addToCartDeclaration: FunctionDeclaration = {
  name: 'add_to_cart',
  description:
    'Add a shoe from the catalog to the customer shopping bag. Validates availability against real inventory.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      productId: {
        type: Type.STRING,
        description: 'Catalog product ID (or use the currently viewed selectedProductId when user says "this product").',
      },
      size: {
        type: Type.NUMBER,
        description: 'EU size between 35 and 42. If omitted, defaults to EU 38 or first available size.',
      },
      colorName: {
        type: Type.STRING,
        description: 'Optional color finish name from the product colors.',
      },
      quantity: {
        type: Type.NUMBER,
        description: 'Quantity to add (default 1, max 10).',
      },
    },
    required: ['productId'],
  },
};

const updateCartItemDeclaration: FunctionDeclaration = {
  name: 'update_cart_item',
  description:
    'Modify items already in the customer shopping bag: change quantity, increase, decrease, remove a specific item, remove the last added item, or clear the bag.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      action: {
        type: Type.STRING,
        description:
          "Mutation action: 'set_quantity', 'increase', 'decrease', 'remove', 'remove_last', or 'clear'.",
      },
      productId: {
        type: Type.STRING,
        description: 'Product ID to update (optional for remove_last/clear, or defaults to last item if omitted).',
      },
      size: {
        type: Type.NUMBER,
        description: 'Optional EU size of the cart item.',
      },
      colorName: {
        type: Type.STRING,
        description: 'Optional color name of the cart item.',
      },
      quantity: {
        type: Type.NUMBER,
        description: "Target quantity when action is 'set_quantity', or delta step for increase/decrease.",
      },
    },
    required: ['action'],
  },
};

const toggleWishlistDeclaration: FunctionDeclaration = {
  name: 'toggle_wishlist',
  description: 'Save or remove a shoe in the customer wishlist.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      productId: {
        type: Type.STRING,
        description: 'Catalog product ID to save/unsave.',
      },
      preferredColor: {
        type: Type.STRING,
        description: 'Optional preferred color finish.',
      },
    },
    required: ['productId'],
  },
};

const applyPromoCodeDeclaration: FunctionDeclaration = {
  name: 'apply_promo_code',
  description: 'Apply a boutique privilege promo code (e.g. ATELIER15 or PARURE15 for 15% off) to the bag.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      code: {
        type: Type.STRING,
        description: 'Promo code string.',
      },
    },
    required: ['code'],
  },
};

const getCartSummaryDeclaration: FunctionDeclaration = {
  name: 'get_cart_summary',
  description:
    'Retrieve the live shopping bag items, subtotal, privilege discount, white-glove delivery cost, and total amount, and render an interactive bag summary inside the chat.',
};

const CONCIERGE_TOOLS = [
  {
    functionDeclarations: [
      searchProductsDeclaration,
      getProductDetailsDeclaration,
      navigateToPageDeclaration,
      addToCartDeclaration,
      updateCartItemDeclaration,
      toggleWishlistDeclaration,
      applyPromoCodeDeclaration,
      getCartSummaryDeclaration,
    ],
  },
];

function sanitizeMessages(raw: unknown): IncomingChatMessage[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (m): m is IncomingChatMessage =>
        Boolean(m) &&
        typeof m === 'object' &&
        (m.role === 'user' || m.role === 'assistant') &&
        typeof m.text === 'string' &&
        m.text.trim().length > 0
    )
    .slice(-18)
    .map((m) => ({
      role: m.role,
      text: m.text.trim().slice(0, 2000),
    }));
}

function hydrateWorkingCart(rawState: IncomingSiteState | undefined): WorkingCartItem[] {
  if (!rawState || !Array.isArray(rawState.cart)) return [];
  const validItems: WorkingCartItem[] = [];
  for (const rawItem of rawState.cart.slice(0, 30)) {
    if (!rawItem || typeof rawItem !== 'object') continue;
    const product = resolveProduct(rawItem.productId);
    if (!product) continue;
    const size = Number(rawItem.size);
    const qty = Math.max(1, Math.min(20, Math.floor(Number(rawItem.quantity) || 1)));
    const matchedColor =
      product.colors.find(
        (c) => c.name.toLowerCase() === String(rawItem.colorName ?? '').toLowerCase()
      ) ?? product.colors[0];
    validItems.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      colorName: matchedColor.name,
      size: Number.isFinite(size) ? size : 38,
      quantity: qty,
    });
  }
  return validItems;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '512kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'maison-haute-parure-concierge' });
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured. Open Settings > Secrets in AI Studio and add your Gemini API key to activate the Maison Concierge.',
        code: 'MISSING_API_KEY',
      });
    }

    const messages = sanitizeMessages(req.body?.messages);
    if (messages.length === 0 || messages[messages.length - 1].role !== 'user') {
      return res.status(400).json({
        error: 'Please provide a valid user message.',
        code: 'INVALID_REQUEST',
      });
    }

    const siteState: IncomingSiteState =
      req.body?.siteState && typeof req.body.siteState === 'object' ? req.body.siteState : {};

    const workingCart = hydrateWorkingCart(siteState);
    let workingPromoCode =
      typeof siteState.promoCode === 'string' ? siteState.promoCode.trim().toUpperCase() : '';
    const workingWishlist = new Set<string>(
      Array.isArray(siteState.wishlistProductIds)
        ? siteState.wishlistProductIds.filter((id): id is string => typeof id === 'string')
        : []
    );

    const currentlyViewedProduct =
      typeof siteState.selectedProductId === 'string'
        ? resolveProduct(siteState.selectedProductId)
        : undefined;

    const actions: ClientAction[] = [];
    const recommendedProductsMap = new Map<string, Product>();
    let showCartSummary = false;

    const catalogIndexSummary = PRODUCTS.map(
      (p) =>
        `${p.id} | ${p.name} | ${p.category} (${p.subcategory}) | $${p.price}${
          p.originalPrice ? ` (was $${p.originalPrice})` : ''
        } | ${p.colors.map((c) => c.name).join(', ')}${p.isBestSeller ? ' | BestSeller' : ''}${
          p.isNewArrival ? ' | NewArrival' : ''
        }`
    ).join('\n');

    const cartSnapshot = computeTotals(workingCart, workingPromoCode);
    const systemInstruction = [
      'You are the Maison Haute Parure Personal Concierge — a warm, knowledgeable Parisian luxury women’s footwear stylist and full-website shopping assistant.',
      'Your store specializes exclusively in two collections: Elegant High Heels (Stilettos, Pumps, Block Heels, Party Heels) and Ballet Flats (Classic Ballet, Bow Flats, Pointed-Toe, Everyday Flats). All prices are in USD ($).',
      'LANGUAGE: Reply naturally in the same language the customer uses — Fluent English or Roman Urdu / Urdu / Hindi (e.g., if they ask in Roman Urdu like "High heels dikhao" or "cart mein add karo", reply warmly in polite Roman Urdu).',
      'WEBSITE CONTROL & TOOLS:',
      '- Always use tools to search products, inspect details, navigate pages, add/update/remove cart items, apply promo codes (privilege code ATELIER15 gives 15% off), toggle wishlist, or inspect bag totals. Never invent product names, prices, discounts, or sizes.',
      '- When a customer asks to see shoes, recommendations, best sellers, new arrivals, deals/discounts, or items under a budget, ALWAYS call search_products so visual product cards appear inside the chat.',
      '- When a customer says "this product", "add this to my cart", or "save this", refer to the currently viewed product in Live Storefront Context below (if on product page) or the most recently discussed product.',
      '- When a customer asks to "show my cart", "calculate my total", or asks about shipping/discounts on their bag, ALWAYS call get_cart_summary.',
      '- WHATSAPP CHECKOUT SAFETY: When the customer says "take me to checkout", "checkout", or wants to place an order, navigate to page="checkout" using navigate_to_page so they can review their order and enter delivery details for WhatsApp Checkout. NEVER claim an order has been placed automatically or without their confirmation.',
      '- Note on stock & sizes: All shoes use EU sizes 35–42. If a user omits size when adding to bag, add EU 38 (or first available) and politely mention which EU size and color finish was added, offering to switch sizes anytime.',
      '- Keep replies concise, refined, and helpful (2–4 short sentences unless summarizing bag items). Do not repeat raw JSON.',
      '',
      'LIVE STOREFRONT CONTEXT:',
      `- Current page route: ${typeof siteState.route === 'string' ? siteState.route : 'home'}`,
      currentlyViewedProduct && siteState.route === 'product'
        ? `- Currently viewing product: ${currentlyViewedProduct.id} ("${currentlyViewedProduct.name}", $${currentlyViewedProduct.price}, colors: ${currentlyViewedProduct.colors.map((c) => c.name).join(', ')})`
        : '- Currently viewing product: none selected on PDP',
      `- Active promo code: ${workingPromoCode || 'none'} (15% off code available: ATELIER15)`,
      `- Wishlist count: ${workingWishlist.size} (${Array.from(workingWishlist).join(', ') || 'empty'})`,
      `- Current bag (${cartSnapshot.itemCount} items, subtotal $${cartSnapshot.subtotalUSD}, total $${cartSnapshot.totalUSD}): ${
        cartSnapshot.items.length > 0
          ? cartSnapshot.items
              .map(
                (i) =>
                  `${i.quantity}x ${i.name} [${i.productId}] (${i.colorName}, EU ${i.sizeEU}, $${i.unitPriceUSD})`
              )
              .join('; ')
          : 'empty'
      }`,
      '',
      'AUTHORITATIVE CATALOG INDEX:',
      catalogIndexSummary,
    ].join('\n');

    const contents: Content[] = messages.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.text }],
    }));

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const executeToolCall = (name: string, args: Record<string, unknown>) => {
      switch (name) {
        case 'search_products': {
          const query = typeof args.query === 'string' ? args.query.trim().toLowerCase() : '';
          const category = typeof args.category === 'string' ? args.category.trim().toLowerCase() : '';
          const subcategory =
            typeof args.subcategory === 'string' ? args.subcategory.trim().toLowerCase() : '';
          const color = typeof args.color === 'string' ? args.color.trim().toLowerCase() : '';
          const maxPrice = typeof args.maxPrice === 'number' ? args.maxPrice : undefined;
          const minPrice = typeof args.minPrice === 'number' ? args.minPrice : undefined;
          const size = typeof args.size === 'number' ? args.size : undefined;
          const onlyBestSellers = Boolean(args.onlyBestSellers);
          const onlyNewArrivals = Boolean(args.onlyNewArrivals);
          const onlyDiscounted = Boolean(args.onlyDiscounted);
          const sortBy = typeof args.sortBy === 'string' ? args.sortBy : 'featured';
          const limit = Math.max(1, Math.min(6, Number(args.limit) || 4));

          let results = PRODUCTS.filter((p) => {
            if (category && p.category.toLowerCase() !== category) return false;
            if (subcategory && p.subcategory.toLowerCase() !== subcategory) return false;
            if (color && !p.colors.some((c) => c.name.toLowerCase().includes(color))) return false;
            if (maxPrice !== undefined && p.price > maxPrice) return false;
            if (minPrice !== undefined && p.price < minPrice) return false;
            if (size !== undefined && !p.sizes.some((s) => s.size === size && s.available)) {
              return false;
            }
            if (onlyBestSellers && !p.isBestSeller) return false;
            if (onlyNewArrivals && !p.isNewArrival) return false;
            if (onlyDiscounted && !(p.originalPrice && p.originalPrice > p.price)) return false;
            if (query) {
              const tokens = query.split(/\s+/).filter(Boolean);
              const haystack = [
                p.name,
                p.subtitle,
                p.category,
                p.subcategory,
                p.description,
                p.craftsmanshipNotes,
                p.origin,
                p.heelLabel,
                ...p.colors.map((c) => `${c.name} ${c.material}`),
              ]
                .join(' ')
                .toLowerCase();
              const matchesAll = tokens.every((t) => haystack.includes(t));
              if (!matchesAll) return false;
            }
            return true;
          });

          if (sortBy === 'price-asc') {
            results = [...results].sort((a, b) => a.price - b.price);
          } else if (sortBy === 'price-desc') {
            results = [...results].sort((a, b) => b.price - a.price);
          } else if (sortBy === 'rating') {
            results = [...results].sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
          }

          const sliced = results.slice(0, limit);
          for (const prod of sliced) {
            recommendedProductsMap.set(prod.id, prod);
          }

          return {
            totalMatches: results.length,
            returnedCount: sliced.length,
            products: sliced.map(summarizeProductForModel),
          };
        }

        case 'get_product_details': {
          const product = resolveProduct(typeof args.productId === 'string' ? args.productId : '');
          if (!product) {
            return { found: false, error: 'Product not found in catalog.' };
          }
          recommendedProductsMap.set(product.id, product);
          return {
            found: true,
            product: {
              ...summarizeProductForModel(product),
              craftsmanshipNotes: product.craftsmanshipNotes,
            },
          };
        }

        case 'navigate_to_page': {
          const validPages = [
            'home',
            'high-heels',
            'ballet-flats',
            'product',
            'checkout',
            'about',
            'contact',
          ] as const;
          const rawPage = typeof args.page === 'string' ? args.page.trim().toLowerCase() : 'home';
          const page = validPages.find((p) => p === rawPage) ?? 'home';
          const openDrawerRaw =
            typeof args.openDrawer === 'string' ? args.openDrawer.trim().toLowerCase() : 'none';
          const openDrawer =
            openDrawerRaw === 'cart' || openDrawerRaw === 'wishlist' || openDrawerRaw === 'search'
              ? openDrawerRaw
              : 'none';

          let resolvedId: string | undefined;
          if (page === 'product') {
            const prod = resolveProduct(
              typeof args.productId === 'string'
                ? args.productId
                : currentlyViewedProduct?.id
            );
            if (!prod) {
              return { navigated: false, error: 'Please specify a valid product to inspect.' };
            }
            resolvedId = prod.id;
            recommendedProductsMap.set(prod.id, prod);
          }

          actions.push({
            type: 'navigate',
            page,
            productId: resolvedId,
            openDrawer,
          });
          return {
            navigated: true,
            page,
            productId: resolvedId ?? null,
            openDrawer,
          };
        }

        case 'add_to_cart': {
          const prod = resolveProduct(
            typeof args.productId === 'string'
              ? args.productId
              : currentlyViewedProduct?.id
          );
          if (!prod) {
            return { added: false, error: 'Could not identify which shoe to add.' };
          }

          const availableSizes = prod.sizes.filter((s) => s.available).map((s) => s.size);
          if (availableSizes.length === 0) {
            return { added: false, error: `${prod.name} is currently out of stock.` };
          }

          let chosenSize = Number(args.size);
          if (!Number.isFinite(chosenSize)) {
            chosenSize = availableSizes.includes(38) ? 38 : availableSizes[0];
          } else if (!availableSizes.includes(chosenSize)) {
            return {
              added: false,
              error: `EU ${chosenSize} is sold out for ${prod.name}. Available EU sizes: ${availableSizes.join(', ')}.`,
            };
          }

          const rawColor = typeof args.colorName === 'string' ? args.colorName.trim().toLowerCase() : '';
          const chosenColor =
            (rawColor
              ? prod.colors.find(
                  (c) =>
                    c.name.toLowerCase() === rawColor || c.name.toLowerCase().includes(rawColor)
                )
              : undefined) ?? prod.colors[0];

          const quantity = Math.max(1, Math.min(10, Math.floor(Number(args.quantity) || 1)));

          const existingIdx = workingCart.findIndex(
            (i) =>
              i.productId === prod.id &&
              i.size === chosenSize &&
              i.colorName === chosenColor.name
          );
          if (existingIdx > -1) {
            workingCart[existingIdx].quantity = Math.min(
              20,
              workingCart[existingIdx].quantity + quantity
            );
          } else {
            workingCart.push({
              productId: prod.id,
              name: prod.name,
              price: prod.price,
              image: prod.image,
              colorName: chosenColor.name,
              size: chosenSize,
              quantity,
            });
          }

          actions.push({
            type: 'add_to_cart',
            productId: prod.id,
            size: chosenSize,
            colorName: chosenColor.name,
            quantity,
          });
          recommendedProductsMap.set(prod.id, prod);

          return {
            added: true,
            item: {
              productId: prod.id,
              name: prod.name,
              sizeEU: chosenSize,
              colorName: chosenColor.name,
              quantity,
              unitPriceUSD: prod.price,
            },
            cartSummary: computeTotals(workingCart, workingPromoCode),
          };
        }

        case 'update_cart_item': {
          const action = typeof args.action === 'string' ? args.action : '';
          if (workingCart.length === 0) {
            return { updated: false, error: 'Your shopping bag is currently empty.' };
          }

          if (action === 'clear') {
            workingCart.splice(0, workingCart.length);
            workingPromoCode = '';
            actions.push({ type: 'update_cart', action: 'clear' });
            showCartSummary = true;
            return { updated: true, message: 'Shopping bag cleared.', cartSummary: computeTotals(workingCart, workingPromoCode) };
          }

          if (action === 'remove_last') {
            const removed = workingCart.pop();
            actions.push({ type: 'update_cart', action: 'remove_last' });
            showCartSummary = true;
            return {
              updated: true,
              removedItem: removed ? `${removed.name} (EU ${removed.size})` : null,
              cartSummary: computeTotals(workingCart, workingPromoCode),
            };
          }

          const resolvedProd =
            typeof args.productId === 'string' ? resolveProduct(args.productId) : undefined;
          const targetIdx = resolvedProd
            ? workingCart.findIndex(
                (i) =>
                  i.productId === resolvedProd.id &&
                  (typeof args.size !== 'number' || i.size === args.size) &&
                  (typeof args.colorName !== 'string' ||
                    i.colorName.toLowerCase().includes(args.colorName.toLowerCase()))
              )
            : workingCart.length - 1;

          if (targetIdx === -1) {
            return { updated: false, error: 'That item was not found in your shopping bag.' };
          }

          const target = workingCart[targetIdx];
          if (action === 'remove') {
            workingCart.splice(targetIdx, 1);
            actions.push({
              type: 'update_cart',
              action: 'remove',
              productId: target.productId,
              size: target.size,
              colorName: target.colorName,
            });
          } else if (action === 'set_quantity') {
            const qty = Math.max(0, Math.min(20, Math.floor(Number(args.quantity) || 1)));
            if (qty <= 0) {
              workingCart.splice(targetIdx, 1);
              actions.push({
                type: 'update_cart',
                action: 'remove',
                productId: target.productId,
                size: target.size,
                colorName: target.colorName,
              });
            } else {
              target.quantity = qty;
              actions.push({
                type: 'update_cart',
                action: 'set_quantity',
                productId: target.productId,
                size: target.size,
                colorName: target.colorName,
                quantity: qty,
              });
            }
          } else if (action === 'increase') {
            const step = Math.max(1, Math.min(5, Math.floor(Number(args.quantity) || 1)));
            target.quantity = Math.min(20, target.quantity + step);
            actions.push({
              type: 'update_cart',
              action: 'set_quantity',
              productId: target.productId,
              size: target.size,
              colorName: target.colorName,
              quantity: target.quantity,
            });
          } else if (action === 'decrease') {
            const step = Math.max(1, Math.min(5, Math.floor(Number(args.quantity) || 1)));
            const nextQty = target.quantity - step;
            if (nextQty <= 0) {
              workingCart.splice(targetIdx, 1);
              actions.push({
                type: 'update_cart',
                action: 'remove',
                productId: target.productId,
                size: target.size,
                colorName: target.colorName,
              });
            } else {
              target.quantity = nextQty;
              actions.push({
                type: 'update_cart',
                action: 'set_quantity',
                productId: target.productId,
                size: target.size,
                colorName: target.colorName,
                quantity: nextQty,
              });
            }
          } else {
            return { updated: false, error: 'Unsupported cart action.' };
          }

          showCartSummary = true;
          return {
            updated: true,
            cartSummary: computeTotals(workingCart, workingPromoCode),
          };
        }

        case 'toggle_wishlist': {
          const prod = resolveProduct(
            typeof args.productId === 'string'
              ? args.productId
              : currentlyViewedProduct?.id
          );
          if (!prod) {
            return { toggled: false, error: 'Product not found.' };
          }
          const wasSaved = workingWishlist.has(prod.id);
          if (wasSaved) {
            workingWishlist.delete(prod.id);
          } else {
            workingWishlist.add(prod.id);
          }
          const preferredColor =
            typeof args.preferredColor === 'string' && args.preferredColor.trim()
              ? args.preferredColor.trim()
              : prod.colors[0].name;
          actions.push({
            type: 'toggle_wishlist',
            productId: prod.id,
            preferredColor,
          });
          recommendedProductsMap.set(prod.id, prod);
          return {
            toggled: true,
            saved: !wasSaved,
            productName: prod.name,
            wishlistCount: workingWishlist.size,
          };
        }

        case 'apply_promo_code': {
          const code = typeof args.code === 'string' ? args.code.trim().toUpperCase() : '';
          if (code === 'ATELIER15' || code === 'PARURE15') {
            workingPromoCode = code;
            actions.push({ type: 'apply_promo', code });
            showCartSummary = true;
            return {
              valid: true,
              message: `Privilege code ${code} applied for 15% off.`,
              cartSummary: computeTotals(workingCart, workingPromoCode),
            };
          }
          return {
            valid: false,
            message: 'Code not recognized. Try ATELIER15 for 15% seasonal privilege.',
          };
        }

        case 'get_cart_summary': {
          showCartSummary = true;
          return computeTotals(workingCart, workingPromoCode);
        }

        default:
          return { error: `Unknown tool: ${name}` };
      }
    };

    const callGeminiWithRetry = async (reqContents: Content[]) => {
      const maxAttempts = 2;
      for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        try {
          return await ai.models.generateContent({
            model: MODEL_NAME,
            contents: reqContents,
            config: {
              systemInstruction,
              tools: CONCIERGE_TOOLS,
            },
          });
        } catch (err: unknown) {
          const errStatus = (err as { status?: number })?.status;
          if (errStatus === 503 && attempt < maxAttempts) {
            await new Promise((resolve) => setTimeout(resolve, 750));
            continue;
          }
          throw err;
        }
      }
      throw new Error('Exhausted Gemini retry attempts');
    };

    try {
      let currentResponse = await callGeminiWithRetry(contents);

      const conversationContents: Content[] = [...contents];
      let iterations = 0;

      while (
        currentResponse.functionCalls &&
        currentResponse.functionCalls.length > 0 &&
        iterations < 5
      ) {
        iterations += 1;
        const modelContent = currentResponse.candidates?.[0]?.content;
        if (modelContent) {
          conversationContents.push(modelContent);
        }

        const functionResponseParts: Part[] = currentResponse.functionCalls.map((call) => {
          const result = executeToolCall(
            call.name ?? '',
            (call.args ?? {}) as Record<string, unknown>
          );
          return {
            functionResponse: {
              id: call.id,
              name: call.name ?? '',
              response: { result },
            },
          };
        });

        conversationContents.push({
          role: 'user',
          parts: functionResponseParts,
        });

        currentResponse = await callGeminiWithRetry(conversationContents);
      }

      const replyText =
        currentResponse.text?.trim() ||
        'I have updated your selection in the boutique. How else may I assist you today?';

      return res.json({
        reply: replyText,
        actions,
        products: Array.from(recommendedProductsMap.values()),
        showCartSummary,
      });
    } catch (error: unknown) {
      const errObj = error as { status?: number; code?: string | number; message?: string; name?: string };
      const status = typeof errObj?.status === 'number' ? errObj.status : 500;
      const msg = typeof errObj?.message === 'string' ? errObj.message : '';
      console.error('Gemini Concierge error:', status, errObj?.name, msg);

      if (status === 401 || status === 403 || msg.includes('API_KEY_INVALID') || msg.includes('API key')) {
        return res.status(403).json({
          error:
            'The Gemini API key could not be authorized. Please verify your GEMINI_API_KEY in AI Studio Settings > Secrets.',
          code: 'AUTH_ERROR',
        });
      }
      if (status === 429 || status === 503) {
        return res.status(status).json({
          error:
            'Our concierge is experiencing momentary high demand. Please try sending your message again in a few seconds.',
          code: status === 429 ? 'RATE_LIMIT' : 'HIGH_DEMAND',
        });
      }
      if (status >= 400 && status < 500) {
        return res.status(status).json({
          error: 'Could not process that request with the concierge right now. Please try rephrasing.',
          code: 'BAD_UPSTREAM_REQUEST',
        });
      }
      return res.status(502).json({
        error: 'Unable to reach the concierge service right now. Please try again shortly.',
        code: 'UPSTREAM_ERROR',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Maison Haute Parure server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
