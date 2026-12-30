import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiServiceService } from '../../authService/api-service.service';
import { ToastService } from '../../core/services/toast.service';
import { AdminSession } from '../admin-session.service';
import { AdminCategoriesComponent } from '../categories/admin-categories.component';
import { AdminCustomersComponent } from '../customers/admin-customers.component';
import { AdminOrdersComponent } from '../orders/admin-orders.component';
import { AdminOverviewComponent } from '../overview/admin-overview.component';
import { AdminPagesComponent } from '../pages/admin-pages.component';

const SIZES = ['XS', 'S', 'M', 'L', 'XL'];
import { MoneyPipe } from '../../shared/money.pipe';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, MoneyPipe, FormsModule, RouterLink, AdminOverviewComponent, AdminOrdersComponent, AdminCategoriesComponent, AdminCustomersComponent, AdminPagesComponent],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.scss',
})
export class AdminDashboardComponent implements OnInit {
  api = inject(ApiServiceService);
  private toast = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private session = inject(AdminSession);

  tabs = [
    { value: 'overview', label: 'Overview' }, { value: 'orders', label: 'Orders' }, { value: 'products', label: 'Products' },
    { value: 'categories', label: 'Categories' }, { value: 'customers', label: 'Customers' }, { value: 'messages', label: 'Messages' },
    { value: 'pages', label: 'Pages and settings' },
  ];
  tab = 'overview';
  /** Which orders the Orders tab shows; empty means all */
  status = '';

  summary: any = null;
  products: any[] = [];
  messages: any[] = [];

  ngOnInit() {
    // The tab is part of the address, so reload and the back button work
    this.route.queryParamMap.subscribe(params => {
      const tab = params.get('tab') ?? 'overview';
      this.tab = this.tabs.some(t => t.value === tab) ? tab : 'overview';
      this.status = params.get('status') ?? '';
      // On a phone the row of tabs scrolls, so bring the chosen one into view
      if (this.isBrowser) setTimeout(() => document.querySelector('[role=tab].on')?.scrollIntoView({ inline: 'center', block: 'nearest' }));
    });
    if (!this.isBrowser) return;
    this.loadSummary();
    this.loadProducts();
    this.api.adminMessages().subscribe({ next: list => this.messages = list, error: err => this.session.fail(err, 'Could not load the messages') });
  }

  go(tab: string, status = '') {
    this.router.navigate([], { queryParams: { tab, status: status || null } });
  }

  badge(tab: string): string {
    const n = tab === 'orders' ? this.summary?.orders : tab === 'products' ? this.products.length : tab === 'customers' ? this.summary?.customers : tab === 'messages' ? this.messages.length : null;
    return n == null ? '' : ` (${n})`;
  }

  loadSummary() {
    this.api.adminSummary().subscribe({ next: s => this.summary = s, error: err => this.session.fail(err, 'Could not load the overview') });
  }

  /** After an order changed: the counts and the stock may be different now */
  refresh() {
    this.loadSummary();
    this.loadProducts();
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
      error: err => this.session.fail(err, 'Could not load the products'),
    });
  }

  saveStock(product: any) {
    const sizes = product.sizes.filter((s: any) => s.stock !== null && s.stock !== '');
    this.api.adminSetStock(product.product_id, sizes).subscribe({
      next: () => { this.toast.show(`Stock saved for ${product.name}`); this.loadSummary(); },
      error: err => this.session.fail(err, 'Could not save the stock'),
    });
  }

  deleteProduct(product: any) {
    if (!confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    this.api.adminDeleteProduct(product.product_id).subscribe({
      next: () => {
        this.products = this.products.filter(p => p !== product);
        this.toast.show(`${product.name} deleted`);
        this.loadSummary();
      },
      error: err => this.session.fail(err, 'Could not delete the product'),
    });
  }

  signOut() { this.session.signOut(); }
}
