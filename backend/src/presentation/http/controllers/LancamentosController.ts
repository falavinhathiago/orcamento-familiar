import { Request, Response, Router } from 'express';
import { CasosDeUso } from '../../../main/container';
import { idParam, lancamentoBody, listarLancamentosQuery } from '../schemas';

export function lancamentosRouter(casos: CasosDeUso['lancamentos']): Router {
  const router = Router();

  router.get('/', async (req: Request, res: Response) => {
    res.json(await casos.listar.execute(listarLancamentosQuery.parse(req.query)));
  });

  router.post('/', async (req: Request, res: Response) => {
    res.status(201).json(await casos.registrar.execute(lancamentoBody.parse(req.body)));
  });

  router.put('/:id', async (req: Request, res: Response) => {
    const { id } = idParam.parse(req.params);
    res.json(await casos.atualizar.execute({ id, ...lancamentoBody.parse(req.body) }));
  });

  router.delete('/:id', async (req: Request, res: Response) => {
    await casos.remover.execute(idParam.parse(req.params));
    res.status(204).end();
  });

  return router;
}
