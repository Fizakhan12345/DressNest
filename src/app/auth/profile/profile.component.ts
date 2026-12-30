import { CommonModule } from '@angular/common';
import { Component, effect, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiServiceService } from '../../authService/api-service.service';
import { ShopService } from '../../core/services/shop.service';
import { ToastService } from '../../core/services/toast.service';
interface User {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  country: string;
}
@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule,FormsModule,RouterLink],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss'
})
export class ProfileComponent {
  shop = inject(ShopService);
  api = inject(ApiServiceService);
  private toast = inject(ToastService);
  private router = inject(Router);

  tab: 'details' | 'orders' | 'wishlist' = 'details';
  user: User = { name: '', email: '', phone: '', address: '', city: '', state: '', country: '' };

  constructor() {
    // Fill the form from the signed-in account, then from what was saved on this page
    effect(() => {
      const account = this.shop.user();
      if (!account) return;
      const name = account.name || [account.first_name, account.last_name].filter(Boolean).join(' ');
      this.user = { ...this.user, name, email: account.email ?? '', phone: account.phone ?? '', ...this.shop.readProfile() };
    });
  }

  get ordersCount() { return this.shop.orders().length; }
  get wishlistCount() { return this.shop.wishlist().length; }
  get initial() { return (this.user.name || this.user.email || '?').charAt(0).toUpperCase(); }

  saveProfile() {
    // TODO: call API to save user changes
    this.shop.saveProfile(this.user);
    this.toast.show('Profile saved in this browser');
  }

  signOut() {
    this.shop.signOut();
    this.router.navigate(['/home']);
  }
}
