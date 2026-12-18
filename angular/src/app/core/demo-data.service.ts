import { HttpRequest, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { delay, Observable, of } from 'rxjs';
import type {
  Aporte, Entrada, InsightsResumo, LancamentoRapido, Meta, Orcamento,
  Recorrente, Saida,
} from './models';

/**
 * In-memory sample data for the public demo build (environment.demo).
 * Answers the same REST contract as finanZas-backend so every screen works
 * interactively with no backend and no Firebase. Mutations update state;
 * reloading the page resets to the seed.
 */
@Injectable({ providedIn: 'root' })
export class DemoDataService {
  private seq = 1000;
  private ultimoLancamento: { tipo: 'entrada' | 'saida'; id: number } | null = null;
  private entradas: Entrada[] = [];
  private saidas: Saida[] = [];
  private metas: Meta[] = [];
  private aportes: Aporte[] = [];
  private orcamentos: Orcamento[] = [];
  private recorrentes: Recorrente[] = [];
  private whatsappVinculado = false;

  constructor() { this.seed(); }

  private mesOffset(offset: number, dia: number): string {
    const agora = new Date();
    const d = new Date(agora.getFullYear(), agora.getMonth() + offset, dia);
    return d.toISOString().slice(0, 10);
  }

  private seed(): void {
    let id = 1;
    for (let m = -5; m <= 0; m++) {
      const variacao = 1 + m * 0.02;
      this.entradas.push(
        { id: id++, descricao: 'Salário', valor: Math.round(8500 * variacao), data: this.mesOffset(m, 5), categoria: 'salario', salario: true },
        { id: id++, descricao: 'Freelance consultoria', valor: 1200 + (m + 5) * 150, data: this.mesOffset(m, 18), categoria: 'freelance' },
      );
      this.saidas.push(
        { id: id++, descricao: 'Aluguel', valor: 2400, data: this.mesOffset(m, 10), categoria: 'moradia', tipo: 'fixa' },
        { id: id++, descricao: 'Mercado', valor: Math.round(980 * variacao), data: this.mesOffset(m, 8), categoria: 'alimentacao', tipo: 'variável' },
        { id: id++, descricao: 'Restaurantes', valor: 420 + (m + 5) * 30, data: this.mesOffset(m, 15), categoria: 'alimentacao', tipo: 'variável' },
        { id: id++, descricao: 'Combustível e transporte', valor: 560, data: this.mesOffset(m, 12), categoria: 'transporte', tipo: 'variável' },
        { id: id++, descricao: 'Assinaturas (streaming, nuvem)', valor: 149.9, data: this.mesOffset(m, 3), categoria: 'assinaturas', tipo: 'fixa' },
        { id: id++, descricao: 'Academia', valor: 129.9, data: this.mesOffset(m, 6), categoria: 'saude', tipo: 'fixa' },
        { id: id++, descricao: 'Lazer e cinema', valor: 310 + (m + 5) * 20, data: this.mesOffset(m, 21), categoria: 'lazer', tipo: 'variável' },
      );
    }
    this.metas = [
      { id: 1, nomeMeta: 'Reserva de emergência', valorObjetivo: 30000, valorAtual: 18500, dataLimite: this.mesOffset(8, 1), categoria: 'metas' },
      { id: 2, nomeMeta: 'Viagem ao Japão', valorObjetivo: 22000, valorAtual: 6400, dataLimite: this.mesOffset(11, 1), categoria: 'metas' },
      { id: 3, nomeMeta: 'Notebook novo', valorObjetivo: 9000, valorAtual: 7200, dataLimite: this.mesOffset(3, 1), categoria: 'metas' },
    ];
    this.aportes = [
      { id: 1, descricao: 'Aporte mensal', valor: 1500, data: this.mesOffset(0, 6), categoria: 'metas', metaId: 1 },
      { id: 2, descricao: 'Aporte mensal', valor: 800, data: this.mesOffset(0, 6), categoria: 'metas', metaId: 2 },
    ];
    this.orcamentos = [
      { id: 1, categoria: 'alimentacao', limite: 1800 },
      { id: 2, categoria: 'lazer', limite: 600 },
      { id: 3, categoria: 'transporte', limite: 700 },
      { id: 4, categoria: 'assinaturas', limite: 200 },
    ];
    this.recorrentes = [
      { id: 1, descricao: 'Salário', valor: 8500, tipoTransacao: 'entrada', categoriaSaida: 'salario', tipoSaida: 'fixa', salario: true, diaVencimento: 5, ativa: true },
      { id: 2, descricao: 'Aluguel', valor: 2400, tipoTransacao: 'saida', categoriaSaida: 'moradia', tipoSaida: 'fixa', salario: false, diaVencimento: 10, ativa: true },
      { id: 3, descricao: 'Academia', valor: 129.9, tipoTransacao: 'saida', categoriaSaida: 'saude', tipoSaida: 'fixa', salario: false, diaVencimento: 6, ativa: true },
    ];
  }

  private insights(mes: string): InsightsResumo {
    const doMes = <T extends { data: string; valor: number; categoria: string }>(itens: T[], m: string) =>
      itens.filter((i) => i.data.startsWith(m));
    const soma = (itens: Array<{ valor: number }>) => itens.reduce((a, i) => a + i.valor, 0);
    const porCategoria = (itens: Array<{ valor: number; categoria: string }>, total: number) => {
      const mapa = new Map<string, number>();
      for (const i of itens) mapa.set(i.categoria, (mapa.get(i.categoria) ?? 0) + i.valor);
      return [...mapa.entries()]
        .map(([categoria, t]) => ({ categoria, total: t, percentual: total ? (t / total) * 100 : null }))
        .sort((a, b) => b.total - a.total);
    };
    const entradas = doMes(this.entradas, mes);
    const saidas = doMes(this.saidas, mes);
    const totalEntradas = soma(entradas);
    const totalSaidas = soma(saidas);
    const [ano, mesNum] = mes.split('-').map(Number);
    const anterior = new Date(ano, mesNum - 2, 1);
    const mesAnterior = `${anterior.getFullYear()}-${String(anterior.getMonth() + 1).padStart(2, '0')}`;
    const eAnt = soma(doMes(this.entradas, mesAnterior));
    const sAnt = soma(doMes(this.saidas, mesAnterior));
    const variacao = (atual: number, antes: number) => (antes ? ((atual - antes) / antes) * 100 : null);
    return {
      mes, totalEntradas, totalSaidas, saldo: totalEntradas - totalSaidas,
      gastosPorCategoria: porCategoria(saidas, totalSaidas),
      entradasPorCategoria: porCategoria(entradas, totalEntradas),
      comparativoMesAnterior: {
        mesAnterior, totalEntradas: eAnt, totalSaidas: sAnt, saldo: eAnt - sAnt,
        variacaoEntradasPercentual: variacao(totalEntradas, eAnt),
        variacaoSaidasPercentual: variacao(totalSaidas, sAnt),
        variacaoSaldo: (totalEntradas - totalSaidas) - (eAnt - sAnt),
      },
      orcamentos: this.orcamentos.map((o) => {
        const gasto = soma(saidas.filter((s) => s.categoria === o.categoria));
        const percentualUsado = o.limite ? (gasto / o.limite) * 100 : null;
        return {
          categoria: o.categoria, limite: o.limite, gasto,
          restante: o.limite - gasto, percentualUsado,
          status: percentualUsado !== null && percentualUsado >= 100 ? 'exceeded'
            : percentualUsado !== null && percentualUsado >= 80 ? 'warning' : 'ok',
        };
      }),
      podeGastar: Math.max(0, totalEntradas - totalSaidas),
    };
  }

  private lancamentoRapido(text: string, confirm: boolean): LancamentoRapido {
    const valorMatch = text.replace(/\./g, '').replace(',', '.').match(/(\d+(?:\.\d+)?)/);
    const valor = valorMatch ? Number(valorMatch[1]) : 0;
    const entrada = /recebi|ganhei|sal[aá]rio|freelance/i.test(text);
    const categoria = /mercado|restaurante|comida|lanche/i.test(text) ? 'alimentacao'
      : /uber|gasolina|combust|transporte/i.test(text) ? 'transporte'
      : entrada ? 'freelance' : 'outros';
    const descricao = text.trim() || 'Lançamento rápido';
    const data = new Date().toISOString().slice(0, 10);
    let id: number | null = null;
    if (confirm && valor > 0) {
      id = this.seq++;
      if (entrada) {
        this.entradas.push({ id, descricao, valor, data, categoria });
        this.ultimoLancamento = { tipo: 'entrada', id };
      } else {
        this.saidas.push({ id, descricao, valor, data, categoria, tipo: 'variável' });
        this.ultimoLancamento = { tipo: 'saida', id };
      }
    }
    return { confirmado: confirm, id, tipo: entrada ? 'entrada' : 'saida', valor, categoria, descricao, data };
  }

  /** Routes an API request to the in-memory state. Returns null if unknown. */
  handle(req: HttpRequest<unknown>): Observable<HttpResponse<unknown>> | null {
    const path = new URL(req.url).pathname.replace(/^.*\/api/, '');
    const method = req.method;
    const body = (req.body ?? {}) as Record<string, unknown>;
    const ok = (payload: unknown, status = 200) =>
      of(new HttpResponse({ status, body: payload })).pipe(delay(120));
    const idDe = (prefixo: string) => Number(path.slice(prefixo.length).split('/')[0]);

    if (path === '/entradas' && method === 'GET') return ok([...this.entradas]);
    if (path === '/entradas' && method === 'POST') {
      const nova = { ...(body as unknown as Entrada), id: this.seq++ };
      this.entradas.push(nova); this.ultimoLancamento = { tipo: 'entrada', id: nova.id };
      return ok(nova, 201);
    }
    if (path.startsWith('/entradas/') && method === 'PUT') {
      const i = this.entradas.findIndex((e) => e.id === idDe('/entradas/'));
      if (i >= 0) this.entradas[i] = { ...(body as unknown as Entrada), id: this.entradas[i].id };
      return ok(this.entradas[i]);
    }
    if (path.startsWith('/entradas/') && method === 'DELETE') {
      this.entradas = this.entradas.filter((e) => e.id !== idDe('/entradas/'));
      return ok(null, 204);
    }
    if (path === '/saidas' && method === 'GET') return ok([...this.saidas]);
    if (path === '/saidas' && method === 'POST') {
      const nova = { ...(body as unknown as Saida), id: this.seq++ };
      this.saidas.push(nova); this.ultimoLancamento = { tipo: 'saida', id: nova.id };
      return ok(nova, 201);
    }
    if (path.startsWith('/saidas/') && method === 'PUT') {
      const i = this.saidas.findIndex((s) => s.id === idDe('/saidas/'));
      if (i >= 0) this.saidas[i] = { ...(body as unknown as Saida), id: this.saidas[i].id };
      return ok(this.saidas[i]);
    }
    if (path.startsWith('/saidas/') && method === 'DELETE') {
      this.saidas = this.saidas.filter((s) => s.id !== idDe('/saidas/'));
      return ok(null, 204);
    }
    if (path === '/lancamentos/rapido' && method === 'POST') {
      return ok(this.lancamentoRapido(String(body['text'] ?? ''), Boolean(body['confirm'])));
    }
    if (path === '/lancamentos/desfazer-ultimo' && method === 'POST') {
      const ultimo = this.ultimoLancamento;
      if (ultimo?.tipo === 'entrada') this.entradas = this.entradas.filter((e) => e.id !== ultimo.id);
      if (ultimo?.tipo === 'saida') this.saidas = this.saidas.filter((s) => s.id !== ultimo.id);
      this.ultimoLancamento = null;
      return ok({ desfeito: Boolean(ultimo) });
    }
    if (path === '/insights/resumo' && method === 'GET') {
      const mes = req.params.get('mes') ?? new Date().toISOString().slice(0, 7);
      return ok(this.insights(mes));
    }
    if (path === '/orcamentos' && method === 'GET') return ok([...this.orcamentos]);
    if (path.startsWith('/orcamentos/') && method === 'PUT') {
      const categoria = decodeURIComponent(path.slice('/orcamentos/'.length));
      const limite = Number(body['limite'] ?? 0);
      const existente = this.orcamentos.find((o) => o.categoria === categoria);
      if (existente) existente.limite = limite;
      else this.orcamentos.push({ id: this.seq++, categoria, limite });
      return ok({ categoria, limite });
    }
    if (path.startsWith('/orcamentos/') && method === 'DELETE') {
      const categoria = decodeURIComponent(path.slice('/orcamentos/'.length));
      this.orcamentos = this.orcamentos.filter((o) => o.categoria !== categoria);
      return ok(null, 204);
    }
    if (path === '/metas' && method === 'GET') return ok([...this.metas]);
    if (path === '/metas' && method === 'POST') {
      const nova = { ...(body as unknown as Meta), id: this.seq++ };
      this.metas.push(nova); return ok(nova, 201);
    }
    const aportesMatch = path.match(/^\/metas\/(\d+)\/aportes(?:\/(\d+))?$/);
    if (aportesMatch && method === 'GET') {
      return ok(this.aportes.filter((a) => a.metaId === Number(aportesMatch[1])));
    }
    if (aportesMatch && method === 'POST') {
      const metaId = Number(aportesMatch[1]);
      const novo: Aporte = {
        id: this.seq++, metaId, categoria: 'metas',
        valor: Number(body['valor'] ?? 0),
        data: String(body['data'] ?? new Date().toISOString().slice(0, 10)),
        descricao: String(body['descricao'] ?? 'Aporte'),
      };
      this.aportes.push(novo);
      const meta = this.metas.find((m) => m.id === metaId);
      if (meta) meta.valorAtual += novo.valor;
      return ok(novo, 201);
    }
    if (aportesMatch && method === 'DELETE') {
      const aporteId = Number(aportesMatch[2]);
      const aporte = this.aportes.find((a) => a.id === aporteId);
      const meta = this.metas.find((m) => m.id === Number(aportesMatch[1]));
      if (meta && aporte) meta.valorAtual -= aporte.valor;
      this.aportes = this.aportes.filter((a) => a.id !== aporteId);
      return ok(null, 204);
    }
    if (path.startsWith('/metas/') && method === 'PUT') {
      const i = this.metas.findIndex((m) => m.id === idDe('/metas/'));
      if (i >= 0) this.metas[i] = { ...(body as unknown as Meta), id: this.metas[i].id };
      return ok(this.metas[i]);
    }
    if (path.startsWith('/metas/') && method === 'DELETE') {
      this.metas = this.metas.filter((m) => m.id !== idDe('/metas/'));
      return ok(null, 204);
    }
    if (path === '/recorrentes' && method === 'GET') return ok([...this.recorrentes]);
    if (path === '/recorrentes' && method === 'POST') {
      const nova = { ...(body as unknown as Recorrente), id: this.seq++ };
      this.recorrentes.push(nova); return ok(nova, 201);
    }
    if (path === '/recorrentes/gerar' && method === 'POST') return ok({ geradas: 0 });
    if (path.startsWith('/recorrentes/') && method === 'PUT') {
      const i = this.recorrentes.findIndex((r) => r.id === idDe('/recorrentes/'));
      if (i >= 0) this.recorrentes[i] = { ...(body as unknown as Recorrente), id: this.recorrentes[i].id };
      return ok(this.recorrentes[i]);
    }
    if (path.startsWith('/recorrentes/') && method === 'DELETE') {
      this.recorrentes = this.recorrentes.filter((r) => r.id !== idDe('/recorrentes/'));
      return ok(null, 204);
    }
    if (path === '/export/transacoes.csv' && method === 'GET') {
      const linhas = ['tipo,descricao,valor,data,categoria',
        ...this.entradas.map((e) => `entrada,${e.descricao},${e.valor},${e.data},${e.categoria}`),
        ...this.saidas.map((s) => `saida,${s.descricao},${s.valor},${s.data},${s.categoria}`)];
      return ok(new Blob([linhas.join('\n')], { type: 'text/csv' }));
    }
    if (path === '/import/transacoes' && method === 'POST') {
      return ok({ importadas: 0, ignoradas: 0, erros: [] });
    }
    if (path === '/whatsapp/vinculos' && method === 'GET') {
      return ok({ vinculado: this.whatsappVinculado, numeros: this.whatsappVinculado ? ['+55 61 99999-0000'] : [] });
    }
    if (path === '/whatsapp/codigo' && method === 'POST') {
      this.whatsappVinculado = true;
      return ok({ codigo: 'DEMO-1234', expiraEmSegundos: 300 });
    }
    if (path === '/whatsapp/vinculos' && method === 'DELETE') {
      this.whatsappVinculado = false;
      return ok(null, 204);
    }
    return null;
  }
}
