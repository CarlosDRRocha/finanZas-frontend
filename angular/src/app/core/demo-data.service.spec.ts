import { HttpRequest } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { DemoDataService } from './demo-data.service';
import type { Entrada, InsightsResumo, LancamentoRapido } from './models';

const req = (method: string, path: string, body: unknown = null) =>
  new HttpRequest(method, `https://demo.finanzas.local/api${path}`, body);

describe('DemoDataService', () => {
  it('serves seeded entradas and saidas', async () => {
    const demo = new DemoDataService();
    const entradas = await firstValueFrom(demo.handle(req('GET', '/entradas'))!);
    const saidas = await firstValueFrom(demo.handle(req('GET', '/saidas'))!);
    expect((entradas.body as Entrada[]).length).toBeGreaterThan(6);
    expect((saidas.body as unknown[]).length).toBeGreaterThan(6);
  });

  it('computes insights for the current month', async () => {
    const demo = new DemoDataService();
    const mes = new Date().toISOString().slice(0, 7);
    const res = await firstValueFrom(demo.handle(req('GET', `/insights/resumo?mes=${mes}`))!);
    const insights = res.body as InsightsResumo;
    expect(insights.totalEntradas).toBeGreaterThan(0);
    expect(insights.totalSaidas).toBeGreaterThan(0);
    expect(insights.gastosPorCategoria.length).toBeGreaterThan(0);
    expect(insights.orcamentos.length).toBeGreaterThan(0);
  });

  it('mutations update in-memory state and undo removes the last entry', async () => {
    const demo = new DemoDataService();
    const antes = (await firstValueFrom(demo.handle(req('GET', '/saidas'))!)).body as unknown[];
    await firstValueFrom(demo.handle(req('POST', '/saidas', {
      descricao: 'Teste', valor: 10, data: new Date().toISOString().slice(0, 10),
      categoria: 'outros', tipo: 'variável',
    }))!);
    const depois = (await firstValueFrom(demo.handle(req('GET', '/saidas'))!)).body as unknown[];
    expect(depois.length).toBe(antes.length + 1);
    await firstValueFrom(demo.handle(req('POST', '/lancamentos/desfazer-ultimo', {}))!);
    const desfeito = (await firstValueFrom(demo.handle(req('GET', '/saidas'))!)).body as unknown[];
    expect(desfeito.length).toBe(antes.length);
  });

  it('parses quick entry text', async () => {
    const demo = new DemoDataService();
    const res = await firstValueFrom(
      demo.handle(req('POST', '/lancamentos/rapido', { text: 'gastei 85 no mercado', confirm: false }))!,
    );
    const lancamento = res.body as LancamentoRapido;
    expect(lancamento.valor).toBe(85);
    expect(lancamento.tipo).toBe('saida');
    expect(lancamento.categoria).toBe('alimentacao');
  });
});
