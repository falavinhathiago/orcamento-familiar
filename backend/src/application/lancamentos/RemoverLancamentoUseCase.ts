import { ILancamentoRepository } from '../../domain/lancamento/ILancamentoRepository';
import { NotFoundError } from '../../domain/shared/errors';
import { UseCase } from '../UseCase';

export class RemoverLancamentoUseCase implements UseCase<{ id: string }, void> {
  constructor(private readonly lancamentos: ILancamentoRepository) {}

  async execute({ id }: { id: string }): Promise<void> {
    if (!(await this.lancamentos.obterPorId(id))) throw new NotFoundError('Lançamento não encontrado');
    await this.lancamentos.remover(id);
  }
}
