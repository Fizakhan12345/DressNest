import { CommonModule } from '@angular/common';
import { Component, effect, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiServiceService } from '../../authService/api-service.service';
import { ToastService } from '../../core/services/toast.service';
import { Address, CartItem, ShopService } from '../../core/services/shop.service';
import { MoneyPipe } from '../../shared/money.pipe';
import { errorText } from '../../core/error-text';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, MoneyPipe, FormsModule, RouterLink],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.scss'
})
export class CheckoutComponent {
  api = inject(ApiServiceService);
  shop = inject(ShopService);
  private toast = inject(ToastService);

  step       = 1;            // 1 = address, 2 = payment
  payMethod  = 'cod';        // card and upi need a payment gateway first
  shipMethod = 'std';        // std | xprs
  placedOrder: { order_id: number; total: number; email_sent?: boolean } | null = null;
  placing    = false;

  /** Kept here so nothing is lost when moving between the two steps */
  address: Address = {
    name: '', email: '', phone: '', pincode: '',
    address1: '', address2: '', city: '', state: '', country: 'India',
  };

  constructor() {
    // Start from the saved profile; never overwrite what was already typed
    effect(() => {
      const u = this.shop.user();
      if (!u) return;
      const a = this.address;
      a.name ||= [u.first_name, u.last_name].filter(Boolean).join(' ');
      a.email ||= u.email ?? '';
      a.phone ||= u.phone ?? '';
      a.address1 ||= u.address ?? '';
      a.city ||= u.city ?? '';
      a.state ||= u.state ?? '';
    });
  }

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
    if (this.placing) return;
    this.placing = true;
    this.shop.placeOrder({
      address: { ...this.address },
      ship_method: this.shipMethod,
      pay_method: this.payMethod,
    }).subscribe({
      next: (res) => {
        this.placing = false;
        this.placedOrder = res;
        this.toTop();
      },
      error: (err) => {
        this.placing = false;
        this.toast.error(errorText(err, 'Could not place your order. Please try again.'));
      },
    });
  }

  back() {
    this.step = 1;
    this.toTop();
  }

  private toTop() {
    window.scrollTo({ top: 0 });
  }
}
