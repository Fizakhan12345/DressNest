import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable, catchError, forkJoin, of, switchMap, tap } from 'rxjs';
import { ToastService } from './toast.service';
import { ApiServiceService } from '../../authService/api-service.service';

export interface Variant {
  variant_id: number;
  size: string | null;
  color?: string | null;
  stock_qty: number;
}

export interface Product {
  product_id: number;
  name: string;
  image: string;
  price: number;
  oldPrice?: number;
  badge?: string;
  description?: string;
  category_name?: string;
  images?: string[];
  variants?: Variant[];
}

export interface CartItem {
  id: number;           // variant_id: one size of one product
  productId: number;
  title: string;
  image: string;
  price: number;        // unit price
  qty: number;
  size?: string;
  stock: number;
}

export interface Address {
  name: string; email: string; phone: string; pincode: string;
  address1: string; address2: string; city: string; state: string; country: string;
}

export interface Order {
  order_id: number;
  status: 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled' | 'return_requested' | 'returned';
  total: number;
  shipping_fee: number;
  created_at: string;
  ship_method?: string;
  courier?: string | null; tracking_no?: string | null; tracking_url?: string | null;
  cancel_reason?: string | null; return_reason?: string | null; admin_note?: string | null;
  can_cancel?: boolean; can_return?: boolean;  // decided by the backend
  name?: string; phone?: string; address1?: string; address2?: string; city?: string; state?: string; pincode?: string; country?: string;
  items: { product_id: number; name: string; image: string; size: string | null; price: number; quantity: number }[];
}

export const STATUS_TEXT: Record<Order['status'], string> = {
  pending: 'Placed', paid: 'Paid', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled',
  return_requested: 'Return requested', returned: 'Returned',
};

/** Signed-in user, cart, wishlist and orders, shared by every page. Everything is saved on the backend. */
@Injectable({ providedIn: 'root' })
export class ShopService {
  private api = inject(ApiServiceService);
  private toast = inject(ToastService);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly user = signal<any>(null);
  readonly cart = signal<CartItem[]>([]);
  readonly cartLoading = signal(true);
  readonly wishlist = signal<Product[]>([]);
  readonly orders = signal<Order[]>([]);

  readonly cartCount = computed(() => this.cart().reduce((n, i) => n + i.qty, 0));
  readonly cartTotal = computed(() => this.cart().reduce((sum, i) => sum + i.price * i.qty, 0));

  /** Called on start-up and again after signing in or out */
  load() {
    this.user.set(this.read<any>('user', null));
    this.cart.set([]);
    this.orders.set([]);
    if (!this.user()) {
      this.cartLoading.set(false);
      this.wishlist.set(this.read('wishlist_guest', []));
      return;
    }
    this.cartLoading.set(true);
    this.api.getCart().subscribe({
      next: rows => { this.setCart(rows); this.cartLoading.set(false); },
      error: () => this.cartLoading.set(false),
    });
    this.loadWishlist();
  }

  private loadWishlist() {
    this.api.getWishlist().subscribe({ next: list => this.wishlist.set(list), error: () => {} });
  }

  /** After signing in: move what was saved to the wishlist as a guest into the account */
  signedIn() {
    const guest = this.read<Product[]>('wishlist_guest', []);
    if (this.isBrowser) localStorage.removeItem('wishlist_guest');
    this.load();
    if (!guest.length) return;
    // Save them first and only then read the list, otherwise an older answer could hide them
    forkJoin(guest.map(p => this.api.addToWishlist(p.product_id).pipe(catchError(() => of(null)))))
      .subscribe(() => this.loadWishlist());
  }

  signOut() {
    if (!this.isBrowser) return;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.load();
  }

  // ── Sizes ────────────────────────────────────
  inStock(product: Product): Variant[] {
    return (product.variants ?? []).filter(v => v.stock_qty > 0);
  }

  // ── Cart ─────────────────────────────────────
  addToCart(variantId: number, qty = 1): Observable<any> {
    return this.api.addToCart(this.user().user_id, variantId, qty).pipe(
      switchMap(() => this.api.getCart()),
      tap(rows => this.setCart(rows)),
    );
  }

  changeQty(variantId: number, qty: number): Observable<any> {
    return this.api.updateCartItem(variantId, qty).pipe(tap(rows => this.setCart(rows)));
  }

  removeFromCart(variantId: number): Observable<any> {
    return this.api.removeCartItem(variantId).pipe(tap(rows => this.setCart(rows)));
  }

  private setCart(rows: any[]) {
    this.cart.set(rows.map(r => ({
      id: r.variant_id, productId: r.product_id, title: r.name, image: r.image,
      price: Number(r.price), qty: r.quantity, size: r.size ?? undefined, stock: r.stock_qty,
    })));
  }

  // ── Wishlist ─────────────────────────────────
  isWished(id: number) {
    return this.wishlist().some(p => p.product_id === id);
  }

  toggleWish(product: Product) {
    const before = this.wishlist();
    const wished = this.isWished(product.product_id);
    const { variants, images, ...saved } = product;
    // Show it at once, and go back if the server refuses
    if (!wished) this.toast.show(`${product.name} saved`, 'ok', { label: 'View wishlist', path: '/wishlist' });
    this.wishlist.set(wished ? before.filter(p => p.product_id !== product.product_id) : [...before, saved]);

    if (!this.user()) {
      try { localStorage.setItem('wishlist_guest', JSON.stringify(this.wishlist())); } catch { /* storage blocked */ }
      return;
    }
    const call = wished ? this.api.removeFromWishlist(product.product_id) : this.api.addToWishlist(product.product_id);
    call.subscribe({ error: () => {
      this.wishlist.set(before);
      this.toast.error('Could not change your wishlist. Please try again.');
    } });
  }

  // ── Orders ───────────────────────────────────
  placeOrder(details: { address: Address; ship_method: string; pay_method: string }): Observable<any> {
    return this.api.placeOrder(details).pipe(tap(() => this.cart.set([])));
  }

  loadOrders(): Observable<Order[]> {
    return (this.user() ? this.api.getOrders() : of([])).pipe(tap(list => this.orders.set(list)));
  }

  // ── Profile ──────────────────────────────────
  saveProfile(profile: any): Observable<any> {
    return this.api.updateProfile(profile).pipe(tap(user => {
      localStorage.setItem('user', JSON.stringify(user));
      this.user.set(user);
    }));
  }

  private read<T>(key: string, fallback: T): T {
    if (!this.isBrowser) return fallback;
    try {
      return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback;
    } catch {
      return fallback;
    }
  }
}
