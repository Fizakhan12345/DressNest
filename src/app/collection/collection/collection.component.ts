import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealDirective } from '../../shared/reveal.directive';
import { SiteService } from '../../core/services/site.service';

@Component({
  selector: 'app-collection',
  standalone: true,
  imports: [CommonModule, RevealDirective, RouterLink],
  templateUrl: './collection.component.html',
  styleUrl: './collection.component.scss'
})
export class CollectionComponent {
  collections = inject(SiteService).categories;

  /** Some photos are two columns wide, so the four columns always end in a full row */
  wide(index: number): boolean {
    const n = this.collections().length;
    const spare = (4 - (n % 4)) % 4;
    return index === 0 ? spare > 0 : index === n - 1 ? spare > 1 : index === n - 2 && spare > 2;
  }
}
