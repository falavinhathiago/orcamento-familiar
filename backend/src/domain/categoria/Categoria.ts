import { randomUUID } from 'node:crypto';
import { Entity } from '../shared/Entity';
import { DomainError } from '../shared/errors';
import { TIPOS_CATEGORIA, TipoCategoria } from './TipoCategoria';

export interface CategoriaProps {
  nome: string;
  tipo: TipoCategoria;
  cor: string;
  criadoEm: Date;
}

const COR_HEX = /^#[0-9a-fA-F]{6}$/;
const COR_PADRAO = '#607d8b';

export class Categoria extends Entity<CategoriaProps> {
  static criar(dados: { nome: string; tipo: TipoCategoria; cor?: string }, id: string = randomUUID()): Categoria {
    if (!TIPOS_CATEGORIA.includes(dados.tipo)) throw new DomainError('Tipo de categoria inválido');
    return new Categoria(id, {
      nome: Categoria.validarNome(dados.nome),
      tipo: dados.tipo,
      cor: Categoria.validarCor(dados.cor ?? COR_PADRAO),
      criadoEm: new Date(),
    });
  }

  static restaurar(id: string, props: CategoriaProps): Categoria {
    return new Categoria(id, { ...props });
  }

  get nome(): string {
    return this.props.nome;
  }

  get tipo(): TipoCategoria {
    return this.props.tipo;
  }

  get cor(): string {
    return this.props.cor;
  }

  get criadoEm(): Date {
    return this.props.criadoEm;
  }

  ehDespesa(): boolean {
    return this.props.tipo === 'DESPESA';
  }

  renomear(nome: string): void {
    this.props.nome = Categoria.validarNome(nome);
  }

  alterarCor(cor: string): void {
    this.props.cor = Categoria.validarCor(cor);
  }

  private static validarNome(nome: string): string {
    const limpo = (nome ?? '').trim();
    if (limpo.length < 2 || limpo.length > 60) throw new DomainError('Nome da categoria deve ter entre 2 e 60 caracteres');
    return limpo;
  }

  private static validarCor(cor: string): string {
    if (!COR_HEX.test(cor)) throw new DomainError('Cor deve estar no formato hexadecimal #RRGGBB');
    return cor.toLowerCase();
  }
}
