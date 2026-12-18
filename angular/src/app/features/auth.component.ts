import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';

function erroFirebase(error: unknown): string {
  const code = (error as { code?: string })?.code ?? '';
  const mapa: Record<string, string> = {
    'auth/invalid-credential': 'E-mail ou senha inválidos.',
    'auth/invalid-email': 'E-mail inválido.',
    'auth/user-not-found': 'Usuário não encontrado.',
    'auth/wrong-password': 'Senha incorreta.',
    'auth/email-already-in-use': 'Este e-mail já está cadastrado.',
    'auth/weak-password': 'A senha precisa ter pelo menos 6 caracteres.',
    'auth/too-many-requests': 'Muitas tentativas. Aguarde alguns minutos.',
    'auth/popup-closed-by-user': 'Login com Google cancelado.',
  };
  return mapa[code] ?? 'Não foi possível concluir. Verifique a configuração do Firebase e tente de novo.';
}

@Component({
  selector: 'app-login', standalone: true, imports: [FormsModule, RouterLink],
  template: `
    <section class="auth-card">
      <img class="auth-logo" src="finanzas_logo.svg" alt="FinanZas">
      <h1 class="sr-only">FinanZas</h1><p class="muted">Entre para ver suas finanças.</p>
      <form (ngSubmit)="entrar()">
        <label>E-mail <input type="email" name="email" [(ngModel)]="email" required autocomplete="email"></label>
        <label>Senha <input type="password" name="senha" [(ngModel)]="senha" required autocomplete="current-password"></label>
        @if (erro()) { <p class="erro">{{ erro() }}</p> }
        <button class="primary" [disabled]="ocupado()">{{ ocupado() ? 'Entrando…' : 'Entrar' }}</button>
      </form>
      <button class="ghost" (click)="google()" [disabled]="ocupado()">Entrar com Google</button>
      @if (demo) {
        <button class="primary" (click)="entrarDemo()">Entrar na demo</button>
        <p class="muted">Modo demonstração — dados de exemplo, sem cadastro.</p>
      }
      <p class="muted"><a routerLink="/esqueci-senha">Esqueci minha senha</a> · <a routerLink="/cadastro">Criar conta</a></p>
    </section>`,
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  email = ''; senha = '';
  readonly demo = this.auth.demo;
  readonly erro = signal(''); readonly ocupado = signal(false);
  async entrarDemo(): Promise<void> {
    this.auth.entrarDemo();
    await this.router.navigateByUrl('/');
  }
  async entrar(): Promise<void> {
    this.ocupado.set(true); this.erro.set('');
    try { await this.auth.login(this.email, this.senha); await this.router.navigateByUrl('/'); }
    catch (e) { this.erro.set(erroFirebase(e)); } finally { this.ocupado.set(false); }
  }
  async google(): Promise<void> {
    this.ocupado.set(true); this.erro.set('');
    try { await this.auth.loginGoogle(); await this.router.navigateByUrl('/'); }
    catch (e) { this.erro.set(erroFirebase(e)); } finally { this.ocupado.set(false); }
  }
}

@Component({
  selector: 'app-cadastro', standalone: true, imports: [FormsModule, RouterLink],
  template: `
    <section class="auth-card">
      <img class="auth-logo" src="finanzas_logo.svg" alt="FinanZas">
      <h1>Criar conta</h1><p class="muted">Comece a organizar seu dinheiro.</p>
      <form (ngSubmit)="cadastrar()">
        <label>Nome <input name="nome" [(ngModel)]="nome" autocomplete="name"></label>
        <label>E-mail <input type="email" name="email" [(ngModel)]="email" required autocomplete="email"></label>
        <label>Senha <input type="password" name="senha" [(ngModel)]="senha" required minlength="6" autocomplete="new-password"></label>
        @if (erro()) { <p class="erro">{{ erro() }}</p> }
        <button class="primary" [disabled]="ocupado()">{{ ocupado() ? 'Criando…' : 'Criar conta' }}</button>
      </form>
      <p class="muted">Já tem conta? <a routerLink="/login">Entrar</a></p>
    </section>`,
})
export class CadastroComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  nome = ''; email = ''; senha = '';
  readonly erro = signal(''); readonly ocupado = signal(false);
  async cadastrar(): Promise<void> {
    this.ocupado.set(true); this.erro.set('');
    try {
      await this.auth.cadastro(this.email, this.senha);
      if (this.nome.trim()) await this.auth.atualizarNome(this.nome.trim());
      await this.router.navigateByUrl('/');
    } catch (e) { this.erro.set(erroFirebase(e)); } finally { this.ocupado.set(false); }
  }
}

@Component({
  selector: 'app-esqueci-senha', standalone: true, imports: [FormsModule, RouterLink],
  template: `
    <section class="auth-card">
      <img class="auth-logo" src="finanzas_logo.svg" alt="FinanZas">
      <h1>Esqueci minha senha</h1>
      <p class="muted">Enviamos um link de redefinição para o seu e-mail.</p>
      <form (ngSubmit)="enviar()">
        <label>E-mail <input type="email" name="email" [(ngModel)]="email" required autocomplete="email"></label>
        @if (erro()) { <p class="erro">{{ erro() }}</p> }
        @if (ok()) { <p class="ok">{{ ok() }}</p> }
        <button class="primary" [disabled]="ocupado()">{{ ocupado() ? 'Enviando…' : 'Enviar link' }}</button>
      </form>
      <p class="muted"><a routerLink="/login">Voltar para o login</a></p>
    </section>`,
})
export class EsqueciSenhaComponent {
  private readonly auth = inject(AuthService);
  email = '';
  readonly erro = signal(''); readonly ok = signal(''); readonly ocupado = signal(false);
  async enviar(): Promise<void> {
    this.ocupado.set(true); this.erro.set(''); this.ok.set('');
    try { await this.auth.resetSenha(this.email); this.ok.set('Se o e-mail estiver cadastrado, o link foi enviado.'); }
    catch (e) { this.erro.set(erroFirebase(e)); } finally { this.ocupado.set(false); }
  }
}
