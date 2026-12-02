import { Orcamento } from '../../domain/orcamento/Orcamento';

export interface OrcamentoOutput {
  id: string;
  categoriaId: string;
  ano: number;
  mes: number;
  limite: number;
}

export const toOrcamentoOutput = (o: Orcamento): OrcamentoOutput => ({
  id: o.id,
  categoriaId: o.categoriaId,
  ano: o.competencia.ano,
  mes: o.competencia.mes,
  limite: o.limite.valor,
});
