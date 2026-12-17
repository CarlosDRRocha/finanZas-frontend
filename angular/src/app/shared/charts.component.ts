import { Component, Input } from '@angular/core';
import { barPercent, donutSegments, type ChartSlice, type MonthTotals } from '../core/charts';
import { formatCurrency } from '../core/format';

/** Grouped entradas × saídas bars (pure SVG, no chart dependency). */
@Component({
  selector: 'app-bar-chart', standalone: true,
  template: `
    @if (hasData) {
      <svg class="chart" viewBox="0 0 640 260" role="img" [attr.aria-label]="ariaLabel">
        @for (m of data; track m.label; let i = $index) {
          <g>
            <title>{{ m.label }}: entradas {{ moeda(m.entradas) }}, saídas {{ moeda(m.saidas) }}</title>
            <rect class="bar-entrada" [attr.x]="x(i)" [attr.y]="y(m.entradas)"
              width="26" [attr.height]="h(m.entradas)" rx="4" />
            <rect class="bar-saida" [attr.x]="x(i) + 30" [attr.y]="y(m.saidas)"
              width="26" [attr.height]="h(m.saidas)" rx="4" />
            <text class="chart-label" [attr.x]="x(i) + 28" y="248" text-anchor="middle">{{ m.label }}</text>
          </g>
        }
      </svg>
      <p class="chart-legend"><span class="dot entrada"></span> Entradas
        <span class="dot saida"></span> Saídas</p>
    } @else { <p class="muted">Sem dados para o gráfico neste período.</p> }`,
})
export class BarChartComponent {
  @Input({ required: true }) data: MonthTotals[] = [];
  @Input() ariaLabel = 'Gráfico de barras de entradas e saídas por mês';
  readonly moeda = formatCurrency;
  get hasData(): boolean { return this.data.some((m) => m.entradas > 0 || m.saidas > 0); }
  private get max(): number {
    return Math.max(0, ...this.data.flatMap((m) => [m.entradas, m.saidas]));
  }
  x(i: number): number {
    const step = 640 / Math.max(1, this.data.length);
    return i * step + step / 2 - 28;
  }
  h(value: number): number { return (barPercent(value, this.max) / 100) * 200; }
  y(value: number): number { return 220 - this.h(value); }
}

/** Category share donut (pure SVG) with legend and BRL values. */
@Component({
  selector: 'app-donut-chart', standalone: true,
  template: `
    @if (segments.length) {
      <div class="donut-wrap">
        <svg class="donut" viewBox="0 0 120 120" role="img" [attr.aria-label]="ariaLabel">
          @for (s of segments; track s.label) {
            <circle cx="60" cy="60" r="48" fill="none" [attr.stroke]="s.color" stroke-width="16"
              pathLength="100" [attr.stroke-dasharray]="s.dashArray"
              [attr.stroke-dashoffset]="s.dashOffset">
              <title>{{ s.label }}: {{ moeda(s.value) }} ({{ s.percent.toFixed(1) }}%)</title>
            </circle>
          }
          <text class="donut-total" x="60" y="58" text-anchor="middle">{{ moeda(total) }}</text>
          <text class="chart-label" x="60" y="74" text-anchor="middle">total</text>
        </svg>
        <ul class="chart-legend-list">
          @for (s of segments; track s.label) {
            <li><span class="dot" [style.background]="s.color"></span>
              {{ s.label }} · <strong>{{ moeda(s.value) }}</strong>
              <span class="muted">({{ s.percent.toFixed(1) }}%)</span></li>
          }
        </ul>
      </div>
    } @else { <p class="muted">Sem dados para o gráfico neste período.</p> }`,
})
export class DonutChartComponent {
  @Input({ required: true }) slices: ChartSlice[] = [];
  @Input() ariaLabel = 'Gráfico de participação por categoria';
  readonly moeda = formatCurrency;
  get segments() { return donutSegments(this.slices); }
  get total(): number { return this.slices.reduce((acc, s) => acc + s.value, 0); }
}
