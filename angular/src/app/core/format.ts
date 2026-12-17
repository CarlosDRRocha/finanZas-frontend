const pad = (n: number): string => String(n).padStart(2, '0');

export function parseLocalDate(str: string | null | undefined): Date {
  if (!str) return new Date(0);
  const [ano, mes, dia] = str.slice(0, 10).split('-').map(Number);
  return new Date(ano, (mes ?? 1) - 1, dia ?? 1);
}
export function toISODateLocal(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
export function hojeISO(): string { return toISODateLocal(new Date()); }
export function formatDateBR(str: string | null | undefined): string {
  if (!str) return '';
  const d = parseLocalDate(str);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}
export function diasAte(str: string | null | undefined): number | null {
  if (!str) return null;
  const alvo = parseLocalDate(str);
  const agora = new Date();
  const hoje = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());
  return Math.round((alvo.getTime() - hoje.getTime()) / 86_400_000);
}
export function formatCurrency(value: number | null | undefined): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
    .format(Number(value) || 0);
}
/** '2026-12' for a Date, as GET /insights/resumo?mes= expects. */
export function mesISO(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
}
export function rotuloMes(date: Date): string {
  return new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(date);
}
export function mesmoMes(iso: string, ref: Date): boolean {
  const d = parseLocalDate(iso);
  return d.getFullYear() === ref.getFullYear() && d.getMonth() === ref.getMonth();
}
export function somarValores<T extends { valor: number }>(itens: readonly T[]): number {
  return itens.reduce((acc, i) => acc + (Number(i.valor) || 0), 0);
}
export function percentual(parte: number, total: number): number {
  return total > 0 ? Math.min(100, Math.max(0, (parte / total) * 100)) : 0;
}
export function mensagemErroApi(error: unknown, recurso: string): string {
  const e = error as { status?: number; error?: { erro?: string; mensagem?: string; message?: string } | string };
  if (e?.status === 404) return `${recurso} ainda não está disponível no servidor. Tente de novo mais tarde.`;
  if (typeof e?.error === 'string' && e.error) return e.error;
  const corpo = typeof e?.error === 'object' ? e.error : undefined;
  return corpo?.mensagem ?? corpo?.message ?? corpo?.erro
    ?? 'Não consegui falar com o servidor agora. Tente novamente em instantes.';
}
