import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiServiceService } from '../../authService/api-service.service';
import { environment } from '../../core/config/environment';
import { Address, CartItem, Order, ShopService } from '../../core/services/shop.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.scss'
})
export class CheckoutComponent {
  api = inject(ApiServiceService);
  shop = inject(ShopService);
  demo = environment.demoCheckout;

  step       = 1;            // 1 = address, 2 = payment
  payMethod  = 'card';
  shipMethod = 'std';        // std | xprs
  placedOrder: Order | null = null;

  /** Kept here so nothing is lost when moving between the two steps */
  address: Address = {
    name: '', email: '', phone: '', pincode: '',
    address1: '', address2: '', city: '', state: '', country: 'India',
  };

  get cart(): CartItem[] {
    return this.shop.cart();
  }

  get subtotal() {
    return this.cart.reduce((s, i) => s + i.price * i.qty, 0);
  }

  shippingFee() {
    return this.shipMethod === 'std' ? 0 : 149;
  }

  get grandTotal() {
    return this.subtotal + this.shippingFee();
  }

  onSubmit(f: NgForm) {
    if (f.invalid) {
      f.control.markAllAsTouched();
      return;
    }
    if (this.step === 1) {
      this.step = 2;
      this.toTop();
      return;
    }
    // Card and UPI details are never stored.
    /* TODO: call backend / payment gateway */
    this.placedOrder = this.shop.placeOrder({
      shipping: this.shippingFee(),
      shipMethod: this.shipMethod,
      payMethod: this.payMethod,
      address: { ...this.address },
    });
    this.toTop();
  }

  back() {
    this.step = 1;
    this.toTop();
  }

  private toTop() {
    window.scrollTo({ top: 0 });
  }
}
