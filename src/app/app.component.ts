import { Component, afterNextRender, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/component/navbar/navbar.component';
import { FooterComponent } from './shared/component/navbar/Footer/footer/footer.component';
import { ToastComponent } from './shared/component/toast/toast.component';
import { ShopService } from './core/services/shop.service';
import { SiteService } from './core/services/site.service';


@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet,NavbarComponent,FooterComponent,ToastComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'frontends';

  constructor() {
    const shop = inject(ShopService);
    const site = inject(SiteService);
    // Wait for the first render so the page matches the server-rendered HTML
    afterNextRender(() => { shop.load(); site.load(); });
  }
}
