import { Categoria } from '../categoria/Categoria';
import { TipoCategoria } from '../categoria/TipoCategoria';
import { Lancamento } from '../lancamento/Lancamento';
import { Orcamento } from '../orcamento/Orcamento';
import { Competencia } from '../shared/Competencia';
import { Money } from '../shared/Money';

export interface ResumoCategoria {
  categoriaId: string;
  nome: string;
  tipo: TipoCategoria;
  cor: string;
  total: number;
  limite: number | null;
  percentualUtilizado: number | null;
  excedido: boolean;
}

export interface ResumoMensal {
  competencia: string;
  totalReceitas: number;
  totalDespesas: number;
  saldo: number;
  totalOrcado: number;
  categorias: ResumoCategoria[];
}

export class CalculadoraResumoMensal {
  calcular(competencia: Competencia, categorias: Categoria[], lancamentos: Lancamento[], orcamentos: Orcamento[]): ResumoMensal {
    const doMes = lancamentos.filter((l) => competencia.contem(l.data));
    const doMesOrcamentos = orcamentos.filter((o) => o.competencia.equals(competencia));

    const totalPorCategoria = new Map<string, Money>();
    for (const l of doMes) {
      totalPorCategoria.set(l.categoriaId, (totalPorCategoria.get(l.categoriaId) ?? Money.zero()).somar(l.valor));
    }
    const limitePorCategoria = new Map(doMesOrcamentos.map((o) => [o.categoriaId, o.limite]));

    const somarPorTipo = (tipo: TipoCategoria) =>
      doMes.filter((l) => l.tipo === tipo).reduce((acc, l) => acc.somar(l.valor), Money.zero());
    const receitas = somarPorTipo('RECEITA');
    const despesas = somarPorTipo('DESPESA');
    const totalOrcado = doMesOrcamentos.reduce((acc, o) => acc.somar(o.limite), Money.zero());

    const resumoCategorias = categorias
      .filter((c) => totalPorCategoria.has(c.id) || limitePorCategoria.has(c.id))
      .map<ResumoCategoria>((c) => {
        const total = totalPorCategoria.get(c.id) ?? Money.zero();
        const limite = limitePorCategoria.get(c.id) ?? null;
        return {
          categoriaId: c.id,
          nome: c.nome,
          tipo: c.tipo,
          cor: c.cor,
          total: total.valor,
          limite: limite?.valor ?? null,
          percentualUtilizado: limite ? total.percentualDe(limite) : null,
          excedido: limite ? total.maiorQue(limite) : false,
        };
      })
      .sort((a, b) => a.tipo.localeCompare(b.tipo) || b.total - a.total);

    return {
      competencia: competencia.toString(),
      totalReceitas: receitas.valor,
      totalDespesas: despesas.valor,
      saldo: receitas.subtrair(despesas).valor,
      totalOrcado: totalOrcado.valor,
      categorias: resumoCategorias,
    };
  }
}
