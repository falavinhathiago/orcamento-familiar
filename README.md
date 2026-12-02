# Orçamento Familiar

Aplicação de orçamento doméstico com:

- **backend/**: API REST em Node.js + TypeScript (Express 5), com DDD, SOLID e SQL puro no estilo Dapper sobre PostgreSQL (`pg`).
- **frontend/**: SPA em Angular 22 (standalone, signals, zoneless).

## Funcionalidades

- **Categorias** de receita e despesa (com cor), com nomes únicos por tipo.
- **Lançamentos** (receitas/despesas) por mês, com responsável opcional, filtros por tipo e categoria.
- **Orçamentos** mensais por categoria de despesa, com acompanhamento de utilização e cópia do mês anterior.
- **Painel** com receitas, despesas, saldo, total orçado, gráfico de despesas por categoria e alertas de orçamento excedido.

## Arquitetura do backend

```
backend/src
├── domain/          # Entidades, value objects, regras e contratos de repositório
│   ├── shared/      # Entity, Money (centavos), Competencia (ano/mês), erros
│   ├── categoria/   # Categoria + ICategoriaRepository
│   ├── lancamento/  # Lancamento + ILancamentoRepository
│   ├── orcamento/   # Orcamento + IOrcamentoRepository
│   └── resumo/      # CalculadoraResumoMensal (serviço de domínio)
├── application/     # Casos de uso (um por classe) e DTOs de saída
├── infrastructure/
│   ├── database/    # IDbConnection (estilo Dapper), PgDbConnection, migrator
│   └── repositories/# Implementações Pg*Repository com SQL escrito à mão
├── presentation/http# Express: controllers, validação (zod), tratamento de erros
└── main/            # Composition root (container), config e server
```

Princípios aplicados:

- **SRP**: cada caso de uso é uma classe com um único `execute`.
- **OCP / DIP**: casos de uso dependem de interfaces do domínio (`I*Repository`); a infraestrutura as implementa. Os testes trocam o Postgres por repositórios em memória sem alterar nenhum caso de uso.
- **ISP**: repositórios expõem só as operações que o domínio usa.
- **LSP**: `PgCategoriaRepository` e `InMemoryCategoriaRepository` são intercambiáveis.

### Acesso a dados estilo Dapper

`IDbConnection` oferece `query<T>`, `queryFirstOrDefault<T>`, `executeScalar<T>` e `execute`, com parâmetros nomeados `@nome` convertidos para `$1, $2...` do PostgreSQL. As colunas são mapeadas por alias (`criado_em AS "criadoEm"`):

```ts
const row = await db.queryFirstOrDefault<CategoriaRow>(
  'SELECT id, nome, tipo, cor, criado_em AS "criadoEm" FROM categorias WHERE id = @id',
  { id },
);
```

Valores monetários são guardados em centavos (`BIGINT`) para evitar erros de ponto flutuante. As migrations ficam em `backend/migrations` e são aplicadas automaticamente na subida da API.

### Endpoints

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | `/api/categorias?tipo=` | Lista categorias |
| POST | `/api/categorias` | Cria categoria `{ nome, tipo, cor? }` |
| PUT | `/api/categorias/:id` | Renomeia / altera cor |
| DELETE | `/api/categorias/:id` | Remove (409 se houver vínculos) |
| GET | `/api/lancamentos?ano=&mes=&tipo=&categoriaId=` | Lista lançamentos |
| POST | `/api/lancamentos` | Registra `{ descricao, valor, data, categoriaId, responsavel? }` |
| PUT | `/api/lancamentos/:id` | Atualiza lançamento |
| DELETE | `/api/lancamentos/:id` | Remove lançamento |
| GET | `/api/orcamentos?ano=&mes=` | Lista orçamentos do mês |
| PUT | `/api/orcamentos` | Define/atualiza `{ categoriaId, ano, mes, limite }` |
| DELETE | `/api/orcamentos/:id` | Remove orçamento |
| GET | `/api/resumo?ano=&mes=` | Resumo mensal consolidado |

Erros: `400` validação, `404` não encontrado, `409` conflito, `422` regra de domínio.

## Como executar

### Com Docker (tudo)

```bash
docker compose up --build
```

Frontend em http://localhost:4200 e API em http://localhost:3000.

### Desenvolvimento

```bash
docker compose up -d db

cd backend
cp .env.example .env
npm install
npm run dev        # http://localhost:3000

cd ../frontend
npm install
npm start          # http://localhost:4200 (proxy de /api para a porta 3000)
```

### Testes

```bash
cd backend && npm test && npm run typecheck
cd frontend && npx ng test --watch=false
```
