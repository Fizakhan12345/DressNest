import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiServiceService } from '../../authService/api-service.service';
import { Product, ShopService, Variant } from '../../core/services/shop.service';
import { SizePickerComponent } from '../size-picker/size-picker.component';
import { FlyToCartService } from '../../core/services/fly-to-cart.service';
import { errorText } from '../../core/error-text';
import { ToastService } from '../../core/services/toast.service';
import { RevealDirective } from '../../shared/reveal.directive';
import { MoneyPipe } from '../../shared/money.pipe';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RevealDirective, MoneyPipe, RouterLink, SizePickerComponent],
  templateUrl: './product-detail.component.html',
})
export class ProductDetailComponent implements OnInit {
  api = inject(ApiServiceService);
  shop = inject(ShopService);
  private flyer = inject(FlyToCartService);
  private toast = inject(ToastService);
  private route = inject(ActivatedRoute);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private products: Product[] = [];
  product?: Product;
  related: Product[] = [];
  qty = 1;
  loading = true;
  error = '';
  adding = false;
  size: Variant | null = null;
  sizeError = false;
  photo = '';

  ngOnInit() {
    if (this.isBrowser) this.load();
    this.route.paramMap.subscribe(() => this.pick());
  }

  load() {
    this.loading = true;
    this.error = '';
    this.api.getProducts().subscribe({
      next: (data: Product[]) => {
        this.products = data;
        this.loading = false;
        this.pick();
      },
      error: (err) => {
        this.error = errorText(err, 'Failed to load this product');
        this.loading = false;
      },
    });
  }

  private pick() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.qty = 1;
    this.product = this.products.find(p => p.product_id === id);
    const sizes = this.product ? this.shop.inStock(this.product) : [];
    this.size = sizes.length === 1 ? sizes[0] : null;
    this.sizeError = false;
    this.photo = this.product?.image ?? '';
    const others = this.products.filter(p => p.product_id !== id);
    const same = others.filter(p => p.category_name === this.product?.category_name);
    this.related = (same.length ? same : others).slice(0, 4);
  }

  chooseSize(size: Variant) {
    this.size = size;
    this.sizeError = false;
    this.qty = Math.min(this.qty, size.stock_qty);
  }

  addToCart(product: Product) {
    if (!this.shop.user()) {
      this.toast.error('Please login first', { label: 'Sign in', path: '/login' });
      return;
    }
    if (!this.size) {
      this.sizeError = true;
      return;
    }
    this.adding = true;
    this.shop.addToCart(this.size.variant_id, this.qty).subscribe({
      next: () => {
        this.toast.show(`${product.name} added to cart`, 'ok', { label: 'View cart', path: '/cart' });
        this.flyer.fly(this.api.imageUrl(this.photo));
        this.adding = false;
      },
      error: (err) => {
        this.toast.error(err.error?.message || 'Could not add this to your cart. Please try again.');
        this.adding = false;
      },
    });
  }
}
