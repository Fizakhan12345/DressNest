import { testProviders } from '../../testing/providers';
import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Product, ShopService } from './shop.service';

describe('ShopService', () => {
  let shop: ShopService;
  let http: HttpTestingController;
  // MySQL DECIMAL columns arrive as text
  const row = { variant_id: 21, product_id: 7, name: 'Red saree', image: 'a.jpg', price: '1499.00', quantity: 2, size: 'M', stock_qty: 5 };
  const saree = { product_id: 7, name: 'Red saree', image: 'a.jpg', price: 1499 } as Product;
  const answer = (end: string, body: any) => http.expectOne(r => r.url.endsWith(end)).flush(body);

  function start(user: any) {
    localStorage.clear();
    if (user) localStorage.setItem('user', JSON.stringify(user));
    TestBed.configureTestingModule({ providers: testProviders });
    shop = TestBed.inject(ShopService);
    http = TestBed.inject(HttpTestingController);
    shop.load();
  }
  afterEach(() => localStorage.clear());

  it('reads the cart from the backend and adds it up', () => {
    start({ user_id: 3 });
    answer('/cart', [row]);
    expect(shop.cartCount()).toBe(2);
    expect(shop.cartTotal()).toBe(2998);
  });

  it('sends the size (variant_id), not the product id', () => {
    start({ user_id: 3 });
    answer('/cart', []);
    shop.addToCart(21, 1).subscribe();
    const req = http.expectOne(r => r.url.endsWith('/cart/add'));
    expect(req.request.body).toEqual({ user_id: 3, variant_id: 21, qty: 1 });
    req.flush({});
    answer('/cart', [row]);
    expect(shop.cart()[0].size).toBe('M');
  });

  it('undoes a wishlist change that the backend refuses', () => {
    start({ user_id: 3 });
    shop.toggleWish(saree);
    expect(shop.isWished(7)).toBeTrue();
    http.expectOne(r => r.url.endsWith('/wishlist/7')).flush({}, { status: 500, statusText: 'Error' });
    expect(shop.isWished(7)).toBeFalse();
  });

  it('keeps a guest wishlist in the browser', () => {
    start(null);
    shop.toggleWish(saree);
    http.expectNone(r => r.url.includes('/wishlist'));
    expect(JSON.parse(localStorage.getItem('wishlist_guest')!).length).toBe(1);
  });
});
