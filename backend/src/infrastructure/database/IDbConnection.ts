export type SqlParams = Record<string, unknown>;

/**
 * Abstração inspirada no Dapper: SQL escrito à mão, parâmetros nomeados (@nome)
 * e mapeamento direto das colunas retornadas para objetos tipados.
 */
export interface IDbConnection {
  query<T>(sql: string, params?: SqlParams): Promise<T[]>;
  queryFirstOrDefault<T>(sql: string, params?: SqlParams): Promise<T | null>;
  executeScalar<T>(sql: string, params?: SqlParams): Promise<T | null>;
  execute(sql: string, params?: SqlParams): Promise<number>;
}
