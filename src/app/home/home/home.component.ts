import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiServiceService } from '../../authService/api-service.service';
import { Product } from '../../core/services/shop.service';
import { ToastService } from '../../core/services/toast.service';
import { RevealDirective } from '../../shared/reveal.directive';
import { MoneyPipe } from '../../shared/money.pipe';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RevealDirective, MoneyPipe, FormsModule, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
  api = inject(ApiServiceService);
  private toast = inject(ToastService);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  /** Hero panels. `query` is passed to the products page. */
  doors = [
    { title: 'Dresses',      image: '/assets/images/Dresses.jpg',       focus: '50% 25%', query: { q: 'dress' } },
    { title: 'Jeans & tops', image: '/assets/images/JeansTops.jpg',     focus: '50% 20%', query: { category: 'Western' } },
    { title: 'Traditionals', image: '/assets/images/traditional.webp',  focus: '45% 15%', query: { category: 'Saree' } },
  ];

  headline = 'Elevate every moment with fashion that speaks elegance.'.split(' ');

  /** Same categories as in the database */
  band = [
    { title: 'Western', category: 'Western' }, { title: 'Sarees', category: 'Saree' }, { title: 'Jumpsuits', category: 'Jumpsuit' },
    { title: 'Lehengas', category: 'Lehenga' }, { title: 'Kurtis', category: 'Kurti' }, { title: 'Accessories', category: 'Accessories' },
  ];

  products: Product[] = [];
  newsletterEmail = '';
  subscribing = false;

  ngOnInit(): void {
    if (!this.isBrowser) return;
    this.api.getProducts().subscribe({
      next: (data: Product[]) => {
        this.products = [...data].sort((a, b) => b.product_id - a.product_id).slice(0, 4);
      },
      error: () => { /* the row stays hidden; the products page explains the problem */ }
    });
  }

  /** There is no newsletter endpoint, so the request reaches the shop through the contact form endpoint. */
  subscribe() {
    if (!this.newsletterEmail || this.subscribing) return;
    this.subscribing = true;
    this.api.submitContact({
      name: 'Newsletter', email: this.newsletterEmail, message: 'Please add me to the newsletter.',
    }).subscribe({
      next: () => {
        this.toast.show('Subscribed. Look out for our next drop.');
        this.newsletterEmail = '';
        this.subscribing = false;
      },
      error: () => {
        this.toast.error('Could not subscribe you. Please try again.');
        this.subscribing = false;
      }
    });
  }
}
