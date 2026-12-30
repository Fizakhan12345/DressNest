import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FAQS, Faq } from '../HelpCenter/help-center/faq/faq/faq.data';

const POLICIES: Record<string, { title: string; categories: string[] }> = {
  returns:  { title: 'Exchange and returns', categories: ['Returns & Refunds', 'Cancellations', 'Warranty'] },
  shipping: { title: 'Shipping policy',      categories: ['Orders & Delivery'] },
  payment:  { title: 'Payment policy',       categories: ['Payments'] },
  privacy:  { title: 'Privacy policy',       categories: ['Privacy & Data', 'Legal'] },
};

/** One page for all four policies. The text is the FAQ text, so there is a single place to edit it. */
@Component({
  selector: 'app-policy',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="wrap max-w-4xl py-10 lg:py-14">
      <h1 class="title-xl mb-10">{{ policy.title }}</h1>
      <section *ngFor="let item of items" class="py-6 border-t border-line">
        <h2 class="title-md">{{ item.question }}</h2>
        <p class="mt-2 max-w-prose leading-relaxed text-soft" [innerHTML]="item.answer"></p>
      </section>
      <p class="mt-6 p-6 bg-denim-tint">
        Still unsure? <a routerLink="/help/contact" class="link">Contact us</a> or read
        <a routerLink="/help/faq" class="link">all questions</a>.
      </p>
    </div>
  `,
})
export class PolicyComponent {
  policy = POLICIES[inject(ActivatedRoute).snapshot.data['policy']] ?? POLICIES['returns'];
  items: Faq[] = FAQS.filter(f => this.policy.categories.includes(f.category));
}
