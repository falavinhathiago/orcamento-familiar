import { ICategoriaRepository } from '../../domain/categoria/ICategoriaRepository';
import { TipoCategoria } from '../../domain/categoria/TipoCategoria';
import { UseCase } from '../UseCase';
import { CategoriaOutput, toCategoriaOutput } from './CategoriaOutput';

export class ListarCategoriasUseCase implements UseCase<{ tipo?: TipoCategoria }, CategoriaOutput[]> {
  constructor(private readonly categorias: ICategoriaRepository) {}

  async execute(input: { tipo?: TipoCategoria }): Promise<CategoriaOutput[]> {
    return (await this.categorias.listar(input.tipo)).map(toCategoriaOutput);
  }
}
