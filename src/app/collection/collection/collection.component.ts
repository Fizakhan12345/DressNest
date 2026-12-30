import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealDirective } from '../../shared/reveal.directive';

@Component({
  selector: 'app-collection',
  standalone: true,
  imports: [CommonModule, RevealDirective, RouterLink],
  templateUrl: './collection.component.html',
  styleUrl: './collection.component.scss'
})
export class CollectionComponent {
  /** Same categories as the admin "Add product" form */
  collections = [
    { title: 'Western',   category: 'Western',  image: '/assets/images/JeansTops.jpg',
      text: 'Denim, corset tops, blazers and easy pieces for every day.' },
    { title: 'Sarees',    category: 'Saree',    image: '/assets/images/traditional.webp',
      text: 'Traditional wear for weddings, festivals and family evenings.' },
    { title: 'Jumpsuits', category: 'Jumpsuit', image: '/assets/images/Dresses.jpg',
      text: 'One piece, fully dressed. From desk to dinner.' },
  ];
}
