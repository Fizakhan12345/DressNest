import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiServiceService } from '../../../../authService/api-service.service';
import { Order, STATUS_TEXT } from '../../../../core/services/shop.service';
import { MoneyPipe } from '../../../../shared/money.pipe';

@Component({
  selector: 'app-track-order',
  standalone: true,
  imports: [CommonModule, MoneyPipe,FormsModule,RouterLink],
  templateUrl: './track-order.component.html',
  styleUrl: './track-order.component.scss'
})
export class TrackOrderComponent {
  private api = inject(ApiServiceService);
  statusText = STATUS_TEXT;
  isLoading = false;
  orderStatus: Order | null = null;
  error = '';
  orderNumber = inject(ActivatedRoute).snapshot.queryParamMap.get('order') ?? '';

  stages: Order['status'][] = ['pending', 'shipped', 'delivered'];

  get stageIndex() {
    const status = this.orderStatus?.status;
    if (status === 'return_requested' || status === 'returned') return 2;
    return status === 'paid' ? 0 : this.stages.indexOf(status!);
  }

  onTrackOrder(form: any) {
    if (form.invalid) return;

    this.isLoading = true;
    this.orderStatus = null;
    this.error = '';

    this.api.trackOrder(form.value.orderNumber, form.value.emailOrPhone).subscribe({
      next: (order) => {
        this.isLoading = false;
        this.orderStatus = order;
      },
      error: (err) => {
        this.isLoading = false;
        this.error = err.status === 404
          ? 'No order matches these details. Check the order number, and use the email or phone you gave at checkout.'
          : err.error?.message || 'Could not check your order. Please try again.';
      }
    });
  }
}
