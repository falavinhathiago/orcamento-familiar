import { randomUUID } from 'node:crypto';
import { Categoria } from '../categoria/Categoria';
import { Competencia } from '../shared/Competencia';
import { Entity } from '../shared/Entity';
import { DomainError } from '../shared/errors';
import { Money } from '../shared/Money';

export interface OrcamentoProps {
  categoriaId: string;
  competencia: Competencia;
  limite: Money;
  criadoEm: Date;
}

export class Orcamento extends Entity<OrcamentoProps> {
  static definir(dados: { categoria: Categoria; competencia: Competencia; limite: Money }, id: string = randomUUID()): Orcamento {
    if (!dados.categoria.ehDespesa()) throw new DomainError('Orçamentos só podem ser definidos para categorias de despesa');
    return new Orcamento(id, {
      categoriaId: dados.categoria.id,
      competencia: dados.competencia,
      limite: Orcamento.validarLimite(dados.limite),
      criadoEm: new Date(),
    });
  }

  static restaurar(id: string, props: OrcamentoProps): Orcamento {
    return new Orcamento(id, { ...props });
  }

  get categoriaId(): string {
    return this.props.categoriaId;
  }

  get competencia(): Competencia {
    return this.props.competencia;
  }

  get limite(): Money {
    return this.props.limite;
  }

  get criadoEm(): Date {
    return this.props.criadoEm;
  }

  alterarLimite(limite: Money): void {
    this.props.limite = Orcamento.validarLimite(limite);
  }

  private static validarLimite(limite: Money): Money {
    if (!limite.ehPositivo()) throw new DomainError('Limite do orçamento deve ser maior que zero');
    return limite;
  }
}
