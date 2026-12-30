import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { STATUS_TEXT } from '../../core/services/shop.service';
import { MoneyPipe } from '../../shared/money.pipe';

/** What waits for the admin, and how many orders are in each step */
@Component({
  selector: 'app-admin-overview',
  standalone: true,
  imports: [CommonModule, MoneyPipe],
  templateUrl: './admin-overview.component.html',
  styleUrl: './admin-overview.component.scss',
})
export class AdminOverviewComponent {
  @Input() summary: any = null;
  @Output() open = new EventEmitter<{ tab: string; status?: string }>();

  statuses = Object.entries(STATUS_TEXT).map(([value, label]) => ({ value, label }));

  get waiting() { return this.summary.by_status.pending + this.summary.by_status.paid; }
  get returns() { return this.summary.by_status.return_requested; }
  get soldOut() { return this.summary.sold_out.length; }
}
