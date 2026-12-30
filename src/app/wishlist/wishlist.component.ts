import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiServiceService } from '../authService/api-service.service';
import { errorText } from '../core/error-text';
import { FlyToCartService } from '../core/services/fly-to-cart.service';
import { Product, ShopService, Variant } from '../core/services/shop.service';
import { ToastService } from '../core/services/toast.service';
import { SizePickerComponent } from '../product/size-picker/size-picker.component';
import { MoneyPipe } from '../shared/money.pipe';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [CommonModule, MoneyPipe, RouterLink, SizePickerComponent],
  templateUrl: './wishlist.component.html',
  styleUrl: './wishlist.component.scss',
})
export class WishlistComponent implements OnInit {
  shop = inject(ShopService);
  api = inject(ApiServiceService);
  private toast = inject(ToastService);
  private flyer = inject(FlyToCartService);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  /** Today's price, sizes and stock by product id; the wishlist itself only remembers which products */
  private live = new Map<number, Product>();
  ready = false;

  leavingId: number | null = null;  // card that is fading out
  choosingId: number | null = null; // card that shows its sizes
  addingId: number | null = null;

  ngOnInit() {
    if (!this.isBrowser) return;
    this.api.getProducts().subscribe({
      next: (list: Product[]) => {
        this.live = new Map(list.map(p => [p.product_id, p]));
        this.ready = true;
      },
      error: err => this.toast.error(errorText(err, 'Could not load sizes and stock')),
    });
  }

  /** Newest saved first */
  get items(): Product[] {
    return [...this.shop.wishlist()].reverse().map(w => this.live.get(w.product_id) ?? w);
  }

  isGone(p: Product) { return this.ready && !this.live.has(p.product_id); }
  isSoldOut(p: Product) { return this.ready && !this.shop.inStock(p).length; }

  remove(p: Product) {
    if (this.leavingId) return;
    this.leavingId = p.product_id;
    setTimeout(() => {
      this.shop.toggleWish(p);
      this.leavingId = null;
    }, 280);
  }

  add(p: Product, size?: Variant) {
    if (!this.shop.user()) {
      this.toast.error('Please login first', { label: 'Sign in', path: '/login' });
      return;
    }
    const sizes = this.shop.inStock(p);
    const chosen = size ?? (sizes.length === 1 ? sizes[0] : null);
    if (!chosen) {
      this.choosingId = this.choosingId === p.product_id ? null : p.product_id;
      return;
    }
    if (this.addingId) return;
    this.addingId = p.product_id;
    this.shop.addToCart(chosen.variant_id).subscribe({
      next: () => {
        this.addingId = this.choosingId = null;
        this.flyer.fly(this.api.imageUrl(p.image));
        this.toast.show(`${p.name} added to cart`, 'ok', { label: 'View cart', path: '/cart' });
      },
      error: err => {
        this.addingId = null;
        this.toast.error(errorText(err, 'Could not add this to your cart. Please try again.'));
      },
    });
  }

  byId = (_: number, p: Product) => p.product_id;
}
