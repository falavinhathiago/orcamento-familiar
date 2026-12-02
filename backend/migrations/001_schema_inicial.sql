CREATE TABLE categorias (
  id UUID PRIMARY KEY,
  nome VARCHAR(60) NOT NULL,
  tipo VARCHAR(10) NOT NULL CHECK (tipo IN ('RECEITA', 'DESPESA')),
  cor CHAR(7) NOT NULL,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX ux_categorias_nome_tipo ON categorias (lower(nome), tipo);

CREATE TABLE lancamentos (
  id UUID PRIMARY KEY,
  descricao VARCHAR(120) NOT NULL,
  valor_centavos BIGINT NOT NULL CHECK (valor_centavos > 0),
  data DATE NOT NULL,
  tipo VARCHAR(10) NOT NULL CHECK (tipo IN ('RECEITA', 'DESPESA')),
  categoria_id UUID NOT NULL REFERENCES categorias (id) ON DELETE RESTRICT,
  responsavel VARCHAR(60),
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ix_lancamentos_data ON lancamentos (data);
CREATE INDEX ix_lancamentos_categoria ON lancamentos (categoria_id);

CREATE TABLE orcamentos (
  id UUID PRIMARY KEY,
  categoria_id UUID NOT NULL REFERENCES categorias (id) ON DELETE RESTRICT,
  ano SMALLINT NOT NULL,
  mes SMALLINT NOT NULL CHECK (mes BETWEEN 1 AND 12),
  limite_centavos BIGINT NOT NULL CHECK (limite_centavos > 0),
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT ux_orcamentos_categoria_competencia UNIQUE (categoria_id, ano, mes)
);
