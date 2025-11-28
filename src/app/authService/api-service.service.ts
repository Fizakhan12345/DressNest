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

  createAccount(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/create-account`, data);
  }
  login(email: string, password: string) {
  return this.http.post(`${this.BASE_URL}/login`, { email, password });
}
adminLogin(email: string, password: string) {
  return this.http.post("http://localhost:5000/api/admin/login", { email, password });
}

addProduct(formData: FormData) {
  return this.http.post("http://localhost:5000/api/admin/products", formData, {
    headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` }
  });
}
}
