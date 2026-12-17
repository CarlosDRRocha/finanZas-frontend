import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { ApiService } from '../core/api.service';
import { formatCurrency, mensagemErroApi, mesmoMes, percentual } from '../core/format';
import { CATEGORIAS_SAIDA } from '../core/models';

@Component({
  selector: 'app-orcamentos', standalone: true, imports: [FormsModule],
  template: `
    <header class="page-head"><div><h1>Orçamentos</h1>
      <p class="muted">Limite mensal por categoria, comparado com as saídas do mês atual.</p></div></header>
    @if (erro()) { <p class="erro">{{ erro() }}</p> }
    @for (cat of categorias; track cat.valor) {
      <section class="card">
        <div class="row-between"><strong>{{ cat.rotulo }}</strong>
          <span>{{ moeda(gasto(cat.valor)) }} @if (limite(cat.valor)) { / {{ moeda(limite(cat.valor)) }} }</span></div>
        @if (limite(cat.valor)) {
          <div class="bar"><div [class.alerta]="pct(gasto(cat.valor), limite(cat.valor)) >= 80"
            [style.width.%]="pct(gasto(cat.valor), limite(cat.valor))"></div></div>
        }
        <form class="inline-form" (ngSubmit)="salvar(cat.valor)">
          <input type="number" [name]="'limite-' + cat.valor" [(ngModel)]="limites[cat.valor]" min="0.01" step="0.01" placeholder="Limite mensal (R$)">
          <button class="primary">Salvar limite</button>
          @if (limite(cat.valor)) { <button type="button" class="ghost perigo" (click)="excluir(cat.valor)">Remover</button> }
        </form>
      </section>
    }`,
})
export class OrcamentosComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly categorias = CATEGORIAS_SAIDA;
  limites: Record<string, number> = {};
  private readonly salvos = signal<Record<string, number>>({});
  private readonly gastos = signal<Record<string, number>>({});
  readonly erro = signal('');
  readonly moeda = formatCurrency; readonly pct = percentual;
  limite(cat: string): number { return this.salvos()[cat] ?? 0; }
  gasto(cat: string): number { return this.gastos()[cat] ?? 0; }
  ngOnInit(): void { void this.carregar(); }
  private async carregar(): Promise<void> {
    try {
      const [orcamentos, saidas] = await Promise.all([
        firstValueFrom(this.api.orcamentos()), firstValueFrom(this.api.saidas()),
      ]);
      const mapa: Record<string, number> = {};
      for (const o of orcamentos) mapa[o.categoria] = Number(o.limite);
      this.salvos.set(mapa); this.limites = { ...mapa };
      const gastos: Record<string, number> = {};
      for (const s of saidas.filter((x) => mesmoMes(x.data, new Date()))) {
        gastos[s.categoria] = (gastos[s.categoria] ?? 0) + Number(s.valor);
      }
      this.gastos.set(gastos);
    } catch (e) { this.erro.set(mensagemErroApi(e, 'Os orçamentos')); }
  }
  async salvar(cat: string): Promise<void> {
    const valor = Number(this.limites[cat]);
    if (!(valor > 0)) { this.erro.set('Informe um limite maior que zero.'); return; }
    try { await firstValueFrom(this.api.salvarOrcamento(cat, valor)); await this.carregar(); }
    catch (e) { this.erro.set(mensagemErroApi(e, 'O orçamento')); }
  }
  async excluir(cat: string): Promise<void> {
    try { await firstValueFrom(this.api.excluirOrcamento(cat)); await this.carregar(); }
    catch (e) { this.erro.set(mensagemErroApi(e, 'A remoção do orçamento')); }
  }
}
