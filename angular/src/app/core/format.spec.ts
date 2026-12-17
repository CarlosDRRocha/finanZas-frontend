import { describe, expect, it } from 'vitest';
import {
  diasAte, formatCurrency, formatDateBR, mesISO, mesmoMes, parseLocalDate,
  percentual, somarValores, toISODateLocal,
} from './format';

describe('format', () => {
  it('parseLocalDate não desloca o dia por fuso', () => {
    const d = parseLocalDate('2026-12-15');
    expect([d.getFullYear(), d.getMonth(), d.getDate()]).toEqual([2026, 11, 15]);
  });
  it('formata datas ISO e BR com zero à esquerda', () => {
    expect(toISODateLocal(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(formatDateBR('2026-01-05')).toBe('05/01/2026');
    expect(formatDateBR('')).toBe('');
    expect(mesISO(new Date(2026, 11, 1))).toBe('2026-12');
  });
  it('diasAte conta dias corridos', () => {
    const amanha = new Date(); amanha.setDate(amanha.getDate() + 1);
    expect(diasAte(toISODateLocal(amanha))).toBe(1);
    expect(diasAte('')).toBeNull();
  });
  it('formata BRL e soma valores', () => {
    expect(formatCurrency(1234.5)).toContain('1.234,50');
    expect(formatCurrency(null)).toContain('0,00');
    expect(somarValores([{ valor: 10 }, { valor: 2.5 }])).toBe(12.5);
  });
  it('percentual é limitado a 0–100 e mesmoMes compara mês/ano', () => {
    expect(percentual(50, 200)).toBe(25);
    expect(percentual(300, 200)).toBe(100);
    expect(percentual(10, 0)).toBe(0);
    expect(mesmoMes('2026-12-03', new Date(2026, 11, 20))).toBe(true);
    expect(mesmoMes('2026-11-03', new Date(2026, 11, 20))).toBe(false);
  });
});
