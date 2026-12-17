import { describe, expect, it } from 'vitest';
import { formatBRLInput, maskBRLText, parseBRLInput } from './currency-mask';

describe('currency mask', () => {
  it('parses typed digits as cents', () => {
    expect(parseBRLInput('123456')).toBe(1234.56);
    expect(parseBRLInput('R$ 1.234,56')).toBe(1234.56);
    expect(parseBRLInput('')).toBe(0);
    expect(parseBRLInput('abc')).toBe(0);
  });

  it('formats pt-BR grouping, empty for zero', () => {
    expect(formatBRLInput(1234.56)).toBe('1.234,56');
    expect(formatBRLInput(0)).toBe('');
    expect(formatBRLInput(null)).toBe('');
  });

  it('round-trips parse/format', () => {
    for (const v of [0.01, 9.9, 50, 999.99, 123456.78]) {
      expect(parseBRLInput(formatBRLInput(v))).toBeCloseTo(v, 2);
    }
    expect(maskBRLText('5000')).toBe('50,00');
  });
});
