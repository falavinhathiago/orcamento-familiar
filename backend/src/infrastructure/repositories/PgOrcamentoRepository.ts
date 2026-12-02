import { IOrcamentoRepository } from '../../domain/orcamento/IOrcamentoRepository';
import { Orcamento } from '../../domain/orcamento/Orcamento';
import { Competencia } from '../../domain/shared/Competencia';
import { Money } from '../../domain/shared/Money';
import { IDbConnection } from '../database/IDbConnection';

interface OrcamentoRow {
  id: string;
  categoriaId: string;
  ano: number;
  mes: number;
  limiteCentavos: string;
  criadoEm: Date;
}

const SELECT = `SELECT id, categoria_id AS "categoriaId", ano, mes,
                       limite_centavos AS "limiteCentavos", criado_em AS "criadoEm"
                  FROM orcamentos`;

const toEntity = (r: OrcamentoRow) =>
  Orcamento.restaurar(r.id, {
    categoriaId: r.categoriaId,
    competencia: Competencia.criar(r.ano, r.mes),
    limite: Money.fromCentavos(Number(r.limiteCentavos)),
    criadoEm: r.criadoEm,
  });

export class PgOrcamentoRepository implements IOrcamentoRepository {
  constructor(private readonly db: IDbConnection) {}

  async obterPorId(id: string): Promise<Orcamento | null> {
    const row = await this.db.queryFirstOrDefault<OrcamentoRow>(`${SELECT} WHERE id = @id`, { id });
    return row && toEntity(row);
  }

  async obterPorCategoriaECompetencia(categoriaId: string, competencia: Competencia): Promise<Orcamento | null> {
    const row = await this.db.queryFirstOrDefault<OrcamentoRow>(
      `${SELECT} WHERE categoria_id = @categoriaId AND ano = @ano AND mes = @mes`,
      { categoriaId, ano: competencia.ano, mes: competencia.mes },
    );
    return row && toEntity(row);
  }

  async listarPorCompetencia(competencia: Competencia): Promise<Orcamento[]> {
    const rows = await this.db.query<OrcamentoRow>(`${SELECT} WHERE ano = @ano AND mes = @mes`, {
      ano: competencia.ano,
      mes: competencia.mes,
    });
    return rows.map(toEntity);
  }

  async existePorCategoria(categoriaId: string): Promise<boolean> {
    const existe = await this.db.executeScalar<boolean>(
      'SELECT EXISTS (SELECT 1 FROM orcamentos WHERE categoria_id = @categoriaId)',
      { categoriaId },
    );
    return existe === true;
  }

  async salvar(o: Orcamento): Promise<void> {
    await this.db.execute(
      `INSERT INTO orcamentos (id, categoria_id, ano, mes, limite_centavos, criado_em)
       VALUES (@id, @categoriaId, @ano, @mes, @limiteCentavos, @criadoEm)
       ON CONFLICT (id) DO UPDATE SET limite_centavos = EXCLUDED.limite_centavos`,
      {
        id: o.id,
        categoriaId: o.categoriaId,
        ano: o.competencia.ano,
        mes: o.competencia.mes,
        limiteCentavos: o.limite.centavos,
        criadoEm: o.criadoEm,
      },
    );
  }

  async remover(id: string): Promise<void> {
    await this.db.execute('DELETE FROM orcamentos WHERE id = @id', { id });
  }
}
