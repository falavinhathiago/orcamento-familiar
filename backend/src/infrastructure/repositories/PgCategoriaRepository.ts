import { Categoria } from '../../domain/categoria/Categoria';
import { ICategoriaRepository } from '../../domain/categoria/ICategoriaRepository';
import { TipoCategoria } from '../../domain/categoria/TipoCategoria';
import { IDbConnection } from '../database/IDbConnection';

interface CategoriaRow {
  id: string;
  nome: string;
  tipo: TipoCategoria;
  cor: string;
  criadoEm: Date;
}

const SELECT = `SELECT id, nome, tipo, cor, criado_em AS "criadoEm" FROM categorias`;
const toEntity = ({ id, ...props }: CategoriaRow) => Categoria.restaurar(id, props);

export class PgCategoriaRepository implements ICategoriaRepository {
  constructor(private readonly db: IDbConnection) {}

  async obterPorId(id: string): Promise<Categoria | null> {
    const row = await this.db.queryFirstOrDefault<CategoriaRow>(`${SELECT} WHERE id = @id`, { id });
    return row && toEntity(row);
  }

  async listar(tipo?: TipoCategoria): Promise<Categoria[]> {
    const rows = await this.db.query<CategoriaRow>(
      `${SELECT} WHERE (@tipo::varchar IS NULL OR tipo = @tipo) ORDER BY tipo DESC, nome`,
      { tipo: tipo ?? null },
    );
    return rows.map(toEntity);
  }

  async existeComNome(nome: string, tipo: TipoCategoria, ignorarId?: string): Promise<boolean> {
    const existe = await this.db.executeScalar<boolean>(
      `SELECT EXISTS (
         SELECT 1 FROM categorias
          WHERE lower(nome) = lower(@nome) AND tipo = @tipo AND (@ignorarId::uuid IS NULL OR id <> @ignorarId)
       )`,
      { nome, tipo, ignorarId: ignorarId ?? null },
    );
    return existe === true;
  }

  async salvar(c: Categoria): Promise<void> {
    await this.db.execute(
      `INSERT INTO categorias (id, nome, tipo, cor, criado_em)
       VALUES (@id, @nome, @tipo, @cor, @criadoEm)
       ON CONFLICT (id) DO UPDATE SET nome = EXCLUDED.nome, cor = EXCLUDED.cor`,
      { id: c.id, nome: c.nome, tipo: c.tipo, cor: c.cor, criadoEm: c.criadoEm },
    );
  }

  async remover(id: string): Promise<void> {
    await this.db.execute('DELETE FROM categorias WHERE id = @id', { id });
  }
}
