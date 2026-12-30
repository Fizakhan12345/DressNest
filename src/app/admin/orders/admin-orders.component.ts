import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiServiceService } from '../../authService/api-service.service';
import { Order, STATUS_TEXT } from '../../core/services/shop.service';
import { ToastService } from '../../core/services/toast.service';
import { MoneyPipe } from '../../shared/money.pipe';
import { AdminSession } from '../admin-session.service';

type Status = Order['status'];
/** The form next to an order. Nothing is sent until the admin presses the button. */
interface Draft { status: Status; courier: string; tracking_no: string; tracking_url: string; note: string }

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, FormsModule, MoneyPipe],
  templateUrl: './admin-orders.component.html',
  styleUrl: './admin-orders.component.scss',
})
export class AdminOrdersComponent implements OnChanges {
  private api = inject(ApiServiceService);
  private toast = inject(ToastService);
  private session = inject(AdminSession);

  /** '' for all, or statuses with commas */
  @Input() status = '';
  @Input() summary: any = null;
  @Output() statusChange = new EventEmitter<string>();
  /** The numbers on the other tabs are old now */
  @Output() changed = new EventEmitter<void>();

  statusText: Record<string, string> = STATUS_TEXT;
  orders: (any & { draft: Draft })[] = [];
  loading = true;
  savingId: number | null = null;

  filters = [
    { value: '', label: 'All' },
    { value: 'pending,paid', label: 'To ship' },
    { value: 'shipped', label: 'Shipped' },
    { value: 'delivered', label: 'Delivered' },
    { value: 'return_requested', label: 'Return requests' },
    { value: 'returned', label: 'Returned' },
    { value: 'cancelled', label: 'Cancelled' },
  ];
  couriers = ['Delhivery', 'Blue Dart', 'India Post', 'DTDC', 'Ekart', 'Xpressbees'];

  ngOnChanges(changes: any) {
    if (!changes.status) return;
    this.orders = [];
    this.load();
  }

  load() {
    const wanted = this.status;
    this.loading = true;
    this.api.adminOrders(wanted).subscribe({
      next: list => {
        if (wanted !== this.status) return; // another filter was chosen meanwhile
        this.orders = list.map(o => ({ ...o, draft: this.draft(o) }));
        this.loading = false;
      },
      error: err => { this.loading = false; this.session.fail(err, 'Could not load the orders'); },
    });
  }

  count(filter: string): number | null {
    if (!this.summary) return null;
    return filter ? filter.split(',').reduce((n, s) => n + this.summary.by_status[s], 0) : this.summary.orders;
  }

  private draft(o: any): Draft {
    return { status: o.status, courier: o.courier ?? '', tracking_no: o.tracking_no ?? '', tracking_url: o.tracking_url ?? '', note: '' };
  }

  /** Steps the admin can choose from here. Returns have their own buttons. */
  options(o: any): Status[] {
    return ['pending', 'paid', 'shipped', 'delivered', 'cancelled'];
  }

  final(o: any) { return o.status === 'cancelled' || o.status === 'returned'; }

  dirty(o: any) {
    const d: Draft = o.draft, was = this.draft(o);
    return d.status !== o.status || (d.status === 'shipped' &&
      (d.note.trim() !== '' || (['courier', 'tracking_no', 'tracking_url'] as const).some(f => d[f].trim() !== was[f])));
  }

  buttonText(o: any) {
    if (this.savingId === o.order_id) return 'Saving…';
    const emails = ['shipped', 'delivered', 'cancelled'].includes(o.draft.status);
    return emails ? 'Update and email customer' : 'Update order';
  }

  save(o: any, status: Status = o.draft.status) {
    if (this.savingId) return;
    const name = `DN${o.order_id}`;
    if (status === 'cancelled' && !confirm(`Cancel order ${name}? The pieces go back in stock and this cannot be undone.`)) return;
    if (status === 'returned' && !confirm(`Did you receive the items of ${name}? The pieces go back in stock and this cannot be undone.`)) return;

    const { courier, tracking_no, tracking_url, note } = o.draft;
    this.savingId = o.order_id;
    this.api.adminSetStatus(o.order_id, status, { note, ...(status === 'shipped' ? { courier, tracking_no, tracking_url } : {}) }).subscribe({
      next: res => {
        const what = o.status === 'return_requested' && status === 'delivered' ? 'return declined' : STATUS_TEXT[status].toLowerCase();
        this.toast.show(`Order ${name}: ${what}.${res.email_sent ? ' The customer got an email.' : ''}`);
        this.savingId = null;
        this.changed.emit();
        this.load();
      },
      error: err => { this.savingId = null; this.session.fail(err, 'Could not change the order'); },
    });
  }
}
