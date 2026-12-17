import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ApiService } from './api.service';
import { AuthService } from './auth.service';

describe('ApiService', () => {
  let api: ApiService;
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(), provideHttpClientTesting(),
        { provide: AuthService, useValue: { uid: 'uid-123' } },
      ],
    });
    api = TestBed.inject(ApiService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('busca insights do mês no endpoint real do backend', () => {
    api.insights('2026-12').subscribe();
    const req = http.expectOne('http://localhost:8080/api/insights/resumo?mes=2026-12');
    expect(req.request.method).toBe('GET');
    req.flush({});
  });
  it('envia lançamento rápido com text/confirm e mantém userId nas entradas', () => {
    api.lancamentoRapido('gastei 50 no mercado', false).subscribe();
    const rapido = http.expectOne('http://localhost:8080/api/lancamentos/rapido');
    expect(rapido.request.body).toEqual({ text: 'gastei 50 no mercado', confirm: false });
    rapido.flush({});
    api.entradas().subscribe();
    const entradas = http.expectOne('http://localhost:8080/api/entradas?userId=uid-123');
    expect(entradas.request.method).toBe('GET');
    entradas.flush([]);
  });
  it('importa CSV como multipart no campo file', () => {
    api.importarCsv(new File(['tipo,descricao'], 'x.csv', { type: 'text/csv' })).subscribe();
    const req = http.expectOne('http://localhost:8080/api/import/transacoes');
    expect(req.request.body).toBeInstanceOf(FormData);
    expect((req.request.body as FormData).has('file')).toBe(true);
    req.flush({ importadas: 0, ignoradas: 0, erros: [] });
  });
});
