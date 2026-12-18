import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { environment } from '../../environments/environment';
import { DemoDataService } from './demo-data.service';

/** In demo builds, answers API calls from in-memory sample data. */
export const demoInterceptor: HttpInterceptorFn = (req, next) => {
  if (!environment.demo || !req.url.startsWith(environment.apiUrl)) return next(req);
  return inject(DemoDataService).handle(req) ?? next(req);
};
