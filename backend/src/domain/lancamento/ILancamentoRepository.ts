import { TipoCategoria } from '../categoria/TipoCategoria';
import { Competencia } from '../shared/Competencia';
import { Lancamento } from './Lancamento';

export interface FiltroLancamentos {
  competencia?: Competencia;
  categoriaId?: string;
  tipo?: TipoCategoria;
}

export interface ILancamentoRepository {
  obterPorId(id: string): Promise<Lancamento | null>;
  listar(filtro?: FiltroLancamentos): Promise<Lancamento[]>;
  existePorCategoria(categoriaId: string): Promise<boolean>;
  salvar(lancamento: Lancamento): Promise<void>;
  remover(id: string): Promise<void>;
}
