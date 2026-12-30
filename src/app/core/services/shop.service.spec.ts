import { testProviders } from '../../testing/providers';
import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Address, ShopService } from './shop.service';

describe('ShopService', () => {
  let shop: ShopService;
  let http: HttpTestingController;
  // MySQL DECIMAL columns arrive as text
  const saree = { product_id: 7, name: 'Red saree', image: 'a.jpg', price: '1499.00' as unknown as number };

  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('user', JSON.stringify({ user_id: 3, email: 'a@b.in' }));
    TestBed.configureTestingModule({ providers: testProviders });
    shop = TestBed.inject(ShopService);
    http = TestBed.inject(HttpTestingController);
    shop.load();
  });
  afterEach(() => localStorage.clear());

  const add = (qty: number) => {
    shop.addToCart(saree, qty).subscribe({ error: () => {} });
    return http.expectOne(r => r.url.endsWith('/cart/add'));
  };

  it('sends the same body to /cart/add as before and adds up quantities', () => {
    const req = add(1);
    expect(req.request.body).toEqual({ user_id: 3, variant_id: 7, qty: 1 });
    req.flush({});
    add(2).flush({});
    expect(shop.cart().length).toBe(1);
    expect(shop.cartCount()).toBe(3);
    expect(shop.cartTotal()).toBe(4497);
  });

  it('leaves the cart alone when the server refuses', () => {
    add(1).flush({}, { status: 500, statusText: 'Error' });
    expect(shop.cart()).toEqual([]);
  });

  it('places an order, empties the cart and finds the order by email or phone', () => {
    add(2).flush({});
    const address = { name: 'A', email: 'A@b.in', phone: '+91 98765 43210' } as Address;
    const order = shop.placeOrder({ shipping: 149, shipMethod: 'xprs', payMethod: 'cod', address });
    expect(order.total).toBe(3147);
    expect(shop.cart()).toEqual([]);
    expect(shop.findOrder(order.id.toLowerCase(), 'a@b.in')).toBeTruthy();
    expect(shop.findOrder(order.id, '9876543210')).toBeTruthy();
    expect(shop.findOrder(order.id, 'someone@else.in')).toBeUndefined();
  });

  it('keeps carts of different users apart', () => {
    add(1).flush({});
    shop.signOut();
    expect(shop.cartCount()).toBe(0);
  });
});
