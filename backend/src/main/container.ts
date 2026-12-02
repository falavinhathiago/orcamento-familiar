import { AtualizarCategoriaUseCase } from '../application/categorias/AtualizarCategoriaUseCase';
import { CriarCategoriaUseCase } from '../application/categorias/CriarCategoriaUseCase';
import { ListarCategoriasUseCase } from '../application/categorias/ListarCategoriasUseCase';
import { RemoverCategoriaUseCase } from '../application/categorias/RemoverCategoriaUseCase';
import { AtualizarLancamentoUseCase } from '../application/lancamentos/AtualizarLancamentoUseCase';
import { ListarLancamentosUseCase } from '../application/lancamentos/ListarLancamentosUseCase';
import { RegistrarLancamentoUseCase } from '../application/lancamentos/RegistrarLancamentoUseCase';
import { RemoverLancamentoUseCase } from '../application/lancamentos/RemoverLancamentoUseCase';
import { DefinirOrcamentoUseCase } from '../application/orcamentos/DefinirOrcamentoUseCase';
import { ListarOrcamentosUseCase } from '../application/orcamentos/ListarOrcamentosUseCase';
import { RemoverOrcamentoUseCase } from '../application/orcamentos/RemoverOrcamentoUseCase';
import { ObterResumoMensalUseCase } from '../application/resumo/ObterResumoMensalUseCase';
import { ICategoriaRepository } from '../domain/categoria/ICategoriaRepository';
import { ILancamentoRepository } from '../domain/lancamento/ILancamentoRepository';
import { IOrcamentoRepository } from '../domain/orcamento/IOrcamentoRepository';
import { IDbConnection } from '../infrastructure/database/IDbConnection';
import { PgCategoriaRepository } from '../infrastructure/repositories/PgCategoriaRepository';
import { PgLancamentoRepository } from '../infrastructure/repositories/PgLancamentoRepository';
import { PgOrcamentoRepository } from '../infrastructure/repositories/PgOrcamentoRepository';

export interface Repositorios {
  categorias: ICategoriaRepository;
  lancamentos: ILancamentoRepository;
  orcamentos: IOrcamentoRepository;
}

export function criarRepositoriosPg(db: IDbConnection): Repositorios {
  return {
    categorias: new PgCategoriaRepository(db),
    lancamentos: new PgLancamentoRepository(db),
    orcamentos: new PgOrcamentoRepository(db),
  };
}

export function criarCasosDeUso({ categorias, lancamentos, orcamentos }: Repositorios) {
  return {
    categorias: {
      criar: new CriarCategoriaUseCase(categorias),
      listar: new ListarCategoriasUseCase(categorias),
      atualizar: new AtualizarCategoriaUseCase(categorias),
      remover: new RemoverCategoriaUseCase(categorias, lancamentos, orcamentos),
    },
    lancamentos: {
      registrar: new RegistrarLancamentoUseCase(lancamentos, categorias),
      listar: new ListarLancamentosUseCase(lancamentos),
      atualizar: new AtualizarLancamentoUseCase(lancamentos, categorias),
      remover: new RemoverLancamentoUseCase(lancamentos),
    },
    orcamentos: {
      definir: new DefinirOrcamentoUseCase(orcamentos, categorias),
      listar: new ListarOrcamentosUseCase(orcamentos),
      remover: new RemoverOrcamentoUseCase(orcamentos),
    },
    resumo: {
      obter: new ObterResumoMensalUseCase(categorias, lancamentos, orcamentos),
    },
  };
}

export type CasosDeUso = ReturnType<typeof criarCasosDeUso>;
