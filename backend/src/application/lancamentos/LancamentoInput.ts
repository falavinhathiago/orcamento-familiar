import { ICategoriaRepository } from '../../domain/categoria/ICategoriaRepository';
import { DadosLancamento } from '../../domain/lancamento/Lancamento';
import { NotFoundError } from '../../domain/shared/errors';
import { Money } from '../../domain/shared/Money';

export interface LancamentoInput {
  descricao: string;
  valor: number;
  data: string;
  categoriaId: string;
  responsavel?: string | null;
}

export async function montarDadosLancamento(input: LancamentoInput, categorias: ICategoriaRepository): Promise<DadosLancamento> {
  const categoria = await categorias.obterPorId(input.categoriaId);
  if (!categoria) throw new NotFoundError('Categoria não encontrada');
  return {
    descricao: input.descricao,
    valor: Money.fromDecimal(input.valor),
    data: input.data,
    categoria,
    responsavel: input.responsavel,
  };
}
