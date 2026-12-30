import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../core/config/environment';

@Injectable({
  providedIn: 'root'
})
export class ApiServiceService {

  private API_URL = environment.apiUrl;  // change it in core/config/environment.ts
  private BASE_URL = `${this.API_URL}/auth`;  // your backend

  constructor(private http: HttpClient) {}

  sendOtp(email: string): Observable<any> {
    return this.http.post(`${this.BASE_URL}/send-otp`, { email });
  }

  verifyOtp(email: string, otp: string): Observable<any> {
    return this.http.post(`${this.BASE_URL}/verify-otp`, { email, otp });
  }
// api-service.service.ts

downloadImage(filename: string): Observable<Blob> {
  return this.http.get(`${this.API_URL}/products/download/${filename}`, {
    responseType: 'blob'
  });
}
submitContact(data: { name: string; email: string; message: string }): Observable<any> {
  return this.http.post(`${this.API_URL}/contact`, data);
}
  createAccount(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/create-account`, data);
  }
login(email: string, password: string): Observable<any> {
  return this.http.post(`${this.BASE_URL}/login`, { email, password }, {
    observe: 'response'  // ← full response headers + body milega
  });
}
addToCart(userId: number, variantId: number, qty: number): Observable<any> {
  return this.http.post(`${this.API_URL}/cart/add`, {
    user_id: userId,
    variant_id: variantId,
    qty: qty
  });
}
adminLogin(email: string, password: string) {
  return this.http.post(`${this.API_URL}/admin/login`, { email, password });
}

addProduct(formData: FormData) {
  return this.http.post(`${this.API_URL}/admin/products`, formData, {
    headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` }
  });
}
getProducts(): Observable<any> {
  return this.http.get(`${this.API_URL}/products`);
}

/** Full address of a product image; a drawing stands in when there is none. */
imageUrl(filename: string): string {
  if (!filename) return '/assets/images/no-image.svg';
  if (filename.startsWith('http')) return filename;
  return `${this.API_URL}/products/image/${filename}`;
}
}
