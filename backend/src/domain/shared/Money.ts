import { DomainError } from './errors';

export class Money {
  private constructor(private readonly cents: number) {}

  static fromDecimal(valor: number): Money {
    if (!Number.isFinite(valor)) throw new DomainError('Valor monetário inválido');
    return new Money(Math.round(Number((valor * 100).toPrecision(15))));
  }

  static fromCentavos(centavos: number): Money {
    if (!Number.isInteger(centavos)) throw new DomainError('Centavos devem ser um número inteiro');
    return new Money(centavos);
  }

  static zero(): Money {
    return new Money(0);
  }

  get centavos(): number {
    return this.cents;
  }

  get valor(): number {
    return this.cents / 100;
  }

  somar(outro: Money): Money {
    return new Money(this.cents + outro.cents);
  }

  subtrair(outro: Money): Money {
    return new Money(this.cents - outro.cents);
  }

  ehPositivo(): boolean {
    return this.cents > 0;
  }

  maiorQue(outro: Money): boolean {
    return this.cents > outro.cents;
  }

  percentualDe(total: Money): number {
    if (total.cents === 0) return 0;
    return Math.round((this.cents / total.cents) * 10000) / 100;
  }

  equals(outro: Money): boolean {
    return this.cents === outro.cents;
  }
}
