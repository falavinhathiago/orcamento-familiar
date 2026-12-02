import { IOrcamentoRepository } from '../../domain/orcamento/IOrcamentoRepository';
import { NotFoundError } from '../../domain/shared/errors';
import { UseCase } from '../UseCase';

export class RemoverOrcamentoUseCase implements UseCase<{ id: string }, void> {
  constructor(private readonly orcamentos: IOrcamentoRepository) {}

  async execute({ id }: { id: string }): Promise<void> {
    if (!(await this.orcamentos.obterPorId(id))) throw new NotFoundError('Orçamento não encontrado');
    await this.orcamentos.remover(id);
  }
}
