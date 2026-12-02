import { Categoria } from '../../domain/categoria/Categoria';
import { ICategoriaRepository } from '../../domain/categoria/ICategoriaRepository';
import { TipoCategoria } from '../../domain/categoria/TipoCategoria';
import { ConflictError } from '../../domain/shared/errors';
import { UseCase } from '../UseCase';
import { CategoriaOutput, toCategoriaOutput } from './CategoriaOutput';

export interface CriarCategoriaInput {
  nome: string;
  tipo: TipoCategoria;
  cor?: string;
}

export class CriarCategoriaUseCase implements UseCase<CriarCategoriaInput, CategoriaOutput> {
  constructor(private readonly categorias: ICategoriaRepository) {}

  async execute(input: CriarCategoriaInput): Promise<CategoriaOutput> {
    const categoria = Categoria.criar(input);
    if (await this.categorias.existeComNome(categoria.nome, categoria.tipo)) {
      throw new ConflictError(`Já existe uma categoria de ${categoria.tipo.toLowerCase()} chamada "${categoria.nome}"`);
    }
    await this.categorias.salvar(categoria);
    return toCategoriaOutput(categoria);
  }
}
