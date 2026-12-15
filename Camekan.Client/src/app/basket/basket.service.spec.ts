import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from 'src/environments/environment';
import { IProduct } from '../shared/models/product.model';
import { BasketService } from './basket.service';

const url = `${environment.apiUrl}/basket`;
const book = { id: 1, name: 'Book', price: 10, pictureUrl: '', productBrand: 'b', productType: 't' } as IProduct;

describe('BasketService', () => {
  let service: BasketService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(BasketService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  // Answers the last save with the basket that was sent, like the API does.
  function answerSave() {
    const request = http.expectOne({ method: 'POST', url });
    request.flush(request.request.body);
  }

  it('has no total without a basket', () => {
    expect(service.basketTotal()).toBeNull();
  });

  it('shows the new item before the API answers', () => {
    service.addItemToBasket(book, 2);

    expect(service.basket()?.items[0].quantity).toBe(2);
    expect(localStorage.getItem('basket_id')).toBeNull();

    answerSave();

    expect(localStorage.getItem('basket_id')).toBe(service.basket()?.id);
  });

  it('adds the quantity when the same book is added again', () => {
    service.addItemToBasket(book);
    answerSave();
    service.addItemToBasket(book, 2);
    answerSave();

    expect(service.basket()?.items.length).toBe(1);
    expect(service.basket()?.items[0].quantity).toBe(3);
  });

  it('adds the shipping price to the total', () => {
    service.addItemToBasket(book, 3);
    answerSave();

    service.setShippingPrice({ id: 1, price: 5 } as Parameters<BasketService['setShippingPrice']>[0]);
    answerSave();

    expect(service.basketTotal()).toEqual({ shipping: 5, subTotal: 30, total: 35 });
  });

  it('goes back to the old basket when saving fails', () => {
    service.addItemToBasket(book);
    answerSave();

    service.incrementItemQuantity(service.basket()!.items[0]);
    http.expectOne({ method: 'POST', url }).flush(null, { status: 500, statusText: 'Server Error' });

    expect(service.basket()?.items[0].quantity).toBe(1);
  });

  it('deletes the basket when the last book is removed', () => {
    service.addItemToBasket(book);
    answerSave();

    service.decrementItemQuantity(service.basket()!.items[0]);
    http.expectOne(request => request.method === 'DELETE' && request.url === url).flush(null);

    expect(service.basket()).toBeNull();
    expect(localStorage.getItem('basket_id')).toBeNull();
  });
});
