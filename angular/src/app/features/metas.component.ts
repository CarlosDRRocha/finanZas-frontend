import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { ApiService } from '../core/api.service';
import { diasAte, formatCurrency, formatDateBR, hojeISO, mensagemErroApi, percentual } from '../core/format';
import type { Aporte, Meta } from '../core/models';

@Component({
  selector: 'app-metas', standalone: true, imports: [FormsModule],
  template: `
    <header class="page-head"><h1>Metas</h1></header>
    <section class="card"><h2>{{ editando() ? 'Editar meta' : 'Nova meta' }}</h2>
      <form class="grid form" (ngSubmit)="salvar()">
        <label>Nome <input name="nomeMeta" [(ngModel)]="form.nomeMeta" required></label>
        <label>Objetivo (R$) <input type="number" name="valorObjetivo" [(ngModel)]="form.valorObjetivo" min="0.01" step="0.01" required></label>
        <label>Já economizado (R$) <input type="number" name="valorAtual" [(ngModel)]="form.valorAtual" min="0" step="0.01"></label>
        <label>Data limite <input type="date" name="dataLimite" [(ngModel)]="form.dataLimite"></label>
        <label>Categoria <input name="categoria" [(ngModel)]="form.categoria"></label>
        <div class="actions"><button class="primary">{{ editando() ? 'Salvar' : 'Criar meta' }}</button>
        @if (editando()) { <button type="button" class="ghost" (click)="cancelar()">Cancelar</button> }</div>
      </form>
      @if (erro()) { <p class="erro">{{ erro() }}</p> }
    </section>
    @for (meta of metas(); track meta.id) {
      <section class="card">
        <div class="row-between"><strong>{{ meta.nomeMeta }}</strong>
          <span>{{ moeda(meta.valorAtual) }} / {{ moeda(meta.valorObjetivo) }}</span></div>
        <div class="bar"><div [style.width.%]="pct(meta.valorAtual, meta.valorObjetivo)"></div></div>
        <p class="muted">{{ pct(meta.valorAtual, meta.valorObjetivo).toFixed(0) }}%
          @if (meta.dataLimite) { · até {{ dataBR(meta.dataLimite) }} ({{ dias(meta.dataLimite) }} dias) }</p>
        <form class="inline-form" (ngSubmit)="aportar(meta)">
          <input type="number" [name]="'aporte-' + meta.id" [(ngModel)]="aporteValor[meta.id]" min="0.01" step="0.01" placeholder="Valor do aporte" required>
          <input type="date" [name]="'aporte-data-' + meta.id" [(ngModel)]="aporteData[meta.id]" required>
          <button class="primary">Aportar</button>
        </form>
        <div class="actions">
          <button class="ghost" (click)="verAportes(meta)">Histórico de aportes</button>
          <button class="ghost" (click)="editar(meta)">Editar</button>
          <button class="ghost perigo" (click)="excluir(meta)">Excluir</button>
        </div>
        @if (aportesDe() === meta.id) {
          <ul class="list">
            @for (a of aportes(); track a.id) {
              <li><div><strong>{{ a.descricao || 'Aporte' }}</strong><small>{{ dataBR(a.data) }}</small></div>
                <strong>{{ moeda(a.valor) }}</strong>
                <button class="ghost perigo" (click)="excluirAporte(meta, a)">Excluir</button></li>
            } @empty { <li class="muted">Nenhum aporte ainda.</li> }
          </ul>
        }
      </section>
    } @empty { <p class="muted">Nenhuma meta ainda.</p> }`,
})
export class MetasComponent implements OnInit {
  private readonly api = inject(ApiService);
  form = { nomeMeta: '', valorObjetivo: 0, valorAtual: 0, dataLimite: '', categoria: 'viagem' };
  aporteValor: Record<number, number> = {};
  aporteData: Record<number, string> = {};
  readonly metas = signal<Meta[]>([]);
  readonly aportes = signal<Aporte[]>([]);
  readonly aportesDe = signal<number | null>(null);
  readonly editando = signal<Meta | null>(null);
  readonly erro = signal('');
  readonly moeda = formatCurrency; readonly dataBR = formatDateBR;
  readonly pct = percentual; readonly dias = diasAte;
  ngOnInit(): void { void this.carregar(); }
  private async carregar(): Promise<void> {
    try { this.metas.set(await firstValueFrom(this.api.metas())); }
    catch (e) { this.erro.set(mensagemErroApi(e, 'As metas')); }
  }
  editar(meta: Meta): void {
    this.editando.set(meta);
    this.form = { nomeMeta: meta.nomeMeta, valorObjetivo: meta.valorObjetivo,
      valorAtual: meta.valorAtual, dataLimite: meta.dataLimite?.slice(0, 10) ?? '', categoria: meta.categoria };
  }
  cancelar(): void { this.editando.set(null); this.form = { nomeMeta: '', valorObjetivo: 0, valorAtual: 0, dataLimite: '', categoria: 'viagem' }; }
  async salvar(): Promise<void> {
    const body = { ...this.form, valorObjetivo: Number(this.form.valorObjetivo),
      valorAtual: Number(this.form.valorAtual) || 0, dataLimite: this.form.dataLimite || null };
    try {
      const atual = this.editando();
      if (atual) await firstValueFrom(this.api.atualizarMeta(atual.id, body));
      else await firstValueFrom(this.api.criarMeta(body));
      this.cancelar(); await this.carregar();
    } catch (e) { this.erro.set(mensagemErroApi(e, 'A meta')); }
  }
  async excluir(meta: Meta): Promise<void> {
    if (!confirm(`Excluir a meta "${meta.nomeMeta}"?`)) return;
    try { await firstValueFrom(this.api.excluirMeta(meta.id)); await this.carregar(); }
    catch (e) { this.erro.set(mensagemErroApi(e, 'A exclusão')); }
  }
  async aportar(meta: Meta): Promise<void> {
    try {
      await firstValueFrom(this.api.criarAporte(meta.id, {
        valor: Number(this.aporteValor[meta.id]), data: this.aporteData[meta.id] || hojeISO(),
        descricao: `Aporte para ${meta.nomeMeta}`,
      }));
      await this.carregar();
      if (this.aportesDe() === meta.id) await this.verAportes(meta, true);
    } catch (e) { this.erro.set(mensagemErroApi(e, 'O aporte')); }
  }
  async verAportes(meta: Meta, manter = false): Promise<void> {
    if (!manter && this.aportesDe() === meta.id) { this.aportesDe.set(null); return; }
    try {
      this.aportes.set(await firstValueFrom(this.api.aportes(meta.id)));
      this.aportesDe.set(meta.id);
    } catch (e) { this.erro.set(mensagemErroApi(e, 'Os aportes')); }
  }
  async excluirAporte(meta: Meta, aporte: Aporte): Promise<void> {
    if (!confirm('Excluir este aporte?')) return;
    try {
      await firstValueFrom(this.api.excluirAporte(meta.id, aporte.id));
      await this.carregar(); await this.verAportes(meta, true);
    } catch (e) { this.erro.set(mensagemErroApi(e, 'A exclusão do aporte')); }
  }
}
