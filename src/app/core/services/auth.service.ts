import { Injectable, signal, computed, inject, Injector } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { LoginRequest, LoginResponse } from '../models/auth.model';
import { WalletService } from './wallet.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly API = '/api';
  private injector = inject(Injector); 

  private _token = signal<string | null>(
    localStorage.getItem('lb_token') ?? null
  );

  private _userId = signal<number | null>(
    (() => {
      try {
        const val = localStorage.getItem('lb_userId');
        return val ? Number(val) : null;
      } catch {
        return null;
      }
    })()
  );
  
  private _user = signal<{ id: string; name: string; email: string } | null>(
    (() => {
      try {
        return JSON.parse(localStorage.getItem('lb_user') || 'null');
      } catch {
        return null;
      }
    })()
  );

  readonly isAuthenticated = computed(() => !!this._token());
  readonly token = this._token.asReadonly();
  readonly user = this._user.asReadonly();

  constructor(private http: HttpClient, private router: Router) {}

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.API}/auth/login`, credentials).pipe(
      tap((res) => {
        this._token.set(res.token);
        this._user.set(res.user);
        localStorage.setItem('lb_token', res.token);
        localStorage.setItem('lb_user', JSON.stringify(res.user));
        this.router.navigate(['/dashboard']);
      }),
      catchError((err) => throwError(() => err))
    );
  }

  logout(): void {
    this._token.set(null);
    this._user.set(null);
    localStorage.removeItem('lb_token');
    localStorage.removeItem('lb_user');
    this.router.navigate(['/login']);
    this.injector.get(WalletService).clearData();
  }
}
