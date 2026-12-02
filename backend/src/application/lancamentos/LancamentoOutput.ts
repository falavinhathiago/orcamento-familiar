import { TipoCategoria } from '../../domain/categoria/TipoCategoria';
import { Lancamento } from '../../domain/lancamento/Lancamento';

export interface LancamentoOutput {
  id: string;
  descricao: string;
  valor: number;
  data: string;
  tipo: TipoCategoria;
  categoriaId: string;
  responsavel: string | null;
}

export const toLancamentoOutput = (l: Lancamento): LancamentoOutput => ({
  id: l.id,
  descricao: l.descricao,
  valor: l.valor.valor,
  data: l.data,
  tipo: l.tipo,
  categoriaId: l.categoriaId,
  responsavel: l.responsavel,
});
