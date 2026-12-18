import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding, withHashLocation } from '@angular/router';
import { provideServiceWorker } from '@angular/service-worker';
import { routes } from './app.routes';
import { authInterceptor } from './core/auth.interceptor';
import { demoInterceptor } from './core/demo.interceptor';
import { environment } from '../environments/environment';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Hash URLs keep refresh/deep links working on GitHub Pages
    // (production and demo builds are served from a subpath there).
    provideRouter(routes, withComponentInputBinding(), ...(environment.production ? [withHashLocation()] : [])),
    provideHttpClient(withFetch(), withInterceptors([demoInterceptor, authInterceptor])),
    { provide: LOCALE_ID, useValue: 'pt-BR' },
    // PWA: cache só do app shell; API (Render) e Firebase nunca são cacheados.
    provideServiceWorker('ngsw-worker.js', {
      enabled: environment.production,
      registrationStrategy: 'registerWhenStable:30000',
    }),
  ],
};
