import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiServiceService } from '../../authService/api-service.service';
import { Product, ShopService, Variant } from '../../core/services/shop.service';
import { SizePickerComponent } from '../size-picker/size-picker.component';
import { FlyToCartService } from '../../core/services/fly-to-cart.service';
import { errorText } from '../../core/error-text';
import { ToastService } from '../../core/services/toast.service';

export type { Product } from '../../core/services/shop.service';
import { MoneyPipe } from '../../shared/money.pipe';

@Component({
  selector: 'app-product',
  standalone: true,
  imports: [CommonModule, MoneyPipe, FormsModule, RouterLink, SizePickerComponent],
  templateUrl: './product.component.html',
  styleUrl: './product.component.scss',
  host: { '(document:keydown.escape)': 'quickView = null' }
})
export class ProductComponent implements OnInit {
  private apiService = inject(ApiServiceService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toast = inject(ToastService);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  shop = inject(ShopService);
  private flyer = inject(FlyToCartService);

  products: Product[] = [];
  loading: boolean = true;
  error: string = '';
  downloadingId: number | null = null;
addingToCartId: number | null = null; 
  quickView: Product | null = null;
  size: Variant | null = null;
  sizeError = false;

  // Filters
  search = '';
  category = '';
  sort: 'featured' | 'low' | 'high' | 'new' = 'featured';

  ngOnInit(): void {
    this.route.queryParamMap.subscribe(params => {
      this.search = params.get('q') ?? '';
      this.category = params.get('category') ?? '';
    });
    // Products are always loaded in the browser, so a pre-rendered page never shows old stock
    if (this.isBrowser) this.fetchProducts();
  }

  get categories(): string[] {
    const names = this.products.map(p => p.category_name).filter((c): c is string => !!c);
    return [...new Set(names)].sort();
  }

  get visibleProducts(): Product[] {
    const words = this.search.toLowerCase().split(/\s+/).filter(Boolean);
    const list = this.products.filter(p => {
      const text = `${p.name} ${p.description ?? ''} ${p.category_name ?? ''}`.toLowerCase();
      return words.every(w => text.includes(w)) && (!this.category || this.sameCategory(p.category_name, this.category));
    });
    switch (this.sort) {
      case 'low':  return list.sort((a, b) => a.price - b.price);
      case 'high': return list.sort((a, b) => b.price - a.price);
      case 'new':  return list.sort((a, b) => b.product_id - a.product_id);
      default:     return list;
    }
  }

  /** "Saree" and "sarees" count as the same category */
  sameCategory(a = '', b = ''): boolean {
    const clean = (c: string) => c.trim().toLowerCase().replace(/s$/, '');
    return clean(a) === clean(b);
  }

  clearFilters(): void {
    this.search = '';
    this.category = '';
    this.router.navigate(['/products']);
  }

  fetchProducts(): void {
    this.loading = true;
    this.error = '';
    this.apiService.getProducts().subscribe({
      next: (data) => {
        this.products = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to fetch products:', err);
        this.error = errorText(err, 'Failed to load products');
        this.loading = false;
      }
    });
  }

getImageUrl(filename: string): string {
  return this.apiService.imageUrl(filename);
}

  downloadImage(product: Product): void {
  if (!product.image || this.downloadingId === product.product_id) return;

  this.downloadingId = product.product_id;
  const filename = product.image;  // already just the filename like "1779791682381_photo..."

  this.apiService.downloadImage(filename).subscribe({
    next: (blob) => {
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename.startsWith('http') ? `${product.name}.jpg` : filename;
      link.click();
      window.URL.revokeObjectURL(url);
      this.downloadingId = null;
    },
    error: (err) => {
      console.error('Download failed:', err);
      this.toast.error('Could not save the image. Please try again.');
      this.downloadingId = null;
    }
  });
}
  openQuickView(product: Product): void {
    const sizes = this.shop.inStock(product);
    this.quickView = product;
    this.size = sizes.length === 1 ? sizes[0] : null;
    this.sizeError = false;
  }

  /** From a card: one size goes straight in, several open Quick View to choose */
  quickAdd(product: Product): void {
    this.openQuickView(product);
    if (this.size && this.shop.user()) {
      this.quickView = null;
      this.addToCart(product);
    }
  }

 addToCart(product: Product): void {
    if (!this.shop.user()) {
      this.toast.error('Please login first', { label: 'Sign in', path: '/login' });
      return;
    }

    if (!this.size) {
      this.sizeError = true;
      return;
    }

    if (this.addingToCartId === product.product_id) return;
    this.addingToCartId = product.product_id;

    this.shop.addToCart(this.size.variant_id, 1).subscribe({
      next: () => {
        this.toast.show(`${product.name} added to cart`, 'ok', { label: 'View cart', path: '/cart' });
        this.flyer.fly(this.getImageUrl(product.image));
        this.quickView = null;
        this.addingToCartId = null;
      },
      error: (err) => {
        console.error('❌ Cart error:', err);
        this.toast.error(err.error?.message || 'Could not add this to your cart. Please try again.');
        this.addingToCartId = null;
      }
    });
  }
  trackById(_: number, item: Product): number {
    return item.product_id;
  }
}
