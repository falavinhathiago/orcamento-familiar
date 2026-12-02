import { ICategoriaRepository } from '../../domain/categoria/ICategoriaRepository';
import { ILancamentoRepository } from '../../domain/lancamento/ILancamentoRepository';
import { IOrcamentoRepository } from '../../domain/orcamento/IOrcamentoRepository';
import { ConflictError, NotFoundError } from '../../domain/shared/errors';
import { UseCase } from '../UseCase';

export class RemoverCategoriaUseCase implements UseCase<{ id: string }, void> {
  constructor(
    private readonly categorias: ICategoriaRepository,
    private readonly lancamentos: ILancamentoRepository,
    private readonly orcamentos: IOrcamentoRepository,
  ) {}

  async execute({ id }: { id: string }): Promise<void> {
    if (!(await this.categorias.obterPorId(id))) throw new NotFoundError('Categoria não encontrada');
    if ((await this.lancamentos.existePorCategoria(id)) || (await this.orcamentos.existePorCategoria(id))) {
      throw new ConflictError('Categoria possui lançamentos ou orçamentos vinculados e não pode ser removida');
    }
    await this.categorias.remover(id);
  }
}
