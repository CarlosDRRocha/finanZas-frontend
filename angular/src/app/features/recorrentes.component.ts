import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { ApiService } from '../core/api.service';
import { ToastService } from '../core/toast.service';
import { CurrencyMaskDirective } from '../shared/currency-mask.directive';
import { formatCurrency, mensagemErroApi } from '../core/format';
import { CATEGORIAS_SAIDA, rotuloCategoria, type Recorrente, type RecorrenteInput } from '../core/models';

const VAZIO: RecorrenteInput = {
  descricao: '', valor: 0, tipoTransacao: 'saida', categoriaSaida: 'outros',
  tipoSaida: 'fixa', salario: false, diaVencimento: 5, ativa: true,
};

@Component({
  selector: 'app-recorrentes', standalone: true, imports: [FormsModule, CurrencyMaskDirective],
  template: `
    <header class="page-head"><div><h1>Recorrências</h1>
      <p class="muted">Lançamentos que se repetem todo mês.</p></div>
      <button class="ghost" (click)="gerar()">Gerar do mês</button></header>
    <section class="card"><h2>{{ editando() ? 'Editar' : 'Nova recorrência' }}</h2>
      <form class="grid form" (ngSubmit)="salvar()">
        <label>Descrição <input name="descricao" [(ngModel)]="form.descricao" required></label>
        <label>Valor (R$) <input appMoeda inputmode="numeric" name="valor" [(ngModel)]="form.valor" placeholder="0,00" required></label>
        <label>Tipo <select name="tipoTransacao" [(ngModel)]="form.tipoTransacao">
          <option value="saida">Saída</option><option value="entrada">Entrada</option></select></label>
        <label>Categoria <select name="categoriaSaida" [(ngModel)]="form.categoriaSaida">
          @for (c of categorias; track c.valor) { <option [value]="c.valor">{{ c.rotulo }}</option> }
        </select></label>
        <label>Dia do mês <input type="number" name="diaVencimento" [(ngModel)]="form.diaVencimento" min="1" max="28" required></label>
        <label class="check"><input type="checkbox" name="ativa" [(ngModel)]="form.ativa"> Ativa</label>
        <div class="actions"><button class="primary">{{ editando() ? 'Salvar' : 'Criar' }}</button>
        @if (editando()) { <button type="button" class="ghost" (click)="cancelar()">Cancelar</button> }</div>
      </form>
      @if (erro()) { <p class="erro">{{ erro() }}</p> } @if (ok()) { <p class="ok">{{ ok() }}</p> }
    </section>
    <section class="card"><ul class="list">
      @for (r of itens(); track r.id) {
        <li [class.inativo]="!r.ativa">
          <div><strong>{{ r.descricao }}</strong>
            <small>Dia {{ r.diaVencimento }} · {{ categoria(r.categoriaSaida) }} · {{ r.ativa ? 'ativa' : 'pausada' }}</small></div>
          <strong [class.positivo]="r.tipoTransacao === 'entrada'" [class.negativo]="r.tipoTransacao === 'saida'">{{ moeda(r.valor) }}</strong>
          <button class="ghost" (click)="alternar(r)">{{ r.ativa ? 'Pausar' : 'Ativar' }}</button>
          <button class="ghost" (click)="editar(r)">Editar</button>
          <button class="ghost perigo" (click)="excluir(r)">Excluir</button>
        </li>
      } @empty { <li class="muted">Nenhuma recorrência ainda.</li> }
    </ul></section>`,
})
export class RecorrentesComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);
  readonly categorias = CATEGORIAS_SAIDA;
  form: RecorrenteInput = { ...VAZIO };
  readonly itens = signal<Recorrente[]>([]);
  readonly editando = signal<Recorrente | null>(null);
  readonly erro = signal(''); readonly ok = signal('');
  readonly moeda = formatCurrency; readonly categoria = rotuloCategoria;
  ngOnInit(): void { void this.carregar(); }
  private async carregar(): Promise<void> {
    try { this.itens.set(await firstValueFrom(this.api.recorrentes())); }
    catch (e) { this.erro.set(mensagemErroApi(e, 'As recorrências')); }
  }
  editar(r: Recorrente): void { this.editando.set(r); this.form = { ...r }; }
  cancelar(): void { this.editando.set(null); this.form = { ...VAZIO }; }
  async salvar(): Promise<void> {
    const body = { ...this.form, valor: Number(this.form.valor), diaVencimento: Number(this.form.diaVencimento),
      salario: this.form.tipoTransacao === 'entrada' && this.form.categoriaSaida === 'salario' };
    try {
      const atual = this.editando();
      if (atual) await firstValueFrom(this.api.atualizarRecorrente(atual.id, body));
      else await firstValueFrom(this.api.criarRecorrente(body));
      this.toast.success(atual ? 'Recorrência atualizada.' : 'Recorrência criada.');
      this.cancelar(); await this.carregar();
    } catch (e) { this.toast.error(mensagemErroApi(e, 'A recorrência')); }
  }
  async alternar(r: Recorrente): Promise<void> {
    try { await firstValueFrom(this.api.atualizarRecorrente(r.id, { ...r, ativa: !r.ativa })); this.toast.success(r.ativa ? 'Recorrência pausada.' : 'Recorrência ativada.'); await this.carregar(); }
    catch (e) { this.toast.error(mensagemErroApi(e, 'A recorrência')); }
  }
  async excluir(r: Recorrente): Promise<void> {
    if (!confirm(`Excluir "${r.descricao}"?`)) return;
    try { await firstValueFrom(this.api.excluirRecorrente(r.id)); this.toast.success('Recorrência excluída.'); await this.carregar(); }
    catch (e) { this.erro.set(mensagemErroApi(e, 'A exclusão')); }
  }
  async gerar(): Promise<void> {
    try { await firstValueFrom(this.api.gerarRecorrentes()); this.toast.success('Recorrências do mês geradas.'); }
    catch (e) { this.erro.set(mensagemErroApi(e, 'A geração de recorrências')); }
  }
}
