import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth.service';
import { ThemeService } from './core/theme.service';
import { ToastComponent } from './shared/toast.component';
import { InstallPromptService } from './core/install-prompt.service';

@Component({
  selector: 'app-root', standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ToastComponent],
  template: `
    @if (auth.user()) {
      <div class="shell">
        <aside>
          <a class="brand" routerLink="/"><img class="brand-icon" src="finanzas_icon.svg" alt="">FinanZas</a>
          <nav>
            <a routerLink="/" routerLinkActive="ativo" [routerLinkActiveOptions]="{ exact: true }">Dashboard</a>
            <a routerLink="/entradas" routerLinkActive="ativo">Entradas</a>
            <a routerLink="/saidas" routerLinkActive="ativo">Saídas</a>
            <a routerLink="/metas" routerLinkActive="ativo">Metas</a>
            <a routerLink="/orcamentos" routerLinkActive="ativo">Orçamentos</a>
            <a routerLink="/recorrentes" routerLinkActive="ativo">Recorrências</a>
            <a routerLink="/relatorios" routerLinkActive="ativo">Relatórios</a>
            <a routerLink="/configuracoes" routerLinkActive="ativo">Configurações</a>
          </nav>
          <div class="user-box">
            <span>{{ auth.user()?.displayName || auth.user()?.email }}</span>
            <button class="ghost" (click)="tema.toggle()"
              [attr.aria-label]="tema.theme() === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'">
              {{ tema.theme() === 'dark' ? '☀ Tema claro' : '☾ Tema escuro' }}</button>
            @if (install.canInstall()) {
              <button class="ghost" (click)="install.install()">Instalar app</button>
            }
            <button class="ghost" (click)="sair()">Sair</button>
          </div>
        </aside>
        <main>
          @if (auth.demo) { <p class="demo-banner">Modo demonstração — dados de exemplo, nada é salvo no servidor.</p> }
          <router-outlet />
        </main>
      </div>
    } @else {
      <main class="auth-main"><router-outlet /></main>
    }
    @if (!auth.user() && install.canInstall()) {
      <button class="install-fab" (click)="install.install()">Instalar app</button>
    }
    @if (!auth.user() && install.isIos() && !install.installed()) {
      <p class="install-hint">Para instalar no iPhone: toque em Compartilhar e depois em "Adicionar à Tela de Início".</p>
    }
    <app-toasts />`,
})
export class App implements OnInit {
  readonly auth = inject(AuthService);
  readonly tema = inject(ThemeService);
  readonly install = inject(InstallPromptService);
  ngOnInit(): void { this.tema.init(); this.install.init(); }
  private readonly router = inject(Router);
  async sair(): Promise<void> {
    await this.auth.logout();
    await this.router.navigateByUrl('/login');
  }
}
