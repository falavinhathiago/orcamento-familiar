import { ICategoriaRepository } from '../../domain/categoria/ICategoriaRepository';
import { IOrcamentoRepository } from '../../domain/orcamento/IOrcamentoRepository';
import { Orcamento } from '../../domain/orcamento/Orcamento';
import { Competencia } from '../../domain/shared/Competencia';
import { NotFoundError } from '../../domain/shared/errors';
import { Money } from '../../domain/shared/Money';
import { UseCase } from '../UseCase';
import { OrcamentoOutput, toOrcamentoOutput } from './OrcamentoOutput';

export interface DefinirOrcamentoInput {
  categoriaId: string;
  ano: number;
  mes: number;
  limite: number;
}

export class DefinirOrcamentoUseCase implements UseCase<DefinirOrcamentoInput, OrcamentoOutput> {
  constructor(
    private readonly orcamentos: IOrcamentoRepository,
    private readonly categorias: ICategoriaRepository,
  ) {}

  async execute(input: DefinirOrcamentoInput): Promise<OrcamentoOutput> {
    const categoria = await this.categorias.obterPorId(input.categoriaId);
    if (!categoria) throw new NotFoundError('Categoria não encontrada');
    const competencia = Competencia.criar(input.ano, input.mes);
    const limite = Money.fromDecimal(input.limite);

    const existente = await this.orcamentos.obterPorCategoriaECompetencia(categoria.id, competencia);
    const orcamento = existente ?? Orcamento.definir({ categoria, competencia, limite });
    if (existente) existente.alterarLimite(limite);

    await this.orcamentos.salvar(orcamento);
    return toOrcamentoOutput(orcamento);
  }
}
