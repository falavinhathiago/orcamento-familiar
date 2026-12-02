import { IOrcamentoRepository } from '../../domain/orcamento/IOrcamentoRepository';
import { Competencia } from '../../domain/shared/Competencia';
import { UseCase } from '../UseCase';
import { OrcamentoOutput, toOrcamentoOutput } from './OrcamentoOutput';

export class ListarOrcamentosUseCase implements UseCase<{ ano: number; mes: number }, OrcamentoOutput[]> {
  constructor(private readonly orcamentos: IOrcamentoRepository) {}

  async execute(input: { ano: number; mes: number }): Promise<OrcamentoOutput[]> {
    const lista = await this.orcamentos.listarPorCompetencia(Competencia.criar(input.ano, input.mes));
    return lista.map(toOrcamentoOutput);
  }
}
