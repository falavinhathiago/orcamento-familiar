import { CompetenciaStore, deslocarCompetencia, rotuloCompetencia } from './competencia.store';

describe('CompetenciaStore', () => {
  it('desloca competências atravessando o ano', () => {
    expect(deslocarCompetencia({ ano: 2025, mes: 1 }, -1)).toEqual({ ano: 2024, mes: 12 });
    expect(deslocarCompetencia({ ano: 2025, mes: 12 }, 1)).toEqual({ ano: 2026, mes: 1 });
  });

  it('formata o rótulo em português', () => {
    expect(rotuloCompetencia({ ano: 2025, mes: 3 })).toBe('Março de 2025');
  });

  it('navega entre meses', () => {
    const store = new CompetenciaStore();
    store.irPara({ ano: 2025, mes: 6 });
    store.proxima();
    expect(store.rotulo()).toBe('Julho de 2025');
    store.anterior();
    store.anterior();
    expect(store.competencia()).toEqual({ ano: 2025, mes: 5 });
    expect(store.dataPadrao()).toBe('2025-05-01');
  });
});
