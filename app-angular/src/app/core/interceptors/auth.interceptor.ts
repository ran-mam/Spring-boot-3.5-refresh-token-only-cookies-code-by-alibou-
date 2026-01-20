import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { TokenService } from '../services/token.service';
import { AuthService } from '../services/auth.service';
import { catchError, switchMap, throwError } from 'rxjs';

let isRefreshing = false;

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenService = inject(TokenService);
  const authService = inject(AuthService);

  if (req.url.includes('/api/v1/auth')) {
    return next(req);
  }

  // const accessToken = tokenService.getAccessToken();


  // let authReq = req;

  // if (accessToken) {
  //   authReq = req.clone({
  //     setHeaders: {
  //       Authorization: `Bearer ${accessToken}`
  //     }
  //   });
  // }

  // return next(authReq).pipe(
  //   catchError(error => {
  //     if (error.status === 401 && !isRefreshing) {
  //       console.log(req)
  //       isRefreshing = true;
  //       return authService.refreshToken().pipe(
  //         switchMap(res => {
  //           isRefreshing = false;
  //           console.log(res);
  //           const newReq = req.clone({
  //             setHeaders: {
  //               Authorization: `Bearer ${res.accessToken}`
  //             }
  //           });
  //           return next(newReq);
  //         }),
  //         catchError(() => {
  //           console.log('error refresh token')
  //           isRefreshing = false;
  //           // authService.logout().subscribe();
  //           // tokenService.clear();
  //           return throwError(() => null);
  //         })
  //       );
  //     }
  //     return throwError(() => error);
  //   })
  // );

  // if (accessToken) {
  //   authReq = req.clone({
  //     setHeaders: {
  //       Authorization: `Bearer ${accessToken}`
  //     }
  //   });
  // }

  // const accessToken = authService.getAccessToken();

  // let authReq = req;

  // if (accessToken) {
  //   authReq = req.clone({
  //     setHeaders: {
  //       Authorization: `Bearer ${accessToken}`
  //     }
  //   });
  // }


  return next(req).pipe(
    catchError(error => {
      if (error instanceof HttpErrorResponse && error.status === 401 && error.error.message.includes('expired') && !isRefreshing) {
        isRefreshing = true;

        return authService.refreshToken().pipe(
          switchMap(res => {
            console.log(res)
            isRefreshing = false;
            document.cookie = `access_token=${res.access_token}; path=/`;
            document.cookie = `refresh_token=${res.refresh_token}; path=/`;
            const cloned = req.clone({
              setHeaders: { Authorization: `Bearer ${res.access_token}` }
            });
            return next(cloned);
          }),
          catchError(error => {
            isRefreshing = false;
            // tokenService.clear()
            return throwError(() => error);
          })
        );
      }
      // tokenService.clear()

      return throwError(() => error);
    })
  );

};
