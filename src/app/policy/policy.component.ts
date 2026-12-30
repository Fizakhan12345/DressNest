import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { POLICIES, SiteService } from '../core/services/site.service';

/** One page for all four policies. The text is the FAQ text, edited at /admin, Pages and settings. */
@Component({
  selector: 'app-policy',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="wrap max-w-4xl py-10 lg:py-14">
      <h1 class="title-xl mb-10">{{ policy.title }}</h1>
      <section *ngFor="let item of items()" class="py-6 border-t border-line">
        <h2 class="title-md">{{ item.question }}</h2>
        <p class="mt-2 max-w-prose leading-relaxed text-soft whitespace-pre-line">{{ item.answer }}</p>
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
  private site = inject(SiteService);
  items = computed(() => this.site.faqs().filter(f => this.policy.categories.includes(f.category)));
}
