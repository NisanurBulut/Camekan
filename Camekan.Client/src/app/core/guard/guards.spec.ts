import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  provideRouter,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { firstValueFrom, Observable, of } from 'rxjs';
import { AccountService } from 'src/app/account/account.service';
import { authGuard } from './auth.guard';
import { basketGuard } from './basket.guard';
import { guestGuard } from './guest.guard';

function run(guard: CanActivateFn, user: object | null = null) {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: AccountService, useValue: { currentUser$: of(user) } },
    ],
  });
  return TestBed.runInInjectionContext(() =>
    guard({} as ActivatedRouteSnapshot, { url: '/order' } as RouterStateSnapshot),
  );
}

const serialize = (tree: unknown) =>
  TestBed.inject(Router).serializeUrl(tree as UrlTree);

describe('authGuard', () => {
  it('lets a logged in user pass', async () => {
    const result = await firstValueFrom(run(authGuard, {}) as Observable<boolean>);

    expect(result).toBe(true);
  });

  it('sends a guest to login and keeps the return url', async () => {
    const result = await firstValueFrom(run(authGuard) as Observable<UrlTree>);

    expect(serialize(result)).toContain('/account/login');
    expect(result.queryParams['returnUrl']).toBe('/order');
  });
});

describe('guestGuard', () => {
  it('lets a guest pass', async () => {
    const result = await firstValueFrom(run(guestGuard) as Observable<boolean>);

    expect(result).toBe(true);
  });

  it('sends a logged in user to the shop', async () => {
    const result = await firstValueFrom(run(guestGuard, {}) as Observable<UrlTree>);

    expect(serialize(result)).toBe('/shop');
  });
});

describe('basketGuard', () => {
  afterEach(() => localStorage.clear());

  it('passes when a basket exists', () => {
    localStorage.setItem('basket_id', 'abc');

    expect(run(basketGuard)).toBe(true);
  });

  it('sends the user to the basket page when there is no basket', () => {
    const result = run(basketGuard);

    expect(serialize(result)).toBe('/basket');
  });
});
