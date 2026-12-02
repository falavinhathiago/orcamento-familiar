export const TIPOS_CATEGORIA = ['RECEITA', 'DESPESA'] as const;

export type TipoCategoria = (typeof TIPOS_CATEGORIA)[number];
