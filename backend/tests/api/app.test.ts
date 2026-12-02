import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { criarCasosDeUso } from '../../src/main/container';
import { criarApp } from '../../src/presentation/http/app';
import { criarRepositoriosEmMemoria } from '../fakes/InMemoryRepositories';

describe('API HTTP', () => {
  let app: ReturnType<typeof criarApp>;

  beforeEach(() => {
    app = criarApp(criarCasosDeUso(criarRepositoriosEmMemoria()));
  });

  it('fluxo completo: categoria, lançamentos, orçamento e resumo', async () => {
    const despesa = await request(app).post('/api/categorias').send({ nome: 'Moradia', tipo: 'DESPESA' }).expect(201);
    const receita = await request(app).post('/api/categorias').send({ nome: 'Salário', tipo: 'RECEITA' }).expect(201);

    await request(app)
      .post('/api/lancamentos')
      .send({ descricao: 'Salário', valor: 6000, data: '2025-07-05', categoriaId: receita.body.id, responsavel: 'Ana' })
      .expect(201);
    await request(app)
      .post('/api/lancamentos')
      .send({ descricao: 'Aluguel', valor: 2000, data: '2025-07-10', categoriaId: despesa.body.id })
      .expect(201);
    await request(app)
      .put('/api/orcamentos')
      .send({ categoriaId: despesa.body.id, ano: 2025, mes: 7, limite: 2500 })
      .expect(200);

    const resumo = await request(app).get('/api/resumo?ano=2025&mes=7').expect(200);
    expect(resumo.body).toMatchObject({ totalReceitas: 6000, totalDespesas: 2000, saldo: 4000, totalOrcado: 2500 });
    expect(resumo.body.categorias.find((c: { nome: string }) => c.nome === 'Moradia')).toMatchObject({ percentualUtilizado: 80 });
  });

  it('retorna 400 para payload inválido', async () => {
    const res = await request(app).post('/api/categorias').send({ nome: 'X' }).expect(400);
    expect(res.body.detalhes[0].campo).toBe('tipo');
  });

  it('retorna 422 para regra de domínio violada', async () => {
    const receita = await request(app).post('/api/categorias').send({ nome: 'Salário', tipo: 'RECEITA' });
    const res = await request(app)
      .put('/api/orcamentos')
      .send({ categoriaId: receita.body.id, ano: 2025, mes: 7, limite: 100 })
      .expect(422);
    expect(res.body.mensagem).toContain('despesa');
  });

  it('retorna 404 para lançamento inexistente', async () => {
    await request(app).delete(`/api/lancamentos/${crypto.randomUUID()}`).expect(404);
  });
});
