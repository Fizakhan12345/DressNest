import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiServiceService {

  private BASE_URL = 'http://localhost:5000/api/auth';  // your backend

  constructor(private http: HttpClient) {}

  sendOtp(email: string): Observable<any> {
    return this.http.post(`${this.BASE_URL}/send-otp`, { email });
  }

  verifyOtp(email: string, otp: string): Observable<any> {
    return this.http.post(`${this.BASE_URL}/verify-otp`, { email, otp });
  }
// api-service.service.ts

downloadImage(filename: string): Observable<Blob> {
  return this.http.get(`http://localhost:5000/api/products/download/${filename}`, {
    responseType: 'blob'
  });
}
submitContact(data: { name: string; email: string; message: string }): Observable<any> {
  return this.http.post('http://localhost:5000/api/contact', data);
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
  return this.http.post('http://localhost:5000/api/cart/add', {
    user_id: userId,
    variant_id: variantId,
    qty: qty
  });
}
adminLogin(email: string, password: string) {
  return this.http.post("http://localhost:5000/api/admin/login", { email, password });
}

addProduct(formData: FormData) {
  return this.http.post("http://localhost:5000/api/admin/products", formData, {
    headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` }
  });
}
getProducts(): Observable<any> {
  return this.http.get('http://localhost:5000/api/products');
}
}
