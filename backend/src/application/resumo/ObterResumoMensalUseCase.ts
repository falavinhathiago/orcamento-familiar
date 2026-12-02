import { ICategoriaRepository } from '../../domain/categoria/ICategoriaRepository';
import { ILancamentoRepository } from '../../domain/lancamento/ILancamentoRepository';
import { IOrcamentoRepository } from '../../domain/orcamento/IOrcamentoRepository';
import { CalculadoraResumoMensal, ResumoMensal } from '../../domain/resumo/ResumoMensal';
import { Competencia } from '../../domain/shared/Competencia';
import { UseCase } from '../UseCase';

export class ObterResumoMensalUseCase implements UseCase<{ ano: number; mes: number }, ResumoMensal> {
  constructor(
    private readonly categorias: ICategoriaRepository,
    private readonly lancamentos: ILancamentoRepository,
    private readonly orcamentos: IOrcamentoRepository,
    private readonly calculadora: CalculadoraResumoMensal = new CalculadoraResumoMensal(),
  ) {}

  async execute(input: { ano: number; mes: number }): Promise<ResumoMensal> {
    const competencia = Competencia.criar(input.ano, input.mes);
    const [categorias, lancamentos, orcamentos] = await Promise.all([
      this.categorias.listar(),
      this.lancamentos.listar({ competencia }),
      this.orcamentos.listarPorCompetencia(competencia),
    ]);
    return this.calculadora.calcular(competencia, categorias, lancamentos, orcamentos);
  }
}
