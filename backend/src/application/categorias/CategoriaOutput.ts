import { Categoria } from '../../domain/categoria/Categoria';
import { TipoCategoria } from '../../domain/categoria/TipoCategoria';

export interface CategoriaOutput {
  id: string;
  nome: string;
  tipo: TipoCategoria;
  cor: string;
}

export const toCategoriaOutput = (c: Categoria): CategoriaOutput => ({ id: c.id, nome: c.nome, tipo: c.tipo, cor: c.cor });
