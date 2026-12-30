import { CommonModule } from '@angular/common';
import { Component, effect, inject, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiServiceService } from '../authService/api-service.service';
import { errorText } from '../core/error-text';
import { Order, STATUS_TEXT, ShopService } from '../core/services/shop.service';
import { ToastService } from '../core/services/toast.service';
import { MoneyPipe } from '../shared/money.pipe';
import { RevealDirective } from '../shared/reveal.directive';

type Filter = 'all' | 'pending' | 'active' | 'delivered' | 'returns' | 'cancelled';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, FormsModule, MoneyPipe, RevealDirective, RouterLink],
  templateUrl: './orders.component.html',
  styleUrl: './orders.component.scss',
})
export class OrdersComponent {
  shop = inject(ShopService);
  api = inject(ApiServiceService);
  statusText = STATUS_TEXT;

  loading = true;
  error = '';
  openId: number | null = null;
  filter: Filter = 'all';
  filters: { value: Filter; label: string }[] = [
    { value: 'all', label: 'All' }, { value: 'pending', label: 'Pending' }, { value: 'active', label: 'On the way' },
    { value: 'delivered', label: 'Delivered' }, { value: 'returns', label: 'Returns' }, { value: 'cancelled', label: 'Cancelled' },
  ];
  steps = [
    { title: 'Placed', text: 'We have your order' },
    { title: 'Shipped', text: 'With the delivery partner' },
    { title: 'Delivered', text: 'It is yours' },
  ];

  /** Cancel or return: the small form that asks for the reason */
  private toast = inject(ToastService);
  asking: 'cancel' | 'return' | null = null;
  reason = '';
  detail = '';
  sending = false;
  askError = '';
  reasons = {
    cancel: ['I ordered by mistake', 'I want another size or colour', 'I found a better price', 'Delivery takes too long', 'Another reason'],
    return: ['It does not fit', 'It is damaged or faulty', 'I got the wrong item', 'It looks different from the photos', 'Another reason'],
  };

  ask(what: 'cancel' | 'return') {
    this.asking = this.asking === what ? null : what;
    this.reason = this.detail = this.askError = '';
  }

  send(o: Order) {
    if (!this.asking || this.sending) return;
    if (!this.reason) { this.askError = 'Please choose a reason'; return; }
    const what = this.asking;
    const reason = [this.reason, this.detail.trim()].filter(Boolean).join(': ');
    this.sending = true;
    this.askError = '';
    (what === 'cancel' ? this.api.cancelOrder(o.order_id, reason) : this.api.returnOrder(o.order_id, reason)).subscribe({
      next: res => {
        this.sending = false;
        this.asking = null;
        this.toast.show((what === 'cancel' ? `Order DN${o.order_id} is cancelled.` : `We have your return request for DN${o.order_id}.`) + (res.email_sent ? ' We sent you an email.' : ''));
        this.shop.loadOrders().subscribe({ error: () => {} });
      },
      error: err => {
        this.sending = false;
        this.askError = errorText(err, 'Could not send this. Please try again.');
      },
    });
  }

  constructor() {
    effect(() => {
      if (this.shop.user()) untracked(() => this.load());
    });
  }

  load() {
    this.loading = true;
    this.error = '';
    this.shop.loadOrders().subscribe({
      next: orders => {
        this.loading = false;
        this.openId ??= orders[0]?.order_id ?? null; // the newest one starts open
      },
      error: err => {
        this.loading = false;
        this.error = errorText(err, 'Could not load your orders');
      },
    });
  }

  private group(o: Order): Filter {
    if (o.status === 'return_requested' || o.status === 'returned') return 'returns';
    if (o.status === 'pending' || o.status === 'paid') return 'pending';
    return o.status === 'delivered' || o.status === 'cancelled' ? o.status : 'active';
  }

  count(filter: Filter) {
    return this.shop.orders().filter(o => filter === 'all' || this.group(o) === filter).length;
  }

  get visible(): Order[] {
    return this.shop.orders().filter(o => this.filter === 'all' || this.group(o) === this.filter);
  }

  step(o: Order) { return o.status === 'shipped' ? 1 : o.status === 'pending' || o.status === 'paid' ? 0 : 2; }
  pieces(o: Order) { return o.items.reduce((n, i) => n + i.quantity, 0); }
  subtotal(o: Order) { return o.items.reduce((sum, i) => sum + i.price * i.quantity, 0); }
  toggle(o: Order) { this.asking = null; this.openId = this.openId === o.order_id ? null : o.order_id; }
  byId = (_: number, o: Order) => o.order_id;
}
