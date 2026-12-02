import { z } from 'zod';
import { TIPOS_CATEGORIA } from '../../domain/categoria/TipoCategoria';

export const idParam = z.object({ id: z.uuid('Id inválido') });

export const competenciaQuery = z.object({
  ano: z.coerce.number().int(),
  mes: z.coerce.number().int(),
});

export const criarCategoriaBody = z.object({
  nome: z.string(),
  tipo: z.enum(TIPOS_CATEGORIA),
  cor: z.string().optional(),
});

export const atualizarCategoriaBody = z.object({
  nome: z.string(),
  cor: z.string().optional(),
});

export const listarCategoriasQuery = z.object({ tipo: z.enum(TIPOS_CATEGORIA).optional() });

export const lancamentoBody = z.object({
  descricao: z.string(),
  valor: z.number(),
  data: z.string(),
  categoriaId: z.uuid('Categoria inválida'),
  responsavel: z.string().nullish(),
});

export const listarLancamentosQuery = z.object({
  ano: z.coerce.number().int().optional(),
  mes: z.coerce.number().int().optional(),
  categoriaId: z.uuid().optional(),
  tipo: z.enum(TIPOS_CATEGORIA).optional(),
});

export const definirOrcamentoBody = z.object({
  categoriaId: z.uuid('Categoria inválida'),
  ano: z.number().int(),
  mes: z.number().int(),
  limite: z.number(),
});
