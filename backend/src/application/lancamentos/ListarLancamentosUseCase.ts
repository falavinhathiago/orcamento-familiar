import { TipoCategoria } from '../../domain/categoria/TipoCategoria';
import { ILancamentoRepository } from '../../domain/lancamento/ILancamentoRepository';
import { Competencia } from '../../domain/shared/Competencia';
import { DomainError } from '../../domain/shared/errors';
import { UseCase } from '../UseCase';
import { LancamentoOutput, toLancamentoOutput } from './LancamentoOutput';

export interface ListarLancamentosInput {
  ano?: number;
  mes?: number;
  categoriaId?: string;
  tipo?: TipoCategoria;
}

export class ListarLancamentosUseCase implements UseCase<ListarLancamentosInput, LancamentoOutput[]> {
  constructor(private readonly lancamentos: ILancamentoRepository) {}

  async execute(input: ListarLancamentosInput): Promise<LancamentoOutput[]> {
    if ((input.ano === undefined) !== (input.mes === undefined)) {
      throw new DomainError('Informe ano e mês juntos para filtrar por competência');
    }
    const competencia = input.ano && input.mes ? Competencia.criar(input.ano, input.mes) : undefined;
    const lista = await this.lancamentos.listar({ competencia, categoriaId: input.categoriaId, tipo: input.tipo });
    return lista.map(toLancamentoOutput);
  }
}
