import cors from 'cors';
import express, { Express } from 'express';
import { CasosDeUso } from '../../main/container';
import { categoriasRouter } from './controllers/CategoriasController';
import { lancamentosRouter } from './controllers/LancamentosController';
import { orcamentosRouter } from './controllers/OrcamentosController';
import { resumoRouter } from './controllers/ResumoController';
import { errorHandler } from './middlewares/errorHandler';

export function criarApp(casos: CasosDeUso, opcoes: { corsOrigin?: string } = {}): Express {
  const app = express();
  app.use(cors({ origin: opcoes.corsOrigin ?? '*' }));
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });
  app.use('/api/categorias', categoriasRouter(casos.categorias));
  app.use('/api/lancamentos', lancamentosRouter(casos.lancamentos));
  app.use('/api/orcamentos', orcamentosRouter(casos.orcamentos));
  app.use('/api/resumo', resumoRouter(casos.resumo));

  app.use((_req, res) => {
    res.status(404).json({ mensagem: 'Rota não encontrada' });
  });
  app.use(errorHandler);
  return app;
}
