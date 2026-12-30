import { Component, OnDestroy, PLATFORM_ID, inject } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule, isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './not-found.component.html',
  styleUrls: ['./not-found.component.scss']
})
export class NotFoundComponent implements OnDestroy {
  countdown = 5;
  private timer?: ReturnType<typeof setInterval>;
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  constructor(private router: Router) {
    this.startRedirect();
  }

  startRedirect() {
    if (!this.isBrowser) return;
    this.timer = setInterval(() => {
      this.countdown--;
      if (this.countdown === 0) {
        clearInterval(this.timer);
        this.router.navigate(['/home']);
      }
    }, 1000);
  }

  /** Without this the redirect still fires after the visitor has moved to another page */
  ngOnDestroy() {
    clearInterval(this.timer);
  }
}
