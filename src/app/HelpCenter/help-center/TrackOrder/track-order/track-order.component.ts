import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Order, ShopService } from '../../../../core/services/shop.service';

@Component({
  selector: 'app-track-order',
  standalone: true,
  imports: [CommonModule,FormsModule,RouterLink],
  templateUrl: './track-order.component.html',
  styleUrl: './track-order.component.scss'
})
export class TrackOrderComponent {
  private shop = inject(ShopService);
  isLoading = false;
  orderStatus: Order | null = null;
  notFound = false;
  orderNumber = inject(ActivatedRoute).snapshot.queryParamMap.get('order') ?? '';

  stages = ['Placed', 'Packed', 'Shipped', 'Delivered'];

  get stageIndex() {
    return this.stages.indexOf(this.orderStatus?.status ?? '');
  }

  // TODO: ask the backend for the live status here once an orders endpoint exists.
  onTrackOrder(form: any) {
    if (form.invalid) return;

    this.isLoading = true;
    this.orderStatus = null;
    this.notFound = false;

    setTimeout(() => {
      this.isLoading = false;
      this.orderStatus = this.shop.findOrder(form.value.orderNumber, form.value.emailOrPhone) ?? null;
      this.notFound = !this.orderStatus;
    }, 600);
  }
}
