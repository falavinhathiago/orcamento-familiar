import { Injectable, computed, signal } from '@angular/core';
import { Competencia } from '../models/models';

const MESES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

export function deslocarCompetencia({ ano, mes }: Competencia, meses: number): Competencia {
  const indice = ano * 12 + (mes - 1) + meses;
  return { ano: Math.floor(indice / 12), mes: (indice % 12) + 1 };
}

export function rotuloCompetencia({ ano, mes }: Competencia): string {
  return `${MESES[mes - 1]} de ${ano}`;
}

@Injectable({ providedIn: 'root' })
export class CompetenciaStore {
  private readonly estado = signal<Competencia>(CompetenciaStore.atual());

  readonly competencia = this.estado.asReadonly();
  readonly rotulo = computed(() => rotuloCompetencia(this.estado()));

  anterior(): void {
    this.estado.update((c) => deslocarCompetencia(c, -1));
  }

  proxima(): void {
    this.estado.update((c) => deslocarCompetencia(c, 1));
  }

  irPara(competencia: Competencia): void {
    this.estado.set(competencia);
  }

  /** Data padrão para novos lançamentos: hoje, se estiver na competência, senão o 1º dia. */
  dataPadrao(): string {
    const { ano, mes } = this.estado();
    const hoje = new Date();
    if (hoje.getFullYear() === ano && hoje.getMonth() + 1 === mes) {
      return `${ano}-${String(mes).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`;
    }
    return `${ano}-${String(mes).padStart(2, '0')}-01`;
  }

  private static atual(): Competencia {
    const hoje = new Date();
    return { ano: hoje.getFullYear(), mes: hoje.getMonth() + 1 };
  }
}
