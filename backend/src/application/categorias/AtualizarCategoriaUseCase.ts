import { ICategoriaRepository } from '../../domain/categoria/ICategoriaRepository';
import { ConflictError, NotFoundError } from '../../domain/shared/errors';
import { UseCase } from '../UseCase';
import { CategoriaOutput, toCategoriaOutput } from './CategoriaOutput';

export interface AtualizarCategoriaInput {
  id: string;
  nome: string;
  cor?: string;
}

export class AtualizarCategoriaUseCase implements UseCase<AtualizarCategoriaInput, CategoriaOutput> {
  constructor(private readonly categorias: ICategoriaRepository) {}

  async execute(input: AtualizarCategoriaInput): Promise<CategoriaOutput> {
    const categoria = await this.categorias.obterPorId(input.id);
    if (!categoria) throw new NotFoundError('Categoria não encontrada');
    categoria.renomear(input.nome);
    if (input.cor) categoria.alterarCor(input.cor);
    if (await this.categorias.existeComNome(categoria.nome, categoria.tipo, categoria.id)) {
      throw new ConflictError(`Já existe uma categoria de ${categoria.tipo.toLowerCase()} chamada "${categoria.nome}"`);
    }
    await this.categorias.salvar(categoria);
    return toCategoriaOutput(categoria);
  }
}
