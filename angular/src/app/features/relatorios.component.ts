import { Component, inject, OnInit, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ApiService } from '../core/api.service';
import { formatCurrency, formatDateBR, mensagemErroApi, mesmoMes, percentual, rotuloMes, somarValores } from '../core/format';
import { rotuloCategoria, type Entrada, type Saida } from '../core/models';
import { categorySlices, monthlySeries, type ChartSlice, type MonthTotals } from '../core/charts';
import { BarChartComponent, DonutChartComponent } from '../shared/charts.component';

@Component({
  selector: 'app-relatorios', standalone: true, imports: [BarChartComponent, DonutChartComponent],
  template: `
    <header class="page-head"><div><h1>Relatórios</h1><p class="muted">{{ rotuloMes(mesRef) }}</p></div>
      <div class="month-nav">
        <button (click)="mudarMes(-1)" aria-label="Mês anterior">‹</button>
        <button (click)="mudarMes(1)" aria-label="Próximo mês">›</button>
      </div></header>
    @if (erro()) { <p class="erro">{{ erro() }}</p> }
    <section class="grid cards">
      <article class="card"><span>Entradas</span><strong class="positivo">{{ moeda(totalEntradas()) }}</strong></article>
      <article class="card"><span>Saídas</span><strong class="negativo">{{ moeda(totalSaidas()) }}</strong></article>
      <article class="card"><span>Saldo</span><strong>{{ moeda(totalEntradas() - totalSaidas()) }}</strong></article>
      <article class="card"><span>Taxa de poupança</span><strong>{{ poupanca().toFixed(1) }}%</strong></article>
    </section>
    <section class="card"><h2>Entradas × saídas (últimos 6 meses)</h2>
      <app-bar-chart [data]="serieMensal()"
        ariaLabel="Entradas e saídas dos últimos seis meses" />
    </section>
    <section class="card"><h2>Saídas por categoria</h2>
      <app-donut-chart [slices]="fatiasCategoria()"
        ariaLabel="Participação das saídas por categoria neste mês" />
    </section>
    <section class="card"><h2>Fixas × variáveis</h2>
      <p>Fixas: <strong>{{ moeda(fixas()) }}</strong> · Variáveis: <strong>{{ moeda(variaveis()) }}</strong></p>
    </section>
    <section class="card"><h2>Lançamentos do mês</h2><ul class="list">
      @for (item of lancamentos(); track item.tipo + item.id) {
        <li><div><strong>{{ item.descricao }}</strong><small>{{ dataBR(item.data) }} · {{ categoria(item.categoria) }}</small></div>
          <strong [class.positivo]="item.tipo === 'entrada'" [class.negativo]="item.tipo === 'saida'">{{ moeda(item.valor) }}</strong></li>
      } @empty { <li class="muted">Nenhum lançamento neste mês.</li> }
    </ul></section>`,
})
export class RelatoriosComponent implements OnInit {
  private readonly api = inject(ApiService);
  mesRef = new Date();
  private readonly entradas = signal<Entrada[]>([]);
  private readonly saidas = signal<Saida[]>([]);
  readonly erro = signal('');
  readonly moeda = formatCurrency; readonly dataBR = formatDateBR;
  readonly categoria = rotuloCategoria; readonly rotuloMes = rotuloMes; readonly pct = percentual;
  ngOnInit(): void { void this.carregar(); }
  mudarMes(delta: number): void { this.mesRef = new Date(this.mesRef.getFullYear(), this.mesRef.getMonth() + delta, 1); }
  private async carregar(): Promise<void> {
    try {
      const [e, s] = await Promise.all([firstValueFrom(this.api.entradas()), firstValueFrom(this.api.saidas())]);
      this.entradas.set(e); this.saidas.set(s);
    } catch (err) { this.erro.set(mensagemErroApi(err, 'Os relatórios')); }
  }
  private entradasMes(): Entrada[] { return this.entradas().filter((e) => mesmoMes(e.data, this.mesRef)); }
  private saidasMes(): Saida[] { return this.saidas().filter((s) => mesmoMes(s.data, this.mesRef)); }
  totalEntradas(): number { return somarValores(this.entradasMes()); }
  totalSaidas(): number { return somarValores(this.saidasMes()); }
  poupanca(): number {
    const total = this.totalEntradas();
    return total > 0 ? ((total - this.totalSaidas()) / total) * 100 : 0;
  }
  fixas(): number { return somarValores(this.saidasMes().filter((s) => s.tipo === 'fixa')); }
  variaveis(): number { return this.totalSaidas() - this.fixas(); }
  porCategoria(): Array<{ categoria: string; total: number }> {
    const mapa = new Map<string, number>();
    for (const s of this.saidasMes()) mapa.set(s.categoria, (mapa.get(s.categoria) ?? 0) + Number(s.valor));
    return [...mapa.entries()].map(([categoria, total]) => ({ categoria, total }))
      .sort((a, b) => b.total - a.total);
  }
  serieMensal(): MonthTotals[] {
    return monthlySeries(this.entradas(), this.saidas(), this.mesRef, 6);
  }
  fatiasCategoria(): ChartSlice[] {
    return categorySlices(this.porCategoria(), rotuloCategoria);
  }
  lancamentos(): Array<{ id: number; tipo: string; descricao: string; data: string; categoria: string; valor: number }> {
    return [
      ...this.entradasMes().map((e) => ({ ...e, tipo: 'entrada' })),
      ...this.saidasMes().map((s) => ({ ...s, tipo: 'saida' })),
    ].sort((a, b) => b.data.localeCompare(a.data));
  }
}
