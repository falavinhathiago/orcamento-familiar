import { ICategoriaRepository } from '../../domain/categoria/ICategoriaRepository';
import { ILancamentoRepository } from '../../domain/lancamento/ILancamentoRepository';
import { Lancamento } from '../../domain/lancamento/Lancamento';
import { UseCase } from '../UseCase';
import { LancamentoInput, montarDadosLancamento } from './LancamentoInput';
import { LancamentoOutput, toLancamentoOutput } from './LancamentoOutput';

export class RegistrarLancamentoUseCase implements UseCase<LancamentoInput, LancamentoOutput> {
  constructor(
    private readonly lancamentos: ILancamentoRepository,
    private readonly categorias: ICategoriaRepository,
  ) {}

  async execute(input: LancamentoInput): Promise<LancamentoOutput> {
    const lancamento = Lancamento.registrar(await montarDadosLancamento(input, this.categorias));
    await this.lancamentos.salvar(lancamento);
    return toLancamentoOutput(lancamento);
  }
}
