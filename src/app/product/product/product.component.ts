import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ApiServiceService } from '../../authService/api-service.service';

export interface Product {
  product_id: number;
  name: string;
  image: string;
  price: number;
  oldPrice?: number;
  badge?: string;
  description?: string;
  category_name?: string;
}

@Component({
  selector: 'app-product',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product.component.html',
  styleUrl: './product.component.scss'
})
export class ProductComponent implements OnInit {
  private apiService = inject(ApiServiceService);

  products: Product[] = [];
  loading: boolean = true;
  error: string = '';
  downloadingId: number | null = null;
addingToCartId: number | null = null; 
  ngOnInit(): void {
    this.fetchProducts();
  }

  fetchProducts(): void {
    this.loading = true;
    this.apiService.getProducts().subscribe({
      next: (data) => {
        this.products = data;
        console.log(this.products);
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to fetch products:', err);
        this.error = 'Failed to load products';
        this.loading = false;
      }
    });
  }

getImageUrl(filename: string): string {
  if (!filename) return 'https://placehold.co/600x750?text=No+Image';
  if (filename.startsWith('http')) return filename;
  return `http://localhost:5000/api/products/image/${filename}`;  // ✅ yahi kaafi hai
}

  downloadImage(product: Product): void {
  if (!product.image || this.downloadingId === product.product_id) return;

  this.downloadingId = product.product_id;
  const filename = product.image;  // already just the filename like "1779791682381_photo..."

  this.apiService.downloadImage(filename).subscribe({
    next: (blob) => {
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.click();
      window.URL.revokeObjectURL(url);
      this.downloadingId = null;
    },
    error: (err) => {
      console.error('Download failed:', err);
      this.downloadingId = null;
    }
  });
}
 addToCart(product: Product): void {
    const userStr = localStorage.getItem('user');

    if (!userStr) {
      alert('Please login first');
      return;
    }

    const user = JSON.parse(userStr);

    if (this.addingToCartId === product.product_id) return;
    this.addingToCartId = product.product_id;

    this.apiService.addToCart(user.user_id, product.product_id, 1).subscribe({
      next: () => {
        console.log('✅ Added to cart');
        this.addingToCartId = null;
      },
      error: (err) => {
        console.error('❌ Cart error:', err);
        this.addingToCartId = null;
      }
    });
  }
  trackById(_: number, item: Product): number {
    return item.product_id;
  }
}