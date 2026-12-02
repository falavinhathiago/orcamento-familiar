import { DomainError } from './errors';

const DATA_ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

export function validarDataIso(data: string): string {
  const match = DATA_ISO.exec(data);
  if (!match) throw new DomainError('Data deve estar no formato AAAA-MM-DD');
  const [, a, m, d] = match;
  const parsed = new Date(Date.UTC(Number(a), Number(m) - 1, Number(d)));
  if (parsed.getUTCFullYear() !== Number(a) || parsed.getUTCMonth() !== Number(m) - 1 || parsed.getUTCDate() !== Number(d)) {
    throw new DomainError('Data inexistente');
  }
  return data;
}

export class Competencia {
  private constructor(
    public readonly ano: number,
    public readonly mes: number,
  ) {}

  static criar(ano: number, mes: number): Competencia {
    if (!Number.isInteger(ano) || ano < 2000 || ano > 2100) throw new DomainError('Ano da competência inválido');
    if (!Number.isInteger(mes) || mes < 1 || mes > 12) throw new DomainError('Mês da competência inválido');
    return new Competencia(ano, mes);
  }

  static daData(data: string): Competencia {
    validarDataIso(data);
    return Competencia.criar(Number(data.slice(0, 4)), Number(data.slice(5, 7)));
  }

  get inicio(): string {
    return `${this.ano}-${pad(this.mes)}-01`;
  }

  get fim(): string {
    const ultimoDia = new Date(Date.UTC(this.ano, this.mes, 0)).getUTCDate();
    return `${this.ano}-${pad(this.mes)}-${pad(ultimoDia)}`;
  }

  contem(data: string): boolean {
    return data >= this.inicio && data <= this.fim;
  }

  equals(outra: Competencia): boolean {
    return this.ano === outra.ano && this.mes === outra.mes;
  }

  toString(): string {
    return `${this.ano}-${pad(this.mes)}`;
  }
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}
