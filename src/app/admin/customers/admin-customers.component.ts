import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiServiceService } from '../../authService/api-service.service';
import { STATUS_TEXT } from '../../core/services/shop.service';
import { MoneyPipe } from '../../shared/money.pipe';
import { AdminSession } from '../admin-session.service';

/** Everyone with an account, and what each one ordered */
@Component({
  selector: 'app-admin-customers',
  standalone: true,
  imports: [CommonModule, FormsModule, MoneyPipe],
  templateUrl: './admin-customers.component.html',
  styleUrl: './admin-customers.component.scss',
})
export class AdminCustomersComponent implements OnInit {
  private api = inject(ApiServiceService);
  private session = inject(AdminSession);

  statusText: Record<string, string> = STATUS_TEXT;
  users: any[] = [];
  total = 0;
  page = 1;
  pages = 1;
  search = '';
  searched = '';
  loading = true;
  openId: number | null = null;
  orders: Record<number, any[]> = {};

  /** The numbers on each row. "To ship" is placed and paid together. */
  columns = [
    { label: 'To ship', of: ['pending', 'paid'] }, { label: 'Shipped', of: ['shipped'] }, { label: 'Delivered', of: ['delivered'] },
    { label: 'Returns', of: ['return_requested', 'returned'] }, { label: 'Cancelled', of: ['cancelled'] },
  ];

  ngOnInit() { this.load(1); }

  load(page: number) {
    this.loading = true;
    const q = this.search.trim();
    this.api.adminUsers(q, page).subscribe({
      next: res => {
        if (q !== this.search.trim()) return;
        Object.assign(this, { users: res.users, total: res.total, page: res.page, pages: res.pages });
        this.searched = q;
        this.openId = null;
        this.loading = false;
      },
      error: err => { this.loading = false; this.session.fail(err, 'Could not load the customers'); },
    });
  }

  count(u: any, statuses: string[]) { return statuses.reduce((n, s) => n + u.by_status[s], 0); }
  name(u: any) { return [u.first_name, u.last_name].filter(Boolean).join(' ') || 'No name'; }

  toggle(u: any) {
    this.openId = this.openId === u.user_id ? null : u.user_id;
    if (this.openId && !this.orders[u.user_id]) {
      this.api.adminUserOrders(u.user_id).subscribe({
        next: list => this.orders[u.user_id] = list,
        error: err => this.session.fail(err, 'Could not load the orders'),
      });
    }
  }
}
