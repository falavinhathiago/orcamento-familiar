import { beforeEach, describe, expect, it } from 'vitest';
import { ConflictError, NotFoundError } from '../../src/domain/shared/errors';
import { CasosDeUso, criarCasosDeUso } from '../../src/main/container';
import { criarRepositoriosEmMemoria } from '../fakes/InMemoryRepositories';

describe('Casos de uso', () => {
  let casos: CasosDeUso;

  beforeEach(() => {
    casos = criarCasosDeUso(criarRepositoriosEmMemoria());
  });

  it('impede categorias duplicadas do mesmo tipo', async () => {
    await casos.categorias.criar.execute({ nome: 'Lazer', tipo: 'DESPESA' });
    await expect(casos.categorias.criar.execute({ nome: 'lazer', tipo: 'DESPESA' })).rejects.toBeInstanceOf(ConflictError);
    await expect(casos.categorias.criar.execute({ nome: 'Lazer', tipo: 'RECEITA' })).resolves.toBeDefined();
  });

  it('registra lançamento e falha para categoria inexistente', async () => {
    const cat = await casos.categorias.criar.execute({ nome: 'Mercado', tipo: 'DESPESA' });
    const l = await casos.lancamentos.registrar.execute({ descricao: 'Feira', valor: 120.35, data: '2025-05-02', categoriaId: cat.id });
    expect(l).toMatchObject({ valor: 120.35, tipo: 'DESPESA', responsavel: null });

    await expect(
      casos.lancamentos.registrar.execute({ descricao: 'X', valor: 1, data: '2025-05-02', categoriaId: crypto.randomUUID() }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('definir orçamento duas vezes atualiza o limite existente', async () => {
    const cat = await casos.categorias.criar.execute({ nome: 'Mercado', tipo: 'DESPESA' });
    const primeiro = await casos.orcamentos.definir.execute({ categoriaId: cat.id, ano: 2025, mes: 5, limite: 800 });
    const segundo = await casos.orcamentos.definir.execute({ categoriaId: cat.id, ano: 2025, mes: 5, limite: 900 });
    expect(segundo.id).toBe(primeiro.id);
    expect(await casos.orcamentos.listar.execute({ ano: 2025, mes: 5 })).toEqual([segundo]);
  });

  it('não remove categoria com lançamentos', async () => {
    const cat = await casos.categorias.criar.execute({ nome: 'Mercado', tipo: 'DESPESA' });
    await casos.lancamentos.registrar.execute({ descricao: 'Feira', valor: 10, data: '2025-05-02', categoriaId: cat.id });
    await expect(casos.categorias.remover.execute({ id: cat.id })).rejects.toBeInstanceOf(ConflictError);
  });

  it('filtra lançamentos pela competência', async () => {
    const cat = await casos.categorias.criar.execute({ nome: 'Mercado', tipo: 'DESPESA' });
    await casos.lancamentos.registrar.execute({ descricao: 'Maio', valor: 10, data: '2025-05-31', categoriaId: cat.id });
    await casos.lancamentos.registrar.execute({ descricao: 'Junho', valor: 10, data: '2025-06-01', categoriaId: cat.id });
    const maio = await casos.lancamentos.listar.execute({ ano: 2025, mes: 5 });
    expect(maio.map((l) => l.descricao)).toEqual(['Maio']);
  });

  it('exige ano e mês juntos no filtro de lançamentos', async () => {
    await expect(casos.lancamentos.listar.execute({ ano: 2025 })).rejects.toThrow('ano e mês juntos');
  });
});
