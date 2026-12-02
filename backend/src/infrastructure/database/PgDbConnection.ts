import { Pool, QueryResultRow, types } from 'pg';
import { IDbConnection, SqlParams } from './IDbConnection';
import { compilarParametros } from './namedParameters';

const PG_DATE_OID = 1082;
types.setTypeParser(PG_DATE_OID, (valor: string) => valor);

export class PgDbConnection implements IDbConnection {
  constructor(private readonly pool: Pool) {}

  async query<T>(sql: string, params?: SqlParams): Promise<T[]> {
    const { text, values } = compilarParametros(sql, params);
    const result = await this.pool.query<QueryResultRow>(text, values);
    return result.rows as T[];
  }

  async queryFirstOrDefault<T>(sql: string, params?: SqlParams): Promise<T | null> {
    const rows = await this.query<T>(sql, params);
    return rows[0] ?? null;
  }

  async executeScalar<T>(sql: string, params?: SqlParams): Promise<T | null> {
    const row = await this.queryFirstOrDefault<Record<string, T>>(sql, params);
    return row ? (Object.values(row)[0] ?? null) : null;
  }

  async execute(sql: string, params?: SqlParams): Promise<number> {
    const { text, values } = compilarParametros(sql, params);
    const result = await this.pool.query(text, values);
    return result.rowCount ?? 0;
  }
}
