import { CommonModule } from '@angular/common';
import { Component, ElementRef, HostListener, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Inject, PLATFORM_ID } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ShopService } from '../../../core/services/shop.service';
import { SiteService } from '../../../core/services/site.service';
import { ToastService } from '../../../core/services/toast.service';



@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule,
    FormsModule,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss'],
})
export class NavbarComponent {
  constructor(@Inject(PLATFORM_ID) private platformId: any,
    private route: Router) { }
  shop = inject(ShopService);
  site = inject(SiteService);
  private toast = inject(ToastService);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  menuOpen = false;
  isMobile = false;
  searchOpen = false;
  get cartCount() { return this.shop.cartCount(); }

  @HostListener('window:resize')
  onResize() {
    this.isMobile = window.innerWidth <= 992;
    if (!this.isMobile) {
      this.menuOpen = false;
      document.body.style.overflow = '';
    }
  }
  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.onResize();
    }
  }


  toggleMenu() {
    if (this.isMobile) {
      this.menuOpen = !this.menuOpen;
      document.body.style.overflow = this.menuOpen ? 'hidden' : '';
    }
  }

  viewHomeComponent() {
    this.route.navigate(['/home']);
  }
  viewProductComponent() {
    this.route.navigate(['/products'])
  }
  viewCollectionComponent() {
    this.route.navigate(['/collections'])
  }
  viewHelpCenterComponent() {
    this.route.navigate(['/help'])
  }
  viewAboutComponent() {
    this.route.navigate(['/account'])
  }
  viewCartComponent() {
    this.route.navigate(['/cart'])
  }
  openSearch() {
    this.searchOpen = !this.searchOpen;
    if (this.searchOpen) {
      setTimeout(() => this.host.nativeElement.querySelector<HTMLInputElement>('.search-bar input')?.focus());
    }
  }
  search(text: string) {
    this.searchOpen = false;
    this.route.navigate(['/products'], { queryParams: { q: text.trim() || null } });
  }
  @HostListener('document:keydown.escape')
  onEscape() {
    this.searchOpen = false;
    if (this.menuOpen) this.toggleMenu();
  }
  signOut() {
    this.shop.signOut();
    this.toast.show('You are signed out');
    this.route.navigate(['/home']);
  }
}
