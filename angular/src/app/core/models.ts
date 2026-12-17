export type TipoLancamento = 'entrada' | 'saida';

export interface Entrada {
  id: number;
  descricao: string;
  valor: number;
  data: string; // ISO yyyy-MM-dd
  categoria: string;
  salario?: boolean;
  recorrenteId?: number | null;
  userId?: string;
}
export interface Saida {
  id: number;
  descricao: string;
  valor: number;
  data: string;
  categoria: string;
  tipo: string; // fixa | variável
  metaId?: number | null;
  recorrenteId?: number | null;
  userId?: string;
}
export type EntradaInput = Omit<Entrada, 'id'>;
export type SaidaInput = Omit<Saida, 'id'>;

export interface CategoriaTotal { categoria: string; total: number; percentual: number | null; }
export interface OrcamentoUso {
  categoria: string; limite: number; gasto: number; restante: number;
  percentualUsado: number | null; status: 'ok' | 'warning' | 'exceeded' | string;
}
export interface InsightsResumo {
  mes: string;
  totalEntradas: number;
  totalSaidas: number;
  saldo: number;
  gastosPorCategoria: CategoriaTotal[];
  entradasPorCategoria: CategoriaTotal[];
  comparativoMesAnterior: {
    mesAnterior: string; totalEntradas: number; totalSaidas: number; saldo: number;
    variacaoEntradasPercentual: number | null;
    variacaoSaidasPercentual: number | null;
    variacaoSaldo: number;
  } | null;
  orcamentos: OrcamentoUso[];
  podeGastar: number;
}
export interface LancamentoRapido {
  confirmado: boolean; id: number | null; tipo: TipoLancamento;
  valor: number; categoria: string; descricao: string; data: string;
}
export interface Meta {
  id: number; nomeMeta: string; valorObjetivo: number; valorAtual: number;
  dataLimite: string | null; categoria: string; userId?: string;
}
export type MetaInput = Omit<Meta, 'id'>;
export interface Aporte {
  id: number; descricao: string; valor: number; data: string;
  categoria?: string; metaId?: number | null;
}
export interface Orcamento { id?: number; categoria: string; limite: number; userId?: string; }
export interface Recorrente {
  id: number; descricao: string; valor: number; tipoTransacao: TipoLancamento;
  categoriaSaida: string; tipoSaida: string; salario: boolean;
  diaVencimento: number; ativa: boolean; userId?: string;
}
export type RecorrenteInput = Omit<Recorrente, 'id'>;
export interface WhatsappVinculos { vinculado: boolean; numeros: string[]; }
export interface WhatsappCodigo { codigo: string; expiraEmSegundos: number; }
export interface ImportacaoResultado {
  importadas: number; ignoradas: number;
  erros: Array<{ linha?: number; mensagem?: string; [key: string]: unknown }>;
}
export const CATEGORIAS_SAIDA: ReadonlyArray<{ valor: string; rotulo: string }> = [
  { valor: 'moradia', rotulo: 'Moradia' }, { valor: 'alimentacao', rotulo: 'Alimentação' },
  { valor: 'transporte', rotulo: 'Transporte' }, { valor: 'lazer', rotulo: 'Lazer' },
  { valor: 'saude', rotulo: 'Saúde' }, { valor: 'educacao', rotulo: 'Educação' },
  { valor: 'assinaturas', rotulo: 'Assinaturas' }, { valor: 'outros', rotulo: 'Outros' },
];
export const CATEGORIAS_ENTRADA: ReadonlyArray<{ valor: string; rotulo: string }> = [
  { valor: 'salario', rotulo: 'Salário' }, { valor: 'freelance', rotulo: 'Freelance' },
  { valor: 'investimento', rotulo: 'Investimento' }, { valor: 'presente', rotulo: 'Presente' },
  { valor: 'reembolso', rotulo: 'Reembolso' }, { valor: 'outros', rotulo: 'Outros' },
];
export function rotuloCategoria(valor: string): string {
  return [...CATEGORIAS_SAIDA, ...CATEGORIAS_ENTRADA].find((c) => c.valor === valor)?.rotulo
    ?? (valor === 'metas' ? 'Metas' : valor);
}
