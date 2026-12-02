import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { ConflictError, DomainError, NotFoundError } from '../../../domain/shared/errors';

export function errorHandler(erro: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (erro instanceof ZodError) {
    res.status(400).json({
      mensagem: 'Requisição inválida',
      detalhes: erro.issues.map((i) => ({ campo: i.path.join('.'), mensagem: i.message })),
    });
    return;
  }
  if (erro instanceof NotFoundError) {
    res.status(404).json({ mensagem: erro.message });
    return;
  }
  if (erro instanceof ConflictError) {
    res.status(409).json({ mensagem: erro.message });
    return;
  }
  if (erro instanceof DomainError) {
    res.status(422).json({ mensagem: erro.message });
    return;
  }
  console.error(erro);
  res.status(500).json({ mensagem: 'Erro interno do servidor' });
}
