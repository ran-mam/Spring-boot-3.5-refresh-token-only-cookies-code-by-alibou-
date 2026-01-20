import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AuthResponse, ChangePasswordRequest, LoginRequest, RegisterRequest } from '../model/user.model';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { TokenService } from './token.service';
import { Router } from '@angular/router';

export interface JwtPayload {
  sub: string; // email
  exp: number;
  iat: number;
  roles?: string[]; // optional roles if you include in JWT claims
  authorities?: string[]; // optional authorities/permissions
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private tokenService = inject(TokenService);
  private route = inject(Router);


  constructor(private http: HttpClient) { }

  register(data: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/register`, data, { withCredentials: true });
  }

  login(data: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/authenticate`, data, { withCredentials: true });
  }

  refreshToken(): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/refresh-token`, {}, { withCredentials: true });
  }

  logout(): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/auth/logout`, {}, { withCredentials: true }).pipe(
      tap(res => {
        // this.tokenService.clear();
        document.cookie = 'access_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
        document.cookie = 'refresh_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
        this.route.navigate(['/login'])
      })
    );
  }

  changePassword(data: ChangePasswordRequest): Observable<void> {
    return this.http.patch<void>(`${environment.apiUrl}/users`, data);
  }

  isLoggedIn(): boolean {
    return !!this.tokenService.getAccessToken();
  }

  // private decodeToken(tokenName = 'access_token'): JwtPayload | null {
  //   const token = this.getAccessToken(tokenName);
  //   if (!token) return null;
  //   return jwt_decode<JwtPayload>(token);
  // }

  getAccessToken(): string | null {
    return document.cookie.split('; ').find(row => row.startsWith('access_token='))?.split('=')[1] ?? null;
  }

  private decodeToken() {
    const token = this.getAccessToken();
    if (!token) return null;
    const payload = token.split('.')[1];
    return JSON.parse(atob(payload));
  }

  getRole() {
    const payload = this.decodeToken();
    return payload?.roles[0]['authority'] ?? undefined;
    // return payload?.roles ?? [];
  }
}
