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
  // Photos with a full web address do not go through our backend
  if (filename.startsWith('http')) return this.http.get(filename, { responseType: 'blob' });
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
// Login without a password: a 6-digit code by email
sendLoginOtp(email: string): Observable<any> {
  return this.http.post(`${this.BASE_URL}/login-otp/send`, { email });
}
verifyLoginOtp(email: string, otp: string): Observable<any> {
  return this.http.post(`${this.BASE_URL}/login-otp/verify`, { email, otp });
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
// ── Cart ──
getCart(): Observable<any[]> {
  return this.http.get<any[]>(`${this.API_URL}/cart`);
}
updateCartItem(variantId: number, qty: number): Observable<any[]> {
  return this.http.put<any[]>(`${this.API_URL}/cart/items/${variantId}`, { qty });
}
removeCartItem(variantId: number): Observable<any[]> {
  return this.http.delete<any[]>(`${this.API_URL}/cart/items/${variantId}`);
}

// ── Orders ──
placeOrder(data: any): Observable<any> {
  return this.http.post(`${this.API_URL}/orders/place`, data);
}
getOrders(): Observable<any[]> {
  return this.http.get<any[]>(`${this.API_URL}/orders`);
}
cancelOrder(orderId: number, reason: string): Observable<any> {
  return this.http.post(`${this.API_URL}/orders/${orderId}/cancel`, { reason });
}
returnOrder(orderId: number, reason: string): Observable<any> {
  return this.http.post(`${this.API_URL}/orders/${orderId}/return`, { reason });
}
trackOrder(order: string, contact: string): Observable<any> {
  return this.http.post(`${this.API_URL}/orders/track`, { order, contact });
}

// ── Wishlist ──
getWishlist(): Observable<any[]> {
  return this.http.get<any[]>(`${this.API_URL}/wishlist`);
}
addToWishlist(productId: number): Observable<any> {
  return this.http.put(`${this.API_URL}/wishlist/${productId}`, {});
}
removeFromWishlist(productId: number): Observable<any> {
  return this.http.delete(`${this.API_URL}/wishlist/${productId}`);
}

// ── Profile ──
getProfile(): Observable<any> {
  return this.http.get(`${this.BASE_URL}/profile`);
}
updateProfile(data: any): Observable<any> {
  return this.http.put(`${this.BASE_URL}/profile`, data);
}

// ── Admin ──
private adminHeaders() {
  return { headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` } };
}
adminOrders(status = ''): Observable<any[]> {
  return this.http.get<any[]>(`${this.API_URL}/admin/orders`, { ...this.adminHeaders(), params: status ? { status } : {} });
}
/** details: courier, tracking_no, tracking_url and a note for the customer */
adminSetStatus(orderId: number, status: string, details: Record<string, string> = {}): Observable<any> {
  return this.http.patch(`${this.API_URL}/admin/orders/${orderId}`, { status, ...details }, this.adminHeaders());
}
adminSummary(): Observable<any> {
  return this.http.get(`${this.API_URL}/admin/summary`, this.adminHeaders());
}
adminUsers(q: string, page: number): Observable<any> {
  return this.http.get(`${this.API_URL}/admin/users`, { ...this.adminHeaders(), params: { q, page } });
}
adminUserOrders(userId: number): Observable<any[]> {
  return this.http.get<any[]>(`${this.API_URL}/admin/users/${userId}/orders`, this.adminHeaders());
}
adminCategories(): Observable<any[]> {
  return this.http.get<any[]>(`${this.API_URL}/admin/categories`, this.adminHeaders());
}
/** id null adds a new category */
adminSaveCategory(id: number | null, data: FormData): Observable<any> {
  const url = `${this.API_URL}/admin/categories`;
  return id ? this.http.put(`${url}/${id}`, data, this.adminHeaders()) : this.http.post(url, data, this.adminHeaders());
}
adminDeleteCategory(id: number): Observable<any> {
  return this.http.delete(`${this.API_URL}/admin/categories/${id}`, this.adminHeaders());
}
adminSaveSite(section: string, value: any): Observable<any> {
  return this.http.put(`${this.API_URL}/admin/site/${section}`, value, this.adminHeaders());
}
adminUpdateProduct(productId: number, formData: FormData): Observable<any> {
  return this.http.put(`${this.API_URL}/admin/products/${productId}`, formData, this.adminHeaders());
}
adminSetStock(productId: number, sizes: { size: string | null; stock: number }[]): Observable<any> {
  return this.http.put(`${this.API_URL}/admin/products/${productId}/stock`, { sizes }, this.adminHeaders());
}
getProduct(productId: number): Observable<any> {
  return this.http.get(`${this.API_URL}/products/${productId}`);
}
adminDeleteProduct(productId: number): Observable<any> {
  return this.http.delete(`${this.API_URL}/admin/products/${productId}`, this.adminHeaders());
}
adminMessages(): Observable<any[]> {
  return this.http.get<any[]>(`${this.API_URL}/contact`, this.adminHeaders());
}

/** Texts and contact details saved in the admin page */
getSite(): Observable<any> {
  return this.http.get(`${this.API_URL}/site`);
}

getCategories(): Observable<any[]> {
  return this.http.get<any[]>(`${this.API_URL}/products/categories`);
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
