import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealDirective } from '../../shared/reveal.directive';
import { CATEGORIES } from '../../core/config/categories';

@Component({
  selector: 'app-collection',
  standalone: true,
  imports: [CommonModule, RevealDirective, RouterLink],
  templateUrl: './collection.component.html',
  styleUrl: './collection.component.scss'
})
export class CollectionComponent {
  collections = CATEGORIES.map(c => ({ ...c }));
}
