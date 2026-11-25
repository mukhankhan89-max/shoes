import { CartItem } from '../types/footwear';

/**
 * Single source of truth for the business WhatsApp number.
 * Use international format with country code and digits only (no "+", spaces, or dashes).
 * Example: '33142685590' for +33 1 42 68 55 90, or '923001234567' for +92 300 1234567.
 */
export const WHATSAPP_CONFIG = {
  businessNumber: '33142685590',
  displayNumber: '+33 1 42 68 55 90',
  businessName: 'Maison Haute Parure',
} as const;

export interface WhatsAppOrderPayload {
  fullName: string;
  phone: string;
  email?: string;
  address: string;
  city: string;
  postalCode?: string;
  notes?: string;
  deliveryMethod: 'standard' | 'express';
  items: CartItem[];
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  totalAmount: number;
  promoCode?: string;
}

export function buildWhatsAppOrderMessage(payload: WhatsAppOrderPayload): string {
  const totalQuantity = payload.items.reduce((sum, item) => sum + item.quantity, 0);

  const orderDetailsLines: string[] = [];
  if (payload.items.length === 1) {
    const item = payload.items[0];
    orderDetailsLines.push(
      `- Product Name: ${item.name} (${item.colorName}, EU ${item.size})`,
      `- Quantity: ${item.quantity}`,
      `- Unit Price: $${item.price.toLocaleString()}`
    );
  } else {
    payload.items.forEach((item, index) => {
      orderDetailsLines.push(
        `- Item ${index + 1}: ${item.name} (${item.colorName}, EU ${item.size}) × ${item.quantity} — $${item.price.toLocaleString()} each`
      );
    });
    orderDetailsLines.push(`- Total Quantity: ${totalQuantity}`);
  }

  if (payload.discountAmount > 0) {
    orderDetailsLines.push(
      `- Privilege Discount (${payload.promoCode || 'ATELIER15'}): -$${payload.discountAmount.toLocaleString()}`
    );
  }

  orderDetailsLines.push(
    `- Delivery (${payload.deliveryMethod === 'express' ? 'Express Courier' : 'White-Glove Standard'}): ${
      payload.shippingCost === 0 ? 'Complimentary' : `$${payload.shippingCost.toLocaleString()}`
    }`,
    `- Total Amount: $${payload.totalAmount.toLocaleString()}`
  );

  const lines = [
    'Hello! I would like to place an order.',
    '',
    'Customer Details:',
    `- Name: ${payload.fullName.trim()}`,
    `- Phone: ${payload.phone.trim()}`,
    `- Email: ${payload.email?.trim() ? payload.email.trim() : 'Not provided'}`,
    `- Address: ${payload.address.trim()}`,
    `- City: ${payload.city.trim()}`,
    ...(payload.postalCode?.trim() ? [`- Postal Code: ${payload.postalCode.trim()}`] : []),
    '',
    'Order Details:',
    ...orderDetailsLines,
    '',
    `Additional Notes: ${payload.notes?.trim() ? payload.notes.trim() : 'None'}`,
    '',
    'Thank you!',
  ];

  return lines.join('\n');
}

export function buildWhatsAppUrl(message: string): string {
  const cleanNumber = WHATSAPP_CONFIG.businessNumber.replace(/[^\d]/g, '');
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}
