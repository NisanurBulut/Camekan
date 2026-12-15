import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AccountService } from './account.service';

const api = `${environment.apiUrl}/account`;
const user = { email: 'a@b.com', displayName: 'Ada', token: 'new-token' };

// The constructor loads the current user, so set localStorage before this call.
function create() {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
  });
  return {
    service: TestBed.inject(AccountService),
    http: TestBed.inject(HttpTestingController),
  };
}

describe('AccountService', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => vi.restoreAllMocks());

  it('does not call the API without a token', async () => {
    const { service, http } = create();

    http.expectNone(`${api}/getcurrentuser`);
    expect(await firstValueFrom(service.currentUser$)).toBeNull();
  });

  it('loads the user and saves the new token', async () => {
    localStorage.setItem('token', 'old-token');
    const { service, http } = create();

    http.expectOne(`${api}/getcurrentuser`).flush(user);

    expect(await firstValueFrom(service.currentUser$)).toEqual(user);
    expect(localStorage.getItem('token')).toBe('new-token');
  });

  it('removes the token on 401', async () => {
    localStorage.setItem('token', 'old-token');
    const { service, http } = create();

    http.expectOne(`${api}/getcurrentuser`).flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(localStorage.getItem('token')).toBeNull();
    expect(await firstValueFrom(service.currentUser$)).toBeNull();
  });

  it('keeps the token on a server error', async () => {
    localStorage.setItem('token', 'old-token');
    const { service, http } = create();

    http.expectOne(`${api}/getcurrentuser`).flush(null, { status: 500, statusText: 'Server Error' });

    expect(localStorage.getItem('token')).toBe('old-token');
    expect(await firstValueFrom(service.currentUser$)).toBeNull();
  });

  it('keeps the token when the API is offline', () => {
    localStorage.setItem('token', 'old-token');
    const { http } = create();

    http.expectOne(`${api}/getcurrentuser`).error(new ProgressEvent('error'));

    expect(localStorage.getItem('token')).toBe('old-token');
  });

  // Known bug: for a deleted user the API answers 200 with an empty body, and currentUser$ stays silent.
  // authGuard then waits forever. Change it.fails to it when this is fixed.
  it.fails('emits a value when the API returns an empty user', () => {
    localStorage.setItem('token', 'old-token');
    const { service, http } = create();
    let emitted = false;
    service.currentUser$.subscribe(() => (emitted = true));

    http.expectOne(`${api}/getcurrentuser`).flush({ email: null, displayName: null, token: null });

    expect(emitted).toBe(true);
  });

  it('saves the token after login', async () => {
    const { service, http } = create();

    service.login({ email: 'a@b.com', password: 'x' }).subscribe();
    http.expectOne(`${api}/login`).flush(user);

    expect(localStorage.getItem('token')).toBe('new-token');
    expect(await firstValueFrom(service.currentUser$)).toEqual(user);
  });

  it('clears the session on logout', async () => {
    localStorage.setItem('token', 'old-token');
    const { service, http } = create();
    http.expectOne(`${api}/getcurrentuser`).flush(user);
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);

    service.logout();

    expect(localStorage.getItem('token')).toBeNull();
    expect(await firstValueFrom(service.currentUser$)).toBeNull();
    expect(navigate).toHaveBeenCalledWith('/');
  });
});
