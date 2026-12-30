import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { ApiServiceService } from '../../app/authService/api-service.service';
import { ToastService } from '../../app/core/services/toast.service';
import { CartItem, ShopService } from '../../app/core/services/shop.service';
import { MoneyPipe } from '../../app/shared/money.pipe';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, MoneyPipe,RouterLink],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.scss'
})

export class CartComponent {
  shop = inject(ShopService);
  private toast = inject(ToastService);
  busy = false;   // one change at a time, so quick clicks cannot overtake each other
  api = inject(ApiServiceService);

  get cart(): CartItem[] {
    return this.shop.cart();
  }

  /** Increase / decrease quantity */
  changeQty(item: CartItem, delta: number) {
    const newQty = item.qty + delta;
    if (newQty >= 1) {
      this.save(this.shop.changeQty(item.id, newQty));
    }
  }

  /** Remove an item entirely */
  removeItem(id: number) {
    this.save(this.shop.removeFromCart(id));
  }

  private save(change: Observable<any>) {
    if (this.busy) return;
    this.busy = true;
    change.subscribe({
      next: () => this.busy = false,
      error: err => {
        this.busy = false;
        this.toast.error(err.error?.message || 'Could not update your cart. Please try again.');
      },
    });
  }

  trackById = (_: number, item: CartItem) => item.id;

  /** Cart total */
  get total(): number {
    return this.cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  }
}

