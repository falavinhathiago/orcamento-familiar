import { SqlParams } from './IDbConnection';

const PARAMETRO = /(?<![@\w])@([a-zA-Z_][a-zA-Z0-9_]*)/g;

/** Converte "@nome" em "$1", "$2"... reaproveitando o índice de parâmetros repetidos. */
export function compilarParametros(sql: string, params: SqlParams = {}): { text: string; values: unknown[] } {
  const indices = new Map<string, number>();
  const values: unknown[] = [];
  const text = sql.replace(PARAMETRO, (_, nome: string) => {
    if (!(nome in params)) throw new Error(`Parâmetro SQL "@${nome}" não informado`);
    let indice = indices.get(nome);
    if (indice === undefined) {
      values.push(params[nome]);
      indice = values.length;
      indices.set(nome, indice);
    }
    return `$${indice}`;
  });
  return { text, values };
}
