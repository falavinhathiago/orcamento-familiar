import { Request, Response, Router } from 'express';
import { CasosDeUso } from '../../../main/container';
import { competenciaQuery } from '../schemas';

export function resumoRouter(casos: CasosDeUso['resumo']): Router {
  const router = Router();

  router.get('/', async (req: Request, res: Response) => {
    res.json(await casos.obter.execute(competenciaQuery.parse(req.query)));
  });

  return router;
}
