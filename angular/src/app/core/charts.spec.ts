import { describe, expect, it } from 'vitest';
import { barPercent, categorySlices, donutSegments, monthlySeries } from './charts';

describe('charts data', () => {
  it('categorySlices sorts desc, drops zeros and colors', () => {
    const slices = categorySlices(
      [{ categoria: 'lazer', total: 50 }, { categoria: 'moradia', total: 300 }, { categoria: 'saude', total: 0 }],
      (c) => c.toUpperCase(),
    );
    expect(slices.map((s) => s.label)).toEqual(['MORADIA', 'LAZER']);
    expect(slices[0].color).not.toBe(slices[1].color);
  });

  it('monthlySeries sums the last months by yyyy-MM', () => {
    const ref = new Date(2026, 11, 15); // dez/2026
    const series = monthlySeries(
      [{ data: '2026-12-01', valor: 1000 }, { data: '2026-11-05', valor: 500 }, { data: '2025-01-01', valor: 9 }],
      [{ data: '2026-12-10', valor: 250 }],
      ref, 3,
    );
    expect(series).toHaveLength(3);
    expect(series[2]).toMatchObject({ entradas: 1000, saidas: 250 });
    expect(series[1]).toMatchObject({ entradas: 500, saidas: 0 });
    expect(series[0]).toMatchObject({ entradas: 0, saidas: 0 });
  });

  it('donutSegments percents add up to 100 with offsets', () => {
    const segs = donutSegments([
      { label: 'A', value: 75, color: '#111' },
      { label: 'B', value: 25, color: '#222' },
    ]);
    expect(segs.map((s) => s.percent)).toEqual([75, 25]);
    expect(segs[0].dashArray).toBe('75 25');
    expect(segs[1].dashOffset).toBe(-50);
    expect(donutSegments([])).toEqual([]);
  });

  it('barPercent clamps and handles zero max', () => {
    expect(barPercent(50, 100)).toBe(50);
    expect(barPercent(200, 100)).toBe(100);
    expect(barPercent(10, 0)).toBe(0);
  });
});
