export type TipoCategoria = 'RECEITA' | 'DESPESA';

export interface Categoria {
  id: string;
  nome: string;
  tipo: TipoCategoria;
  cor: string;
}

export interface CategoriaInput {
  nome: string;
  tipo: TipoCategoria;
  cor?: string;
}

export interface Lancamento {
  id: string;
  descricao: string;
  valor: number;
  data: string;
  tipo: TipoCategoria;
  categoriaId: string;
  responsavel: string | null;
}

export interface LancamentoInput {
  descricao: string;
  valor: number;
  data: string;
  categoriaId: string;
  responsavel?: string | null;
}

export interface Orcamento {
  id: string;
  categoriaId: string;
  ano: number;
  mes: number;
  limite: number;
}

export interface ResumoCategoria {
  categoriaId: string;
  nome: string;
  tipo: TipoCategoria;
  cor: string;
  total: number;
  limite: number | null;
  percentualUtilizado: number | null;
  excedido: boolean;
}

export interface ResumoMensal {
  competencia: string;
  totalReceitas: number;
  totalDespesas: number;
  saldo: number;
  totalOrcado: number;
  categorias: ResumoCategoria[];
}

export interface Competencia {
  ano: number;
  mes: number;
}
