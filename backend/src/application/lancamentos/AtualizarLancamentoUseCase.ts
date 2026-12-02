import { ICategoriaRepository } from '../../domain/categoria/ICategoriaRepository';
import { ILancamentoRepository } from '../../domain/lancamento/ILancamentoRepository';
import { NotFoundError } from '../../domain/shared/errors';
import { UseCase } from '../UseCase';
import { LancamentoInput, montarDadosLancamento } from './LancamentoInput';
import { LancamentoOutput, toLancamentoOutput } from './LancamentoOutput';

export class AtualizarLancamentoUseCase implements UseCase<LancamentoInput & { id: string }, LancamentoOutput> {
  constructor(
    private readonly lancamentos: ILancamentoRepository,
    private readonly categorias: ICategoriaRepository,
  ) {}

  async execute(input: LancamentoInput & { id: string }): Promise<LancamentoOutput> {
    const lancamento = await this.lancamentos.obterPorId(input.id);
    if (!lancamento) throw new NotFoundError('Lançamento não encontrado');
    lancamento.atualizar(await montarDadosLancamento(input, this.categorias));
    await this.lancamentos.salvar(lancamento);
    return toLancamentoOutput(lancamento);
  }
}
