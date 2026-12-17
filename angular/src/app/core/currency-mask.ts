/**
 * BRL money input masking. The model stays a number (API payload);
 * the input shows pt-BR grouping: 1234.56 <-> "1.234,56".
 */
export function parseBRLInput(text: string): number {
  const digits = (text ?? '').replace(/\D/g, '');
  if (!digits) return 0;
  return Number(digits) / 100;
}

export function formatBRLInput(value: number | null | undefined): string {
  const n = Number(value) || 0;
  if (n === 0) return '';
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(n);
}

/** Reformat while typing: keep only digits, treat last two as cents. */
export function maskBRLText(text: string): string {
  return formatBRLInput(parseBRLInput(text));
}
