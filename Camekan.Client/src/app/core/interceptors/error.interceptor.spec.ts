import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { AccountService } from 'src/app/account/account.service';
import { errorInterceptor } from './error.interceptor';

describe('errorInterceptor', () => {
  const toastr = { error: vi.fn(), warning: vi.fn() };
  const account = { logout: vi.fn() };
  let client: HttpClient;
  let http: HttpTestingController;
  let navigate: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
        { provide: ToastrService, useValue: toastr },
        { provide: AccountService, useValue: account },
        // Returns the key, so the tests can check which text was asked for.
        { provide: TranslateService, useValue: { instant: (key: string) => key } },
      ],
    });
    client = TestBed.inject(HttpClient);
    http = TestBed.inject(HttpTestingController);
    navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
  });

  function fail(url: string, status: number, body: object | null = null) {
    let received: unknown;
    client.get(url).subscribe({ error: (error) => (received = error) });
    http.expectOne(url).flush(body, { status, statusText: 'Error' });
    return received;
  }

  it('shows a message for a wrong login, without logging out', () => {
    fail('/api/account/login', 401);

    expect(toastr.error).toHaveBeenCalledWith('ERROR.UNAUTHORIZED', undefined);
    expect(account.logout).not.toHaveBeenCalled();
  });

  it('logs out when a saved token is rejected', () => {
    localStorage.setItem('token', 'old-token');

    fail('/api/order', 401);

    expect(account.logout).toHaveBeenCalledTimes(1);
    expect(toastr.warning).toHaveBeenCalledWith('ERROR.SESSION_EXPIRED');
  });

  it('leaves the session check to AccountService', () => {
    localStorage.setItem('token', 'old-token');

    fail('/api/account/getcurrentuser', 401);

    expect(account.logout).not.toHaveBeenCalled();
  });

  it('passes validation errors to the caller without a toast', () => {
    const received = fail('/api/account/register', 400, { errors: ['Email is taken'] });

    expect(received).toEqual({ errors: ['Email is taken'] });
    expect(toastr.error).not.toHaveBeenCalled();
  });

  it('opens the not found page on 404', () => {
    fail('/api/product/999', 404);

    expect(navigate).toHaveBeenCalledWith('/not-found');
  });

  it('opens the server error page on 500', () => {
    fail('/api/product', 500, { message: 'boom' });

    expect(navigate).toHaveBeenCalledWith('/server-error', { state: { error: { message: 'boom' } } });
  });
});
