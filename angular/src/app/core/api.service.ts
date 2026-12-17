import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';
import type {
  Aporte, Entrada, EntradaInput, ImportacaoResultado, InsightsResumo,
  LancamentoRapido, Meta, MetaInput, Orcamento, Recorrente, RecorrenteInput,
  Saida, SaidaInput, WhatsappCodigo, WhatsappVinculos,
} from './models';

/**
 * Typed client for the FinanZas backend. Endpoints verified against
 * finanZas-backend controllers. The backend scopes every query to the
 * Firebase UID from the Bearer token; the legacy `userId` query param the
 * React app sends is kept for contract compatibility.
 */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly base = environment.apiUrl.replace(/\/$/, '');

  private params(extra: Record<string, string> = {}): HttpParams {
    let params = new HttpParams();
    const uid = this.auth.uid;
    if (uid) params = params.set('userId', uid);
    for (const [k, v] of Object.entries(extra)) params = params.set(k, v);
    return params;
  }
  // Entradas / saídas
  entradas(): Observable<Entrada[]> { return this.http.get<Entrada[]>(`${this.base}/entradas`, { params: this.params() }); }
  criarEntrada(body: EntradaInput): Observable<Entrada> { return this.http.post<Entrada>(`${this.base}/entradas`, body, { params: this.params() }); }
  atualizarEntrada(id: number, body: EntradaInput): Observable<Entrada> { return this.http.put<Entrada>(`${this.base}/entradas/${id}`, body, { params: this.params() }); }
  excluirEntrada(id: number): Observable<void> { return this.http.delete<void>(`${this.base}/entradas/${id}`, { params: this.params() }); }
  saidas(): Observable<Saida[]> { return this.http.get<Saida[]>(`${this.base}/saidas`, { params: this.params() }); }
  criarSaida(body: SaidaInput): Observable<Saida> { return this.http.post<Saida>(`${this.base}/saidas`, body, { params: this.params() }); }
  atualizarSaida(id: number, body: SaidaInput): Observable<Saida> { return this.http.put<Saida>(`${this.base}/saidas/${id}`, body, { params: this.params() }); }
  excluirSaida(id: number): Observable<void> { return this.http.delete<void>(`${this.base}/saidas/${id}`, { params: this.params() }); }
  // Lançamento rápido / insights
  lancamentoRapido(text: string, confirm: boolean): Observable<LancamentoRapido> {
    return this.http.post<LancamentoRapido>(`${this.base}/lancamentos/rapido`, { text, confirm });
  }
  desfazerUltimo(): Observable<unknown> { return this.http.post(`${this.base}/lancamentos/desfazer-ultimo`, {}); }
  insights(mes: string): Observable<InsightsResumo> {
    return this.http.get<InsightsResumo>(`${this.base}/insights/resumo`, { params: new HttpParams().set('mes', mes) });
  }
  // Orçamentos
  orcamentos(): Observable<Orcamento[]> { return this.http.get<Orcamento[]>(`${this.base}/orcamentos`, { params: this.params() }); }
  salvarOrcamento(categoria: string, limite: number): Observable<Orcamento> {
    return this.http.put<Orcamento>(`${this.base}/orcamentos/${categoria}`, { limite }, { params: this.params() });
  }
  excluirOrcamento(categoria: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/orcamentos/${categoria}`, { params: this.params() });
  }
  // Metas e aportes
  metas(): Observable<Meta[]> { return this.http.get<Meta[]>(`${this.base}/metas`, { params: this.params() }); }
  criarMeta(body: MetaInput): Observable<Meta> { return this.http.post<Meta>(`${this.base}/metas`, body, { params: this.params() }); }
  atualizarMeta(id: number, body: MetaInput): Observable<Meta> { return this.http.put<Meta>(`${this.base}/metas/${id}`, body, { params: this.params() }); }
  excluirMeta(id: number): Observable<void> { return this.http.delete<void>(`${this.base}/metas/${id}`, { params: this.params() }); }
  aportes(metaId: number): Observable<Aporte[]> { return this.http.get<Aporte[]>(`${this.base}/metas/${metaId}/aportes`, { params: this.params() }); }
  criarAporte(metaId: number, body: { valor: number; data: string; descricao: string }): Observable<Aporte> {
    return this.http.post<Aporte>(`${this.base}/metas/${metaId}/aportes`, body, { params: this.params() });
  }
  excluirAporte(metaId: number, saidaId: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/metas/${metaId}/aportes/${saidaId}`, { params: this.params() });
  }
  // Recorrentes
  recorrentes(): Observable<Recorrente[]> { return this.http.get<Recorrente[]>(`${this.base}/recorrentes`, { params: this.params() }); }
  criarRecorrente(body: RecorrenteInput): Observable<Recorrente> { return this.http.post<Recorrente>(`${this.base}/recorrentes`, body, { params: this.params() }); }
  atualizarRecorrente(id: number, body: RecorrenteInput): Observable<Recorrente> { return this.http.put<Recorrente>(`${this.base}/recorrentes/${id}`, body, { params: this.params() }); }
  excluirRecorrente(id: number): Observable<void> { return this.http.delete<void>(`${this.base}/recorrentes/${id}`, { params: this.params() }); }
  gerarRecorrentes(): Observable<unknown> { return this.http.post(`${this.base}/recorrentes/gerar`, {}, { params: this.params() }); }
  // CSV
  exportarCsv(): Observable<Blob> { return this.http.get(`${this.base}/export/transacoes.csv`, { responseType: 'blob' }); }
  importarCsv(file: File): Observable<ImportacaoResultado> {
    const form = new FormData(); form.append('file', file);
    return this.http.post<ImportacaoResultado>(`${this.base}/import/transacoes`, form);
  }
  // WhatsApp (web side only; /vincular, /status, /vinculo are bot-only)
  whatsappVinculos(): Observable<WhatsappVinculos> { return this.http.get<WhatsappVinculos>(`${this.base}/whatsapp/vinculos`); }
  whatsappCodigo(): Observable<WhatsappCodigo> { return this.http.post<WhatsappCodigo>(`${this.base}/whatsapp/codigo`, {}); }
  whatsappDesvincular(): Observable<void> { return this.http.delete<void>(`${this.base}/whatsapp/vinculos`); }
}
