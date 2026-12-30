import { Component, OnDestroy, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ApiServiceService } from '../authService/api-service.service';
import { ShopService } from '../core/services/shop.service';
import { errorText } from '../core/error-text';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnDestroy {

  email = '';
  password = '';
  errorMessage = '';
  isLoading = false;

  showPassword = false;
  private shop = inject(ShopService);
  private route = inject(ActivatedRoute);

  constructor(private api: ApiServiceService, private router: Router) {}

 login() {
  if (this.isLoading) return;
  this.errorMessage = '';
  this.isLoading = true;

  this.api.login(this.email, this.password).subscribe({
    next: (res: any) => {
      this.isLoading = false;

      const body = res.body || res;  // observe:response ke saath res.body use karo

      this.finishLogin(body);
    },
    error: (err: any) => {
      this.isLoading = false;
      this.errorMessage = errorText(err, 'Invalid login credentials');
    }
  });
}

  /** Same for both ways to log in: remember the customer and go back to the page that asked */
  private finishLogin(body: any) {
    if (body.token) {
      localStorage.setItem('token', body.token);
      localStorage.setItem('user', JSON.stringify(body.user));
      this.shop.signedIn();
      // Go back to the page that asked for sign-in, otherwise home
      const back = this.route.snapshot.queryParamMap.get('returnUrl');
      this.router.navigateByUrl(back?.startsWith('/') && !back.startsWith('//') ? back : '/home');
    } else {
      this.errorMessage = 'Token not received';
    }
  }

  // ── Login with OTP ──────────────────────────
  mode: 'password' | 'otp' = 'password';
  otpSent = false;
  otp = '';
  wait = 0; // seconds until a new code can be sent
  private timer?: ReturnType<typeof setInterval>;

  setMode(mode: 'password' | 'otp') {
    this.mode = mode;
    this.errorMessage = '';
  }

  sendOtp() {
    if (this.isLoading || this.wait > 0) return;
    this.isLoading = true;
    this.errorMessage = '';
    this.api.sendLoginOtp(this.email).subscribe({
      next: () => {
        this.isLoading = false;
        this.otpSent = true;
        this.otp = '';
        this.startWait();
        setTimeout(() => document.getElementById('otp')?.focus());
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = errorText(err, 'Could not send the code. Please try again.');
        if (err.error?.code === 'OTP_WAIT') {
          this.otpSent = true; // the code from a moment ago still works
          this.startWait();
        }
      },
    });
  }

  onOtp(value: string) {
    this.otp = value.replace(/\D/g, '').slice(0, 6);
    if (this.otp.length === 6) this.verifyOtp();
  }

  verifyOtp() {
    if (this.isLoading || this.otp.length !== 6) return;
    this.isLoading = true;
    this.errorMessage = '';
    this.api.verifyLoginOtp(this.email, this.otp).subscribe({
      next: (body) => {
        this.isLoading = false;
        this.finishLogin(body);
      },
      error: (err) => {
        this.isLoading = false;
        this.otp = '';
        this.errorMessage = errorText(err, 'That code did not work. Please try again.');
        setTimeout(() => document.getElementById('otp')?.focus());
      },
    });
  }

  changeEmail() {
    this.otpSent = false;
    this.otp = '';
    this.errorMessage = '';
  }

  private startWait() {
    clearInterval(this.timer);
    this.wait = 45;
    this.timer = setInterval(() => { if (--this.wait <= 0) clearInterval(this.timer); }, 1000);
  }

  ngOnDestroy() {
    clearInterval(this.timer);
  }
}
