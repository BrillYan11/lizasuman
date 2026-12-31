import type { CartItem, DeliveryDetails, OrderItemRecord, OrderStatus, Product } from './types';

export function addToCart(items: CartItem[], product: Product): CartItem[] {
  if (product.stock_quantity <= 0) return items;
  const existing = items.find((i) => i.product.id === product.id);
  if (!existing) {
    return [...items, { product, quantity: 1 }];
  }
  const nextQty = Math.min(existing.quantity + 1, product.stock_quantity);
  return items.map((i) =>
    i.product.id === product.id ? { ...i, quantity: nextQty } : i
  );
}

export function updateCartQuantity(
  items: CartItem[],
  productId: string,
  delta: number
): CartItem[] {
  return items
    .map((item) => {
      if (item.product.id !== productId) return item;
      const next = Math.min(item.quantity + delta, item.product.stock_quantity);
      return { ...item, quantity: next };
    })
    .filter((item) => item.quantity > 0);
}

export function removeFromCart(items: CartItem[], productId: string): CartItem[] {
  return items.filter((item) => item.product.id !== productId);
}

export function calculateCartTotal(items: CartItem[]): number {
  const sum = items.reduce(
    (acc, item) => acc + Number(item.product.price) * item.quantity,
    0
  );
  return Math.round(sum * 100) / 100;
}

export function countCartItems(items: CartItem[]): number {
  return items.reduce((acc, item) => acc + item.quantity, 0);
}

export function validateDeliveryDetails(details: DeliveryDetails): string | null {
  if (!details.address || details.address.trim().length < 5) {
    return 'Delivery address must be at least 5 characters.';
  }
  const phoneDigits = (details.phone ?? '').replace(/\D/g, '');
  if (phoneDigits.length < 7) {
    return 'Valid contact phone number is required.';
  }
  if (
    details.lat != null &&
    (Number.isNaN(details.lat) || details.lat < -90 || details.lat > 90)
  ) {
    return 'Latitude must be between -90 and 90.';
  }
  if (
    details.lng != null &&
    (Number.isNaN(details.lng) || details.lng < -180 || details.lng > 180)
  ) {
    return 'Longitude must be between -180 and 180.';
  }
  return null;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateAuthInput(input: {
  mode: 'signin' | 'signup';
  email: string;
  password: string;
  fullName?: string;
  phone?: string;
}): string | null {
  const email = input.email.trim();
  if (!EMAIL_RE.test(email)) {
    return 'Please enter a valid email address.';
  }
  if (!input.password || input.password.length < 6) {
    return 'Password must be at least 6 characters.';
  }
  if (input.mode === 'signup') {
    if (!input.fullName || input.fullName.trim().length < 2) {
      return 'Full name must be at least 2 characters.';
    }
    if (input.phone && input.phone.trim().length > 0) {
      const digits = input.phone.replace(/\D/g, '');
      if (digits.length < 7) {
        return 'Phone number must have at least 7 digits.';
      }
    }
  }
  return null;
}

export function validateProductInput(input: {
  name: string;
  price: number;
  stock: number;
}): string | null {
  if (!input.name.trim() || input.name.trim().length < 2) {
    return 'Product name must be at least 2 characters.';
  }
  if (Number.isNaN(input.price) || input.price <= 0) {
    return 'Price must be a positive number.';
  }
  if (Number.isNaN(input.stock) || input.stock < 0 || !Number.isInteger(input.stock)) {
    return 'Stock must be a whole number (0 or more).';
  }
  return null;
}

// ponytail: client-side honeypot + submit cooldown; add Turnstile/hCaptcha if bot volume grows
export function checkSpamGuard(
  honeypot: string,
  lastSubmitAt: number,
  now: number,
  cooldownMs = 2500
): string | null {
  if (honeypot.trim().length > 0) {
    return 'Submission rejected.';
  }
  if (lastSubmitAt > 0 && now - lastSubmitAt < cooldownMs) {
    return 'Please wait a moment before submitting again.';
  }
  return null;
}

export function getStaffNavAccess(role?: string | null): {
  showDelivery: boolean;
  showVendor: boolean;
} {
  return {
    showDelivery: role === 'delivery' || role === 'vendor',
    showVendor: role === 'vendor',
  };
}

export function buildOrderPayload(
  customerId: string,
  items: CartItem[],
  details: DeliveryDetails
): {
  order: {
    customer_id: string;
    status: OrderStatus;
    total_price: number;
    delivery_address: string;
    delivery_lat: number | null;
    delivery_lng: number | null;
  };
  items: OrderItemRecord[];
} {
  if (!customerId) throw new Error('Customer must be signed in to place an order.');
  if (items.length === 0) throw new Error('Cart is empty.');
  const validationError = validateDeliveryDetails(details);
  if (validationError) throw new Error(validationError);

  return {
    order: {
      customer_id: customerId,
      status: 'pending',
      total_price: calculateCartTotal(items),
      delivery_address: details.address.trim(),
      delivery_lat: details.lat ?? null,
      delivery_lng: details.lng ?? null,
    },
    items: items.map((i) => ({
      product_id: i.product.id,
      quantity: i.quantity,
      price: Number(i.product.price),
    })),
  };
}

const STATUS_FLOW: OrderStatus[] = ['pending', 'confirmed', 'delivering', 'delivered'];

export function nextOrderStatus(current: OrderStatus): OrderStatus | null {
  const idx = STATUS_FLOW.indexOf(current);
  if (idx === -1 || idx >= STATUS_FLOW.length - 1) return null;
  return STATUS_FLOW[idx + 1];
}
