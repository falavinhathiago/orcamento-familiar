import { Pool } from 'pg';
import { executarMigrations } from '../infrastructure/database/migrator';
import { PgDbConnection } from '../infrastructure/database/PgDbConnection';
import { criarApp } from '../presentation/http/app';
import { config } from './config';
import { criarCasosDeUso, criarRepositoriosPg } from './container';

async function main(): Promise<void> {
  const pool = new Pool({ connectionString: config.databaseUrl });
  await executarMigrations(pool);

  const casos = criarCasosDeUso(criarRepositoriosPg(new PgDbConnection(pool)));
  const server = criarApp(casos, { corsOrigin: config.corsOrigin }).listen(config.port, () => {
    console.log(`API de orçamento familiar ouvindo na porta ${config.port}`);
  });

  const encerrar = () => server.close(() => void pool.end());
  process.on('SIGINT', encerrar);
  process.on('SIGTERM', encerrar);
}

main().catch((erro) => {
  console.error('Falha ao iniciar a API', erro);
  process.exit(1);
});
