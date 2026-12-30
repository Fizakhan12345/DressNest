import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiServiceService } from '../../authService/api-service.service';
import { ToastService } from '../../core/services/toast.service';
import { errorText } from '../../core/error-text';

@Component({
  selector: 'app-acount',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './acount.component.html',
  styleUrl: './acount.component.scss',
})
export class AcountComponent {
  step = 1;
  email = '';
  otp = '';
  password = '';
  confirmPassword = '';
  isLoading = false;
  errorMessage = '';

  private toast = inject(ToastService);

  constructor(private router: Router, private api: ApiServiceService) {}

  handleSubmit() {
    if (this.step === 1) this.sendOtp();
    else if (this.step === 2) this.verifyOtp();
    else if (this.step === 3) this.savePassword();
  }

  sendOtp() {
    this.isLoading = true;
    this.errorMessage = '';

    this.api.sendOtp(this.email).subscribe({
      next: (res) => {
        this.isLoading = false;
        this.step = 2;
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = errorText(err, 'Failed to send OTP');
      },
    });
  }

  verifyOtp() {
    this.isLoading = true;
    this.errorMessage = '';

    this.api.verifyOtp(this.email, this.otp).subscribe({
      next: (res) => {
        this.isLoading = false;
        this.step = 3;
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = errorText(err, 'Invalid OTP');
      },
    });
  }

  // STEP 3: CREATE ACCOUNT
  savePassword() {
    if (this.password !== this.confirmPassword) {
      this.errorMessage = 'Passwords do not match!';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const payload = {
      email: this.email,
      password: this.password,
      first_name: '',
      last_name: '',
    };

    this.api.createAccount(payload).subscribe({
      next: (res) => {
        this.isLoading = false;
        this.toast.show('Account created successfully. Please log in.');
        this.router.navigate(['/login']);
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = errorText(err, 'Failed to create account');
      },
    });
  }
}
