import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth.service';

@Component({
  selector: 'app-root', standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    @if (auth.user()) {
      <div class="shell">
        <aside>
          <a class="brand" routerLink="/">FinanZas</a>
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
            <button class="ghost" (click)="sair()">Sair</button>
          </div>
        </aside>
        <main><router-outlet /></main>
      </div>
    } @else {
      <main class="auth-main"><router-outlet /></main>
    }`,
})
export class App {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  async sair(): Promise<void> {
    await this.auth.logout();
    await this.router.navigateByUrl('/login');
  }
}
