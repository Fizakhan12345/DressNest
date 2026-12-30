import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../../../core/services/site.service';
import { errorText } from '../../../../core/error-text';
import { ApiServiceService } from '../../../../authService/api-service.service';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.scss'
})
export class ContactComponent {
  private apiService = inject(ApiServiceService);

  store = inject(SiteService).store;

  form = { name: '', email: '', message: '' };
  sending = false;
  successMsg = '';
  errorMsg = '';

  sendMessage(): void {
    const { name, email, message } = this.form;

    if (!name || !email || !message) {
      this.errorMsg = 'Please fill all fields';
      return;
    }

    this.sending = true;
    this.successMsg = '';
    this.errorMsg = '';

    this.apiService.submitContact(this.form).subscribe({
      next: () => {
        this.successMsg = 'Message sent successfully!';
        this.form = { name: '', email: '', message: '' }; // form reset
        this.sending = false;
      },
      error: (err) => {
        this.errorMsg = errorText(err, 'Failed to send message. Please try again.');
        this.sending = false;
      }
    });
  }
}
