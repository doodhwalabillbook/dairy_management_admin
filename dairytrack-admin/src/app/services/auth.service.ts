import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, BehaviorSubject } from 'rxjs';
import { tap, catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { AdminUser, LoginResponse } from '../models/models';

@Injectable({ providedIn: 'root' })
export class AuthService {

  private apiUrl = environment.apiUrl;

  private mockUser: AdminUser = {
    userId: 'admin-user-uuid',
    mobile: '9999999999',
    email: 'admin@dairytrack.com',
    role: 'ADMIN'
  };

  private currentUserSubject = new BehaviorSubject<AdminUser | null>(null);
  user$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    if (this.isLoggedIn()) {
      this.loadProfile();
    }
  }

  loadProfile(): void {
    this.getProfile().pipe(
      map(res => res.user),
      catchError(err => {
        console.warn('Auth session profile failed, using mock admin user.', err);
        return of(this.mockUser);
      })
    ).subscribe(user => {
      this.currentUserSubject.next(user);
    });
  }

  login(credentials: { email: string; password?: string }): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/api/v1/admin/login`, credentials).pipe(
      tap(res => {
        if (res && res.token) {
          localStorage.setItem('admin_token', res.token);
          this.loadProfile();
        }
      })
    );
  }

  forgotPassword(email: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/api/v1/admin/forgot-password`, { email });
  }

  resetPassword(payload: { email: string; token: string; newPassword?: string }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/api/v1/admin/reset-password`, payload);
  }

  getProfile(): Observable<{ user: AdminUser }> {
    return this.http.get<{ user: AdminUser }>(`${this.apiUrl}/api/v1/profile`);
  }

  logout(): void {
    localStorage.removeItem('admin_token');
    this.currentUserSubject.next(null);
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('admin_token');
  }
}