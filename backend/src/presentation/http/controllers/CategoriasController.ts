import { Request, Response, Router } from 'express';
import { CasosDeUso } from '../../../main/container';
import { atualizarCategoriaBody, criarCategoriaBody, idParam, listarCategoriasQuery } from '../schemas';

export function categoriasRouter(casos: CasosDeUso['categorias']): Router {
  const router = Router();

  router.get('/', async (req: Request, res: Response) => {
    res.json(await casos.listar.execute(listarCategoriasQuery.parse(req.query)));
  });

  router.post('/', async (req: Request, res: Response) => {
    res.status(201).json(await casos.criar.execute(criarCategoriaBody.parse(req.body)));
  });

  router.put('/:id', async (req: Request, res: Response) => {
    const { id } = idParam.parse(req.params);
    res.json(await casos.atualizar.execute({ id, ...atualizarCategoriaBody.parse(req.body) }));
  });

  router.delete('/:id', async (req: Request, res: Response) => {
    await casos.remover.execute(idParam.parse(req.params));
    res.status(204).end();
  });

  return router;
}
