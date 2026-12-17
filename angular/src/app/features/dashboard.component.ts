import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { ApiService } from '../core/api.service';
import { formatCurrency, mensagemErroApi, mesISO, percentual, rotuloMes } from '../core/format';
import { rotuloCategoria, type InsightsResumo, type LancamentoRapido } from '../core/models';

@Component({
  selector: 'app-dashboard', standalone: true, imports: [FormsModule],
  template: `
    <header class="page-head">
      <div><h1>Dashboard</h1><p class="muted">{{ rotuloMes(mesRef) }}</p></div>
      <div class="month-nav">
        <button (click)="mudarMes(-1)" aria-label="Mês anterior">‹</button>
        <button (click)="mudarMes(1)" aria-label="Próximo mês">›</button>
      </div>
    </header>
    <section class="card">
      <h2>Lançamento rápido</h2>
      <form class="inline-form" (ngSubmit)="interpretar()">
        <input name="texto" [(ngModel)]="texto" placeholder="Ex.: gastei 50 no mercado" required>
        <button class="primary">Interpretar</button>
      </form>
      @if (rascunho(); as r) {
        <p>{{ r.tipo === 'entrada' ? 'Entrada' : 'Saída' }} de <strong>{{ moeda(r.valor) }}</strong>
           em {{ categoria(r.categoria) }} — {{ r.descricao }} ({{ r.data }})</p>
        @if (!r.confirmado) { <button class="primary" (click)="confirmar()">Confirmar lançamento</button> }
        @else { <p class="ok">Lançamento salvo.</p> }
      }
    </section>
    @if (erro()) { <p class="erro">{{ erro() }}</p> }
    @if (carregando()) { <p class="muted">Carregando resumo…</p> }
    @if (insights(); as i) {
      <section class="grid cards">
        <article class="card"><span>Entradas</span><strong class="positivo">{{ moeda(i.totalEntradas) }}</strong></article>
        <article class="card"><span>Saídas</span><strong class="negativo">{{ moeda(i.totalSaidas) }}</strong></article>
        <article class="card"><span>Saldo</span><strong>{{ moeda(i.saldo) }}</strong></article>
        <article class="card"><span>Pode gastar</span><strong>{{ moeda(i.podeGastar) }}</strong></article>
      </section>
      <section class="card">
        <h2>Gastos por categoria</h2>
        @for (c of i.gastosPorCategoria; track c.categoria) {
          <div class="bar-row"><span>{{ categoria(c.categoria) }}</span>
            <div class="bar"><div [style.width.%]="pct(c.total, i.totalSaidas)"></div></div>
            <strong>{{ moeda(c.total) }}</strong></div>
        } @empty { <p class="muted">Sem gastos neste mês.</p> }
      </section>
      <section class="card">
        <h2>Orçamentos</h2>
        @for (o of i.orcamentos; track o.categoria) {
          <div class="bar-row"><span>{{ categoria(o.categoria) }}</span>
            <div class="bar"><div [class.alerta]="o.status !== 'ok'" [style.width.%]="pct(o.gasto, o.limite)"></div></div>
            <strong>{{ moeda(o.gasto) }} / {{ moeda(o.limite) }}</strong></div>
        } @empty { <p class="muted">Nenhum orçamento definido.</p> }
      </section>
    }`,
})
export class DashboardComponent implements OnInit {
  private readonly api = inject(ApiService);
  mesRef = new Date();
  texto = '';
  readonly insights = signal<InsightsResumo | null>(null);
  readonly rascunho = signal<LancamentoRapido | null>(null);
  readonly carregando = signal(false);
  readonly erro = signal('');
  readonly moeda = formatCurrency;
  readonly categoria = rotuloCategoria;
  readonly rotuloMes = rotuloMes;
  readonly pct = percentual;

  ngOnInit(): void { void this.carregar(); }
  mudarMes(delta: number): void {
    this.mesRef = new Date(this.mesRef.getFullYear(), this.mesRef.getMonth() + delta, 1);
    void this.carregar();
  }
  private async carregar(): Promise<void> {
    this.carregando.set(true); this.erro.set('');
    try {
      await firstValueFrom(this.api.gerarRecorrentes()).catch(() => undefined);
      this.insights.set(await firstValueFrom(this.api.insights(mesISO(this.mesRef))));
    } catch (e) { this.erro.set(mensagemErroApi(e, 'O resumo do mês')); }
    finally { this.carregando.set(false); }
  }
  async interpretar(): Promise<void> {
    this.erro.set('');
    try { this.rascunho.set(await firstValueFrom(this.api.lancamentoRapido(this.texto, false))); }
    catch (e) { this.erro.set(mensagemErroApi(e, 'O lançamento rápido')); }
  }
  async confirmar(): Promise<void> {
    try {
      this.rascunho.set(await firstValueFrom(this.api.lancamentoRapido(this.texto, true)));
      this.texto = ''; await this.carregar();
    } catch (e) { this.erro.set(mensagemErroApi(e, 'O lançamento rápido')); }
  }
}
