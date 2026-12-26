import type { CartItem, OrderRecord, RegisteredUser } from '../types/store';

const KEYS = {
  users: 'kaya_users_v1',
  sessionEmail: 'kaya_session_v1',
  wishlist: 'kaya_wishlist_v1',
  orders: 'kaya_orders_v1',
  cart: 'kaya_cart_v1',
} as const;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export function loadUsers(): RegisteredUser[] {
  return readJson<RegisteredUser[]>(KEYS.users, []);
}

export function saveUsers(users: RegisteredUser[]): void {
  writeJson(KEYS.users, users);
}

export function loadSessionEmail(): string | null {
  try {
    return window.localStorage.getItem(KEYS.sessionEmail);
  } catch {
    return null;
  }
}

export function saveSessionEmail(email: string | null): void {
  try {
    if (email === null) {
      window.localStorage.removeItem(KEYS.sessionEmail);
    } else {
      window.localStorage.setItem(KEYS.sessionEmail, email);
    }
  } catch {
    // Ignore storage errors
  }
}

export function loadWishlist(): string[] {
  return readJson<string[]>(KEYS.wishlist, []);
}

export function saveWishlist(ids: string[]): void {
  writeJson(KEYS.wishlist, ids);
}

export function loadOrders(): OrderRecord[] {
  return readJson<OrderRecord[]>(KEYS.orders, []);
}

export function saveOrders(orders: OrderRecord[]): void {
  writeJson(KEYS.orders, orders);
}

export function loadCart(): CartItem[] {
  return readJson<CartItem[]>(KEYS.cart, []);
}

export function saveCart(items: CartItem[]): void {
  writeJson(KEYS.cart, items);
}
