import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Router } from '@angular/router';

export type AuthState = {
  token: string | null;
  role: string | null;
  name: string | null;
  email: string | null;
};

function readInitialState(): AuthState {
  try {
    return {
      token: localStorage.getItem('fcx_token'),
      role: localStorage.getItem('fcx_role'),
      name: localStorage.getItem('fcx_name'),
      email: localStorage.getItem('fcx_email')
    };
  } catch {
    return { token: null, role: null, name: null, email: null };
  }
}

@Injectable({ providedIn: 'root' })
export class AuthService {

  private _auth$ = new BehaviorSubject<AuthState>(readInitialState());
  readonly auth$ = this._auth$.asObservable();

  constructor(private router: Router) {
    console.log('[AuthService] initialized. token present:', !!this._auth$.value.token, '| role:', this._auth$.value.role);
  }

  get current() {
    return this._auth$.value;
  }

  isLoggedIn(): boolean {
    return !!this.current.token;
  }

  getRole(): string | null {
    return this.current.role;
  }

  getName(): string | null {
    return this.current.name || this.current.email;
  }

  getEmail(): string | null {
    return this.current.email;
  }

  isAdmin(): boolean {
    return this.current.role === 'ROLE_ADMIN';
  }

  hasRole(role: string): boolean {
    return this.current.role === role;
  }

  setAuthFromResponse(res: { token?: string; role?: string; name?: string; email?: string }) {
    const token = res?.token || null;
    const role = res?.role || null;
    const name = res?.name || null;
    const email = res?.email || null;

    if (token) localStorage.setItem('fcx_token', token);
    if (role) localStorage.setItem('fcx_role', role);
    if (name) localStorage.setItem('fcx_name', name);
    if (email) localStorage.setItem('fcx_email', email);
    localStorage.setItem('user', JSON.stringify(res));

    this._auth$.next({ token, role, name, email });
    console.log('[AuthService] Auth set — role:', role, '| token:', !!token);
  }

  logout() {
    localStorage.removeItem('fcx_token');
    localStorage.removeItem('fcx_role');
    localStorage.removeItem('fcx_name');
    localStorage.removeItem('fcx_email');
    localStorage.removeItem('user');

    this._auth$.next({ token: null, role: null, name: null, email: null });
    this.router.navigate(['/login']);
  }
}