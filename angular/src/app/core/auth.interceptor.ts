import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { from, switchMap } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

/** Attaches the Firebase ID token only to requests to the FinanZas API. */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(environment.apiUrl)) return next(req);
  const auth = inject(AuthService);
  return from(auth.idToken()).pipe(
    switchMap((token) => next(token
      ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : req)),
  );
};
