/** Pure data transformations for the SVG charts (unit-tested). */
export interface ChartSlice { label: string; value: number; color: string; }
export interface MonthTotals { label: string; entradas: number; saidas: number; }

export const CHART_COLORS = [
  '#667eea', '#38ef7d', '#f7971e', '#ff6a6a', '#4ecdc4',
  '#c86dd7', '#f9d423', '#5b8def', '#ff8fab', '#8ac926',
] as const;

export function categorySlices(
  items: ReadonlyArray<{ categoria: string; total: number }>,
  labelOf: (categoria: string) => string,
): ChartSlice[] {
  return items
    .filter((i) => Number(i.total) > 0)
    .sort((a, b) => b.total - a.total)
    .map((i, idx) => ({
      label: labelOf(i.categoria),
      value: Number(i.total),
      color: CHART_COLORS[idx % CHART_COLORS.length],
    }));
}

/** Entradas/saídas totals for the last `months` months ending at `ref`. */
export function monthlySeries(
  entradas: ReadonlyArray<{ data: string; valor: number }>,
  saidas: ReadonlyArray<{ data: string; valor: number }>,
  ref: Date,
  months = 6,
): MonthTotals[] {
  const out: MonthTotals[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(ref.getFullYear(), ref.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const sum = (items: ReadonlyArray<{ data: string; valor: number }>) =>
      items.filter((x) => x.data.slice(0, 7) === key)
        .reduce((acc, x) => acc + (Number(x.valor) || 0), 0);
    out.push({
      label: new Intl.DateTimeFormat('pt-BR', { month: 'short' }).format(d).replace('.', ''),
      entradas: sum(entradas),
      saidas: sum(saidas),
    });
  }
  return out;
}

export interface DonutSegment extends ChartSlice {
  percent: number;
  dashArray: string;
  dashOffset: number;
}

/** Stroke segments for an SVG donut (circle with pathLength=100). */
export function donutSegments(slices: readonly ChartSlice[]): DonutSegment[] {
  const total = slices.reduce((acc, s) => acc + s.value, 0);
  if (total <= 0) return [];
  let offset = 25; // start at the top
  return slices.map((s) => {
    const percent = (s.value / total) * 100;
    const seg: DonutSegment = {
      ...s,
      percent,
      dashArray: `${percent} ${100 - percent}`,
      dashOffset: offset,
    };
    offset -= percent;
    return seg;
  });
}

/** Bar height as % of the chart max (0 when everything is zero). */
export function barPercent(value: number, max: number): number {
  return max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
}
