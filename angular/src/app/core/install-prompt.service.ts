import { Injectable, signal } from '@angular/core';

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

/** Captura o beforeinstallprompt para oferecer "Instalar app" no shell. */
@Injectable({ providedIn: 'root' })
export class InstallPromptService {
  readonly canInstall = signal(false);
  readonly isIos = signal(false);
  readonly installed = signal(false);
  private deferred: BeforeInstallPromptEvent | null = null;

  init(): void {
    if (typeof window === 'undefined') return;
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as { standalone?: boolean }).standalone === true;
    this.installed.set(standalone);
    const ua = navigator.userAgent;
    this.isIos.set(/iphone|ipad|ipod/i.test(ua) && !standalone);
    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      this.deferred = event as BeforeInstallPromptEvent;
      this.canInstall.set(true);
    });
    window.addEventListener('appinstalled', () => {
      this.deferred = null;
      this.canInstall.set(false);
      this.installed.set(true);
    });
  }

  async install(): Promise<void> {
    if (!this.deferred) return;
    await this.deferred.prompt();
    const { outcome } = await this.deferred.userChoice;
    if (outcome === 'accepted') this.canInstall.set(false);
    this.deferred = null;
  }
}
