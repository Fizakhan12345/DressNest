import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable, tap } from 'rxjs';
import { ApiServiceService } from '../../authService/api-service.service';

export interface Product {
  product_id: number;
  name: string;
  image: string;
  price: number;
  oldPrice?: number;
  badge?: string;
  description?: string;
  category_name?: string;
}

export interface CartItem {
  id: number;
  title: string;
  image: string;
  price: number;   // unit price
  qty: number;
  size?: string;
}

export interface Address {
  name: string; email: string; phone: string; pincode: string;
  address1: string; address2: string; city: string; state: string; country: string;
}

export interface Order {
  id: string;
  userId: string;
  placedAt: string;
  status: string;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
  shipMethod: string;
  payMethod: string;
  address: Address;
}

/**
 * Signed-in user, cart, wishlist and orders, shared by every page.
 *
 * Adding to the cart goes through the existing POST /cart/add endpoint. Everything else is kept
 * in this browser's localStorage, one set per user, because the frontend has no endpoint for it yet.
 */
@Injectable({ providedIn: 'root' })
export class ShopService {
  private api = inject(ApiServiceService);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly user = signal<any>(null);
  readonly cart = signal<CartItem[]>([]);
  readonly wishlist = signal<Product[]>([]);
  private allOrders = signal<Order[]>([]);

  readonly cartCount = computed(() => this.cart().reduce((n, i) => n + i.qty, 0));
  readonly cartTotal = computed(() => this.cart().reduce((sum, i) => sum + i.price * i.qty, 0));
  readonly orders = computed(() => {
    const owner = this.owner();
    return this.allOrders().filter(o => o.userId === owner);
  });
  private readonly owner = computed(() => String(this.user()?.user_id ?? 'guest'));

  /** Read the saved state. Called on start-up and again after signing in or out. */
  load() {
    this.user.set(this.read<any>('user', null));
    this.cart.set(this.read(`cart_${this.owner()}`, []));
    this.wishlist.set(this.read(`wishlist_${this.owner()}`, []));
    this.allOrders.set(this.read('orders', []));
  }

  /** After signing in: keep whatever was saved to the wishlist as a guest. */
  signedIn() {
    const guest = this.read<Product[]>('wishlist_guest', []);
    this.load();
    const missing = guest.filter(g => !this.wishlist().some(w => w.product_id === g.product_id));
    if (missing.length) this.saveWishlist([...this.wishlist(), ...missing]);
    if (this.isBrowser) localStorage.removeItem('wishlist_guest');
  }

  signOut() {
    if (!this.isBrowser) return;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.load();
  }

  // ── Cart ─────────────────────────────────────
  addToCart(product: Product, qty = 1): Observable<any> {
    return this.api.addToCart(this.user().user_id, product.product_id, qty).pipe(
      tap(() => {
        const cart = this.cart();
        const found = cart.some(i => i.id === product.product_id);
        this.saveCart(found
          ? cart.map(i => i.id === product.product_id ? { ...i, qty: i.qty + qty } : i)
          : [...cart, {
              id: product.product_id, title: product.name, image: product.image,
              price: Number(product.price), qty,
            }]);
      })
    );
  }

  saveCart(cart: CartItem[]) {
    this.cart.set(cart);
    this.write(`cart_${this.owner()}`, cart);
  }

  // ── Wishlist ─────────────────────────────────
  isWished(id: number) {
    return this.wishlist().some(p => p.product_id === id);
  }

  toggleWish(product: Product) {
    this.saveWishlist(this.isWished(product.product_id)
      ? this.wishlist().filter(p => p.product_id !== product.product_id)
      : [...this.wishlist(), product]);
  }

  private saveWishlist(list: Product[]) {
    this.wishlist.set(list);
    this.write(`wishlist_${this.owner()}`, list);
  }

  // ── Orders ───────────────────────────────────
  // TODO: send the order to the backend here once an orders endpoint exists.
  placeOrder(details: Pick<Order, 'shipping' | 'shipMethod' | 'payMethod' | 'address'>): Order {
    const order: Order = {
      ...details,
      id: 'DN' + Date.now().toString(36).toUpperCase(),
      userId: this.owner(),
      placedAt: new Date().toISOString(),
      status: 'Placed',
      items: this.cart(),
      subtotal: this.cartTotal(),
      total: this.cartTotal() + details.shipping,
    };
    this.allOrders.update(list => [order, ...list]);
    this.write('orders', this.allOrders());
    this.saveCart([]);
    return order;
  }

  findOrder(orderNumber: string, emailOrPhone: string): Order | undefined {
    const digits = (s: string) => s.replace(/\D/g, '').slice(-10);
    const id = orderNumber.trim().toUpperCase().replace(/^#/, '');
    const contact = emailOrPhone.trim().toLowerCase();
    return this.allOrders().find(o => o.id === id && (
      o.address.email.trim().toLowerCase() === contact ||
      (digits(contact).length === 10 && digits(o.address.phone) === digits(contact))
    ));
  }

  // ── Profile details ──────────────────────────
  readProfile() { return this.read<any>(`profile_${this.owner()}`, {}); }
  saveProfile(profile: any) { this.write(`profile_${this.owner()}`, profile); }

  // ── Storage helpers (safe during server rendering) ──
  private read<T>(key: string, fallback: T): T {
    if (!this.isBrowser) return fallback;
    try {
      return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback;
    } catch {
      return fallback;
    }
  }

  private write(key: string, value: unknown) {
    if (!this.isBrowser) return;
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full or blocked */ }
  }
}
