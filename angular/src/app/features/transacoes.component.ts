import { Component, inject, Input, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { ApiService } from '../core/api.service';
import { ToastService } from '../core/toast.service';
import { CurrencyMaskDirective } from '../shared/currency-mask.directive';
import { formatCurrency, formatDateBR, hojeISO, mensagemErroApi, mesmoMes, rotuloMes, somarValores } from '../core/format';
import {
  CATEGORIAS_ENTRADA, CATEGORIAS_SAIDA, rotuloCategoria,
  type Entrada, type Saida, type TipoLancamento,
} from '../core/models';

type Item = Entrada | Saida;

/** Shared list/create/edit/delete screen for entradas and saídas. */
@Component({
  selector: 'app-transacoes', standalone: true, imports: [FormsModule, CurrencyMaskDirective],
  template: `
    <header class="page-head">
      <div><h1>{{ tipo === 'entrada' ? 'Entradas' : 'Saídas' }}</h1>
      <p class="muted">{{ rotuloMes(mesRef) }} · Total: <strong>{{ moeda(totalMes()) }}</strong></p></div>
      <div class="month-nav">
        <button (click)="mudarMes(-1)" aria-label="Mês anterior">‹</button>
        <button (click)="mudarMes(1)" aria-label="Próximo mês">›</button>
      </div>
    </header>
    <section class="card">
      <h2>{{ editando() ? 'Editar' : 'Novo lançamento' }}</h2>
      <form class="grid form" (ngSubmit)="salvar()">
        <label>Descrição <input name="descricao" [(ngModel)]="form.descricao" required></label>
        <label>Valor (R$) <input appMoeda inputmode="numeric" name="valor" [(ngModel)]="form.valor" placeholder="0,00" required></label>
        <label>Data <input type="date" name="data" [(ngModel)]="form.data" required></label>
        <label>Categoria
          <select name="categoria" [(ngModel)]="form.categoria">
            @for (c of categorias; track c.valor) { <option [value]="c.valor">{{ c.rotulo }}</option> }
          </select></label>
        @if (tipo === 'saida') {
          <label>Tipo
            <select name="tipoSaida" [(ngModel)]="form.tipo">
              <option value="variável">Variável</option><option value="fixa">Fixa</option>
            </select></label>
        }
        <div class="actions">
          <button class="primary">{{ editando() ? 'Salvar' : 'Adicionar' }}</button>
          @if (editando()) { <button type="button" class="ghost" (click)="cancelar()">Cancelar</button> }
        </div>
      </form>
      @if (erro()) { <p class="erro">{{ erro() }}</p> }
    </section>
    <section class="card">
      @if (carregando()) { <p class="muted">Carregando…</p> }
      <ul class="list">
        @for (item of doMes(); track item.id) {
          <li>
            <div><strong>{{ item.descricao }}</strong>
              <small>{{ dataBR(item.data) }} · {{ categoria(item.categoria) }}</small></div>
            <strong [class.positivo]="tipo === 'entrada'" [class.negativo]="tipo === 'saida'">{{ moeda(item.valor) }}</strong>
            <button class="ghost" (click)="editar(item)">Editar</button>
            <button class="ghost perigo" (click)="excluir(item)">Excluir</button>
          </li>
        } @empty { <li class="muted">Nenhum lançamento neste mês.</li> }
      </ul>
    </section>`,
})
export class TransacoesComponent implements OnInit {
  @Input({ required: true }) tipo!: TipoLancamento;
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);
  mesRef = new Date();
  form = { descricao: '', valor: 0, data: hojeISO(), categoria: 'outros', tipo: 'variável' };
  readonly itens = signal<Item[]>([]);
  readonly editando = signal<Item | null>(null);
  readonly carregando = signal(false);
  readonly erro = signal('');
  readonly moeda = formatCurrency;
  readonly dataBR = formatDateBR;
  readonly categoria = rotuloCategoria;
  readonly rotuloMes = rotuloMes;
  get categorias() { return this.tipo === 'entrada' ? CATEGORIAS_ENTRADA : CATEGORIAS_SAIDA; }
  doMes(): Item[] { return this.itens().filter((i) => mesmoMes(i.data, this.mesRef)); }
  totalMes(): number { return somarValores(this.doMes()); }

  ngOnInit(): void { void this.carregar(); }
  mudarMes(delta: number): void {
    this.mesRef = new Date(this.mesRef.getFullYear(), this.mesRef.getMonth() + delta, 1);
  }
  private async carregar(): Promise<void> {
    this.carregando.set(true); this.erro.set('');
    try {
      const dados = this.tipo === 'entrada'
        ? await firstValueFrom(this.api.entradas())
        : await firstValueFrom(this.api.saidas());
      this.itens.set([...dados].sort((a, b) => b.data.localeCompare(a.data)));
    } catch (e) { this.erro.set(mensagemErroApi(e, 'Os lançamentos')); }
    finally { this.carregando.set(false); }
  }
  editar(item: Item): void {
    this.editando.set(item);
    this.form = {
      descricao: item.descricao, valor: item.valor, data: item.data.slice(0, 10),
      categoria: item.categoria, tipo: 'tipo' in item ? item.tipo : 'variável',
    };
  }
  cancelar(): void {
    this.editando.set(null);
    this.form = { descricao: '', valor: 0, data: hojeISO(), categoria: 'outros', tipo: 'variável' };
  }
  async salvar(): Promise<void> {
    this.erro.set('');
    const atual = this.editando();
    try {
      if (this.tipo === 'entrada') {
        const body = { descricao: this.form.descricao, valor: Number(this.form.valor), data: this.form.data,
          categoria: this.form.categoria, salario: this.form.categoria === 'salario' };
        if (atual) await firstValueFrom(this.api.atualizarEntrada(atual.id, body));
        else await firstValueFrom(this.api.criarEntrada(body));
      } else {
        const body = { descricao: this.form.descricao, valor: Number(this.form.valor), data: this.form.data,
          categoria: this.form.categoria, tipo: this.form.tipo };
        if (atual) await firstValueFrom(this.api.atualizarSaida(atual.id, body));
        else await firstValueFrom(this.api.criarSaida(body));
      }
      this.toast.success(atual ? 'Lançamento atualizado.' : 'Lançamento salvo.');
      this.cancelar(); await this.carregar();
    } catch (e) { this.toast.error(mensagemErroApi(e, 'O lançamento')); }
  }
  async excluir(item: Item): Promise<void> {
    if (!confirm(`Excluir "${item.descricao}"?`)) return;
    try {
      if (this.tipo === 'entrada') await firstValueFrom(this.api.excluirEntrada(item.id));
      else await firstValueFrom(this.api.excluirSaida(item.id));
      this.toast.success('Lançamento excluído.');
      await this.carregar();
    } catch (e) { this.toast.error(mensagemErroApi(e, 'A exclusão')); }
  }
}
