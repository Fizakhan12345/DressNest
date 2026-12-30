import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiServiceService } from '../../authService/api-service.service';
import { STATUS_TEXT } from '../../core/services/shop.service';
import { ToastService } from '../../core/services/toast.service';

const SIZES = ['XS', 'S', 'M', 'L', 'XL'];
import { MoneyPipe } from '../../shared/money.pipe';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, MoneyPipe, FormsModule, RouterLink],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.scss',
})
export class AdminDashboardComponent implements OnInit {
  api = inject(ApiServiceService);
  private toast = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  tab: 'orders' | 'products' | 'messages' = 'orders';
  statuses = Object.entries(STATUS_TEXT).map(([value, label]) => ({ value, label }));

  orders: any[] = [];
  products: any[] = [];
  messages: any[] = [];
  loading = true;

  ngOnInit() {
    if (!this.isBrowser) return;
    if (this.route.snapshot.queryParamMap.get('tab') === 'products') this.tab = 'products';
    this.api.adminOrders().subscribe({
      next: list => { this.orders = list; this.loading = false; },
      error: err => { this.loading = false; this.fail(err, 'Could not load the orders'); },
    });
    this.loadProducts();
    this.api.adminMessages().subscribe({ next: list => this.messages = list, error: err => this.fail(err, 'Could not load the messages') });
  }

  /** One "Qty" box for items without sizes, otherwise a box per size */
  private stockRows(variants: any[]) {
    const single = variants.find(v => v.size === null);
    if (single && (single.stock_qty > 0 || variants.length === 1)) return [{ size: null, stock: single.stock_qty }];
    return SIZES.map(size => ({ size, stock: variants.find(v => v.size === size)?.stock_qty ?? null }));
  }

  loadProducts() {
    this.api.getProducts().subscribe({
      next: (list: any[]) => this.products = list.map(p => ({
        ...p,
        sizes: this.stockRows(p.variants ?? []),
      })),
      error: err => this.fail(err, 'Could not load the products'),
    });
  }

  setStatus(order: any, select: HTMLSelectElement) {
    const status = select.value;
    if (status === 'cancelled' && !confirm(`Cancel order DN${order.order_id}? The pieces go back in stock and this cannot be undone.`)) {
      select.value = order.status;
      return;
    }
    this.api.adminSetStatus(order.order_id, status).subscribe({
      next: () => {
        order.status = status;
        this.toast.show(`Order DN${order.order_id} is now "${STATUS_TEXT[status as keyof typeof STATUS_TEXT]}"`);
        if (status === 'cancelled') this.loadProducts();
      },
      error: err => { select.value = order.status; this.fail(err, 'Could not change the status'); },
    });
  }

  saveStock(product: any) {
    const sizes = product.sizes.filter((s: any) => s.stock !== null && s.stock !== '');
    this.api.adminSetStock(product.product_id, sizes).subscribe({
      next: () => this.toast.show(`Stock saved for ${product.name}`),
      error: err => this.fail(err, 'Could not save the stock'),
    });
  }

  deleteProduct(product: any) {
    if (!confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    this.api.adminDeleteProduct(product.product_id).subscribe({
      next: () => {
        this.products = this.products.filter(p => p !== product);
        this.toast.show(`${product.name} deleted`);
      },
      error: err => this.fail(err, 'Could not delete the product'),
    });
  }

  signOut() {
    localStorage.removeItem('adminToken');
    this.router.navigate(['/admin/login']);
  }

  private fail(err: any, text: string) {
    if (err.status === 401 || err.status === 403) {
      if (!localStorage.getItem('adminToken')) return;
      this.toast.error('Your admin session has ended. Please log in again.');
      this.signOut();
      return;
    }
    this.toast.error(err.error?.message || text);
  }
}
