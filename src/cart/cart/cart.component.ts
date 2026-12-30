import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiServiceService } from '../../app/authService/api-service.service';
import { CartItem, ShopService } from '../../app/core/services/shop.service';
@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule,RouterLink],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.scss'
})

export class CartComponent {
  shop = inject(ShopService);
  api = inject(ApiServiceService);

  get cart(): CartItem[] {
    return this.shop.cart();
  }

  /** Increase / decrease quantity */
  changeQty(item: CartItem, delta: number) {
    const newQty = item.qty + delta;
    if (newQty >= 1) {
      this.shop.saveCart(this.cart.map(i => i.id === item.id ? { ...i, qty: newQty } : i));
    }
  }

  /** Remove an item entirely */
  removeItem(id: number) {
    this.shop.saveCart(this.cart.filter(p => p.id !== id));
  }

  trackById = (_: number, item: CartItem) => item.id;

  /** Cart total */
  get total(): number {
    return this.cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  }
}

