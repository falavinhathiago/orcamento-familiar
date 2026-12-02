import { Categoria } from '../../src/domain/categoria/Categoria';
import { ICategoriaRepository } from '../../src/domain/categoria/ICategoriaRepository';
import { TipoCategoria } from '../../src/domain/categoria/TipoCategoria';
import { FiltroLancamentos, ILancamentoRepository } from '../../src/domain/lancamento/ILancamentoRepository';
import { Lancamento } from '../../src/domain/lancamento/Lancamento';
import { IOrcamentoRepository } from '../../src/domain/orcamento/IOrcamentoRepository';
import { Orcamento } from '../../src/domain/orcamento/Orcamento';
import { Competencia } from '../../src/domain/shared/Competencia';
import { Repositorios } from '../../src/main/container';

export class InMemoryCategoriaRepository implements ICategoriaRepository {
  readonly itens = new Map<string, Categoria>();

  async obterPorId(id: string) {
    return this.itens.get(id) ?? null;
  }
  async listar(tipo?: TipoCategoria) {
    return [...this.itens.values()].filter((c) => !tipo || c.tipo === tipo);
  }
  async existeComNome(nome: string, tipo: TipoCategoria, ignorarId?: string) {
    return [...this.itens.values()].some((c) => c.nome.toLowerCase() === nome.toLowerCase() && c.tipo === tipo && c.id !== ignorarId);
  }
  async salvar(c: Categoria) {
    this.itens.set(c.id, c);
  }
  async remover(id: string) {
    this.itens.delete(id);
  }
}

export class InMemoryLancamentoRepository implements ILancamentoRepository {
  readonly itens = new Map<string, Lancamento>();

  async obterPorId(id: string) {
    return this.itens.get(id) ?? null;
  }
  async listar(filtro: FiltroLancamentos = {}) {
    return [...this.itens.values()].filter(
      (l) =>
        (!filtro.competencia || filtro.competencia.contem(l.data)) &&
        (!filtro.categoriaId || l.categoriaId === filtro.categoriaId) &&
        (!filtro.tipo || l.tipo === filtro.tipo),
    );
  }
  async existePorCategoria(categoriaId: string) {
    return [...this.itens.values()].some((l) => l.categoriaId === categoriaId);
  }
  async salvar(l: Lancamento) {
    this.itens.set(l.id, l);
  }
  async remover(id: string) {
    this.itens.delete(id);
  }
}

export class InMemoryOrcamentoRepository implements IOrcamentoRepository {
  readonly itens = new Map<string, Orcamento>();

  async obterPorId(id: string) {
    return this.itens.get(id) ?? null;
  }
  async obterPorCategoriaECompetencia(categoriaId: string, competencia: Competencia) {
    return [...this.itens.values()].find((o) => o.categoriaId === categoriaId && o.competencia.equals(competencia)) ?? null;
  }
  async listarPorCompetencia(competencia: Competencia) {
    return [...this.itens.values()].filter((o) => o.competencia.equals(competencia));
  }
  async existePorCategoria(categoriaId: string) {
    return [...this.itens.values()].some((o) => o.categoriaId === categoriaId);
  }
  async salvar(o: Orcamento) {
    this.itens.set(o.id, o);
  }
  async remover(id: string) {
    this.itens.delete(id);
  }
}

export function criarRepositoriosEmMemoria() {
  return {
    categorias: new InMemoryCategoriaRepository(),
    lancamentos: new InMemoryLancamentoRepository(),
    orcamentos: new InMemoryOrcamentoRepository(),
  } satisfies Repositorios;
}
