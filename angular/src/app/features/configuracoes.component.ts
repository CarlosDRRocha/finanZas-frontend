import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { mensagemErroApi } from '../core/format';
import type { WhatsappVinculos } from '../core/models';

@Component({
  selector: 'app-configuracoes', standalone: true, imports: [FormsModule],
  template: `
    <header class="page-head"><h1>Configurações</h1></header>
    @if (erro()) { <p class="erro">{{ erro() }}</p> }
    @if (ok()) { <p class="ok">{{ ok() }}</p> }
    <section class="card"><h2>Conta</h2>
      <p class="muted">{{ auth.user()?.email }}</p>
      <form class="grid form" (ngSubmit)="salvarNome()">
        <label>Nome <input name="nome" [(ngModel)]="nome"></label>
        <button class="primary">Salvar nome</button>
      </form>
      @if (auth.temSenha) {
        <form class="grid form" (ngSubmit)="trocarSenha()">
          <label>Senha atual <input type="password" name="senhaAtual" [(ngModel)]="senhaAtual" required></label>
          <label>Nova senha <input type="password" name="novaSenha" [(ngModel)]="novaSenha" required minlength="6"></label>
          <button class="primary">Alterar senha</button>
        </form>
        <form class="grid form" (ngSubmit)="trocarEmail()">
          <label>Senha atual <input type="password" name="senhaAtualEmail" [(ngModel)]="senhaAtual" required></label>
          <label>Novo e-mail <input type="email" name="novoEmail" [(ngModel)]="novoEmail" required></label>
          <button class="primary">Alterar e-mail</button>
        </form>
      }
    </section>
    <section class="card"><h2>WhatsApp</h2>
      @if (vinculos(); as v) {
        <p>{{ v.vinculado ? 'Vinculado: ' + v.numeros.join(', ') : 'Nenhum número vinculado.' }}</p>
      }
      @if (codigo()) { <p>Envie <strong>CONECTAR {{ codigo() }}</strong> para o bot em até 10 minutos.
        @if (whatsappUrl) { <a [href]="whatsappUrl" target="_blank" rel="noreferrer">Abrir WhatsApp</a> }</p> }
      <div class="actions">
        <button class="primary" (click)="gerarCodigo()">Gerar código de vínculo</button>
        <button class="ghost perigo" (click)="desvincular()">Desvincular</button>
      </div>
    </section>
    <section class="card"><h2>Dados (CSV)</h2>
      <div class="actions">
        <button class="primary" (click)="exportar()">Exportar CSV</button>
        <label class="file">Importar CSV <input type="file" accept=".csv,text/csv" (change)="importar($event)"></label>
      </div>
      <p class="muted">Formato do backend: tipo,descricao,categoria,valor,data. Linhas inválidas são ignoradas e reportadas.</p>
    </section>
    <section class="card"><button class="ghost perigo" (click)="sair()">Sair</button></section>`,
})
export class ConfiguracoesComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);
  nome = ''; senhaAtual = ''; novaSenha = ''; novoEmail = '';
  readonly vinculos = signal<WhatsappVinculos | null>(null);
  readonly codigo = signal('');
  readonly erro = signal(''); readonly ok = signal('');
  readonly whatsappUrl = environment.whatsappNumber
    ? `https://wa.me/${environment.whatsappNumber.replace(/\D/g, '')}` : null;
  ngOnInit(): void {
    this.nome = this.auth.user()?.displayName ?? '';
    void this.carregarVinculos();
  }
  private async carregarVinculos(): Promise<void> {
    try { this.vinculos.set(await firstValueFrom(this.api.whatsappVinculos())); }
    catch (e) { this.erro.set(mensagemErroApi(e, 'O vínculo do WhatsApp')); }
  }
  async salvarNome(): Promise<void> {
    try { await this.auth.atualizarNome(this.nome); this.ok.set('Nome atualizado.'); }
    catch { this.erro.set('Não foi possível atualizar o nome.'); }
  }
  async trocarSenha(): Promise<void> {
    try { await this.auth.alterarSenha(this.senhaAtual, this.novaSenha); this.ok.set('Senha alterada.'); }
    catch { this.erro.set('Não foi possível alterar a senha. Confira a senha atual.'); }
  }
  async trocarEmail(): Promise<void> {
    try {
      await this.auth.alterarEmail(this.senhaAtual, this.novoEmail);
      this.ok.set('Enviamos um link de verificação para o novo e-mail.');
    } catch { this.erro.set('Não foi possível alterar o e-mail. Confira a senha atual.'); }
  }
  async gerarCodigo(): Promise<void> {
    try { this.codigo.set((await firstValueFrom(this.api.whatsappCodigo())).codigo); }
    catch (e) { this.erro.set(mensagemErroApi(e, 'O código do WhatsApp')); }
  }
  async desvincular(): Promise<void> {
    if (!confirm('Desvincular o WhatsApp?')) return;
    try { await firstValueFrom(this.api.whatsappDesvincular()); this.codigo.set(''); await this.carregarVinculos(); }
    catch (e) { this.erro.set(mensagemErroApi(e, 'A desvinculação')); }
  }
  async exportar(): Promise<void> {
    try {
      const blob = await firstValueFrom(this.api.exportarCsv());
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'finanzas-transacoes.csv'; a.click();
      URL.revokeObjectURL(url);
    } catch (e) { this.erro.set(mensagemErroApi(e, 'A exportação')); }
  }
  async importar(event: Event): Promise<void> {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    try {
      const r = await firstValueFrom(this.api.importarCsv(file));
      this.ok.set(`Importadas: ${r.importadas}. Ignoradas: ${r.ignoradas}.`);
    } catch (e) { this.erro.set(mensagemErroApi(e, 'A importação')); }
  }
  async sair(): Promise<void> {
    await this.auth.logout();
    await this.router.navigateByUrl('/login');
  }
}
