import { Routes } from '@angular/router';
import { ProductComponent } from './product/product/product.component';
import { HomeComponent } from './home/home/home.component';
import { CollectionComponent } from './collection/collection/collection.component';
import { HelpCenterComponent } from './HelpCenter/help-center/help-center.component';
import { AboutusComponent } from './Aboutus/aboutus/aboutus.component';
import { FaqComponent } from './HelpCenter/help-center/faq/faq/faq.component';
import { ContactComponent } from './HelpCenter/help-center/contact/contact/contact.component';
import { TrackOrderComponent } from './HelpCenter/help-center/TrackOrder/track-order/track-order.component';
import { AcountComponent } from './Acount/acount/acount.component';
import { CartComponent } from '../cart/cart/cart.component';
import { CheckoutComponent } from './checkout/checkout/checkout.component';
import { ProfileComponent } from './auth/profile/profile.component';
import { LoginComponent } from './login-component/login.component';
import { NotFoundComponent } from './not-page-found/not-found.component';
import { AdminLoginComponent } from './admin/admin-login.component';
import { AddProductComponent } from './admin/product-components/add-product.component';
import { ProductDetailComponent } from './product/product-detail/product-detail.component';
import { AdminDashboardComponent } from './admin/dashboard/admin-dashboard.component';
import { WishlistComponent } from './wishlist/wishlist.component';
import { OrdersComponent } from './orders/orders.component';
import { PolicyComponent } from './policy/policy.component';
import { adminGuard, authGuard } from './core/guards/auth.guard';

export const routes: Routes = [

  { path: '', component: HomeComponent },
    { path: 'home', component: HomeComponent },
  { path: 'products', component: ProductComponent },
  { path: 'products/:id', component: ProductDetailComponent },
  { path: 'collections', component: CollectionComponent },
  { path: 'collections/:slug', redirectTo: 'collections' },
  { path: 'wishlist', component: WishlistComponent },
  { path: 'orders', component: OrdersComponent, canActivate: [authGuard] },
  { path: 'about', component: AboutusComponent },
  { path: 'returns', component: PolicyComponent, data: { policy: 'returns' } },
  { path: 'shipping', component: PolicyComponent, data: { policy: 'shipping' } },
  { path: 'privacy', component: PolicyComponent, data: { policy: 'privacy' } },
  { path: 'payment', component: PolicyComponent, data: { policy: 'payment' } },
  // short addresses used around the site
  { path: 'faq', redirectTo: 'help/faq' },
  { path: 'contact', redirectTo: 'help/contact' },
  { path: 'track', redirectTo: 'help/track-order' },
  {
    path:'help',component:HelpCenterComponent
  }, 
  {
    path:'account',component:AcountComponent
  },
    {
    path:'login',component:LoginComponent
  },
  {
    path:'cart',component:CartComponent
  },
    {
    path:'help/faq',component:FaqComponent
  },
  {
    path:'check-out',component:CheckoutComponent, canActivate: [authGuard]
  },
    {
    path:'profile',component:ProfileComponent, canActivate: [authGuard]
  },
     {
    path:'help/contact',component:ContactComponent
  },
      {
    path:'help/track-order',component:TrackOrderComponent
  },
  {
  path: "admin", pathMatch: "full", component: AdminDashboardComponent, canActivate: [adminGuard]
},
{
  path: "admin/login",
 component:AdminLoginComponent
},
{
  path: "admin/products/:id", component: AddProductComponent, canActivate: [adminGuard]
},
{
  path: "admin/add-product",
component:AddProductComponent, canActivate: [adminGuard]},

   { path: '**', component: NotFoundComponent }

];
