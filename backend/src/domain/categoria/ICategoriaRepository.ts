import { Categoria } from './Categoria';
import { TipoCategoria } from './TipoCategoria';

export interface ICategoriaRepository {
  obterPorId(id: string): Promise<Categoria | null>;
  listar(tipo?: TipoCategoria): Promise<Categoria[]>;
  existeComNome(nome: string, tipo: TipoCategoria, ignorarId?: string): Promise<boolean>;
  salvar(categoria: Categoria): Promise<void>;
  remover(id: string): Promise<void>;
}
