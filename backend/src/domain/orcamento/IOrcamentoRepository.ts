import { Competencia } from '../shared/Competencia';
import { Orcamento } from './Orcamento';

export interface IOrcamentoRepository {
  obterPorId(id: string): Promise<Orcamento | null>;
  obterPorCategoriaECompetencia(categoriaId: string, competencia: Competencia): Promise<Orcamento | null>;
  listarPorCompetencia(competencia: Competencia): Promise<Orcamento[]>;
  existePorCategoria(categoriaId: string): Promise<boolean>;
  salvar(orcamento: Orcamento): Promise<void>;
  remover(id: string): Promise<void>;
}
