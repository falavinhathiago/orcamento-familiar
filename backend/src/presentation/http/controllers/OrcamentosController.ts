import { Request, Response, Router } from 'express';
import { CasosDeUso } from '../../../main/container';
import { competenciaQuery, definirOrcamentoBody, idParam } from '../schemas';

export function orcamentosRouter(casos: CasosDeUso['orcamentos']): Router {
  const router = Router();

  router.get('/', async (req: Request, res: Response) => {
    res.json(await casos.listar.execute(competenciaQuery.parse(req.query)));
  });

  router.put('/', async (req: Request, res: Response) => {
    res.json(await casos.definir.execute(definirOrcamentoBody.parse(req.body)));
  });

  router.delete('/:id', async (req: Request, res: Response) => {
    await casos.remover.execute(idParam.parse(req.params));
    res.status(204).end();
  });

  return router;
}
