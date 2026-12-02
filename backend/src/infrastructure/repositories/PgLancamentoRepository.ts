import { TipoCategoria } from '../../domain/categoria/TipoCategoria';
import { FiltroLancamentos, ILancamentoRepository } from '../../domain/lancamento/ILancamentoRepository';
import { Lancamento } from '../../domain/lancamento/Lancamento';
import { Money } from '../../domain/shared/Money';
import { IDbConnection } from '../database/IDbConnection';

interface LancamentoRow {
  id: string;
  descricao: string;
  valorCentavos: string;
  data: string;
  tipo: TipoCategoria;
  categoriaId: string;
  responsavel: string | null;
  criadoEm: Date;
}

const SELECT = `SELECT id, descricao, valor_centavos AS "valorCentavos", data, tipo,
                       categoria_id AS "categoriaId", responsavel, criado_em AS "criadoEm"
                  FROM lancamentos`;

const toEntity = ({ id, valorCentavos, ...props }: LancamentoRow) =>
  Lancamento.restaurar(id, { ...props, valor: Money.fromCentavos(Number(valorCentavos)) });

export class PgLancamentoRepository implements ILancamentoRepository {
  constructor(private readonly db: IDbConnection) {}

  async obterPorId(id: string): Promise<Lancamento | null> {
    const row = await this.db.queryFirstOrDefault<LancamentoRow>(`${SELECT} WHERE id = @id`, { id });
    return row && toEntity(row);
  }

  async listar(filtro: FiltroLancamentos = {}): Promise<Lancamento[]> {
    const rows = await this.db.query<LancamentoRow>(
      `${SELECT}
        WHERE (@inicio::date IS NULL OR data BETWEEN @inicio::date AND @fim::date)
          AND (@categoriaId::uuid IS NULL OR categoria_id = @categoriaId)
          AND (@tipo::varchar IS NULL OR tipo = @tipo)
        ORDER BY data DESC, criado_em DESC`,
      {
        inicio: filtro.competencia?.inicio ?? null,
        fim: filtro.competencia?.fim ?? null,
        categoriaId: filtro.categoriaId ?? null,
        tipo: filtro.tipo ?? null,
      },
    );
    return rows.map(toEntity);
  }

  async existePorCategoria(categoriaId: string): Promise<boolean> {
    const existe = await this.db.executeScalar<boolean>(
      'SELECT EXISTS (SELECT 1 FROM lancamentos WHERE categoria_id = @categoriaId)',
      { categoriaId },
    );
    return existe === true;
  }

  async salvar(l: Lancamento): Promise<void> {
    await this.db.execute(
      `INSERT INTO lancamentos (id, descricao, valor_centavos, data, tipo, categoria_id, responsavel, criado_em)
       VALUES (@id, @descricao, @valorCentavos, @data, @tipo, @categoriaId, @responsavel, @criadoEm)
       ON CONFLICT (id) DO UPDATE SET
         descricao = EXCLUDED.descricao, valor_centavos = EXCLUDED.valor_centavos, data = EXCLUDED.data,
         tipo = EXCLUDED.tipo, categoria_id = EXCLUDED.categoria_id, responsavel = EXCLUDED.responsavel`,
      {
        id: l.id,
        descricao: l.descricao,
        valorCentavos: l.valor.centavos,
        data: l.data,
        tipo: l.tipo,
        categoriaId: l.categoriaId,
        responsavel: l.responsavel,
        criadoEm: l.criadoEm,
      },
    );
  }

  async remover(id: string): Promise<void> {
    await this.db.execute('DELETE FROM lancamentos WHERE id = @id', { id });
  }
}
