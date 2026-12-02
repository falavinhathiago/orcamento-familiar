import { randomUUID } from 'node:crypto';
import { Categoria } from '../categoria/Categoria';
import { TipoCategoria } from '../categoria/TipoCategoria';
import { Competencia } from '../shared/Competencia';
import { Entity } from '../shared/Entity';
import { DomainError } from '../shared/errors';
import { Money } from '../shared/Money';

export interface LancamentoProps {
  descricao: string;
  valor: Money;
  data: string;
  categoriaId: string;
  tipo: TipoCategoria;
  responsavel: string | null;
  criadoEm: Date;
}

export interface DadosLancamento {
  descricao: string;
  valor: Money;
  data: string;
  categoria: Categoria;
  responsavel?: string | null;
}

export class Lancamento extends Entity<LancamentoProps> {
  static registrar(dados: DadosLancamento, id: string = randomUUID()): Lancamento {
    return new Lancamento(id, { ...Lancamento.validar(dados), criadoEm: new Date() });
  }

  static restaurar(id: string, props: LancamentoProps): Lancamento {
    return new Lancamento(id, { ...props });
  }

  get descricao(): string {
    return this.props.descricao;
  }

  get valor(): Money {
    return this.props.valor;
  }

  get data(): string {
    return this.props.data;
  }

  get categoriaId(): string {
    return this.props.categoriaId;
  }

  get tipo(): TipoCategoria {
    return this.props.tipo;
  }

  get responsavel(): string | null {
    return this.props.responsavel;
  }

  get criadoEm(): Date {
    return this.props.criadoEm;
  }

  get competencia(): Competencia {
    return Competencia.daData(this.props.data);
  }

  atualizar(dados: DadosLancamento): void {
    this.props = { ...this.props, ...Lancamento.validar(dados) };
  }

  private static validar(dados: DadosLancamento): Omit<LancamentoProps, 'criadoEm'> {
    const descricao = (dados.descricao ?? '').trim();
    if (descricao.length < 2 || descricao.length > 120) throw new DomainError('Descrição deve ter entre 2 e 120 caracteres');
    if (!dados.valor.ehPositivo()) throw new DomainError('Valor do lançamento deve ser maior que zero');
    Competencia.daData(dados.data);
    const responsavel = dados.responsavel?.trim() || null;
    if (responsavel && responsavel.length > 60) throw new DomainError('Responsável deve ter no máximo 60 caracteres');
    return {
      descricao,
      valor: dados.valor,
      data: dados.data,
      categoriaId: dados.categoria.id,
      tipo: dados.categoria.tipo,
      responsavel,
    };
  }
}
