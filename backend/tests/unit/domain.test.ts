import { describe, expect, it } from 'vitest';
import { Categoria } from '../../src/domain/categoria/Categoria';
import { Lancamento } from '../../src/domain/lancamento/Lancamento';
import { Orcamento } from '../../src/domain/orcamento/Orcamento';
import { CalculadoraResumoMensal } from '../../src/domain/resumo/ResumoMensal';
import { Competencia } from '../../src/domain/shared/Competencia';
import { DomainError } from '../../src/domain/shared/errors';
import { Money } from '../../src/domain/shared/Money';

const mercado = Categoria.criar({ nome: 'Mercado', tipo: 'DESPESA' });
const salario = Categoria.criar({ nome: 'Salário', tipo: 'RECEITA' });

describe('Money', () => {
  it('evita erros de ponto flutuante trabalhando em centavos', () => {
    expect(Money.fromDecimal(0.1).somar(Money.fromDecimal(0.2)).valor).toBe(0.3);
  });

  it('arredonda meio centavo para cima', () => {
    expect(Money.fromDecimal(10.075).centavos).toBe(1008);
  });

  it('calcula percentual', () => {
    expect(Money.fromDecimal(250).percentualDe(Money.fromDecimal(1000))).toBe(25);
  });
});

describe('Competencia', () => {
  it('calcula início e fim do mês considerando ano bissexto', () => {
    const c = Competencia.criar(2024, 2);
    expect(c.inicio).toBe('2024-02-01');
    expect(c.fim).toBe('2024-02-29');
    expect(c.toString()).toBe('2024-02');
  });

  it('rejeita mês inválido', () => {
    expect(() => Competencia.criar(2024, 13)).toThrow(DomainError);
  });

  it('rejeita data inexistente', () => {
    expect(() => Competencia.daData('2023-02-30')).toThrow('Data inexistente');
  });
});

describe('Categoria', () => {
  it('normaliza nome e cor', () => {
    const c = Categoria.criar({ nome: '  Pets ', tipo: 'DESPESA', cor: '#ABCDEF' });
    expect(c.nome).toBe('Pets');
    expect(c.cor).toBe('#abcdef');
  });

  it('rejeita nome curto', () => {
    expect(() => Categoria.criar({ nome: 'a', tipo: 'DESPESA' })).toThrow(DomainError);
  });
});

describe('Lancamento', () => {
  it('herda o tipo da categoria', () => {
    const l = Lancamento.registrar({ descricao: 'Compra do mês', valor: Money.fromDecimal(500), data: '2025-03-10', categoria: mercado });
    expect(l.tipo).toBe('DESPESA');
    expect(l.competencia.toString()).toBe('2025-03');
  });

  it('rejeita valor zero ou negativo', () => {
    expect(() =>
      Lancamento.registrar({ descricao: 'Inválido', valor: Money.fromDecimal(0), data: '2025-03-10', categoria: mercado }),
    ).toThrow('maior que zero');
  });

  it('rejeita data fora do intervalo de competências', () => {
    expect(() =>
      Lancamento.registrar({ descricao: 'Antigo', valor: Money.fromDecimal(10), data: '1999-12-31', categoria: mercado }),
    ).toThrow('Ano da competência');
  });
});

describe('Orcamento', () => {
  it('não permite orçamento para categoria de receita', () => {
    expect(() =>
      Orcamento.definir({ categoria: salario, competencia: Competencia.criar(2025, 3), limite: Money.fromDecimal(100) }),
    ).toThrow('categorias de despesa');
  });
});

describe('CalculadoraResumoMensal', () => {
  it('consolida receitas, despesas, saldo e consumo do orçamento', () => {
    const competencia = Competencia.criar(2025, 3);
    const lancamentos = [
      Lancamento.registrar({ descricao: 'Salário', valor: Money.fromDecimal(5000), data: '2025-03-05', categoria: salario }),
      Lancamento.registrar({ descricao: 'Mercado 1', valor: Money.fromDecimal(700), data: '2025-03-06', categoria: mercado }),
      Lancamento.registrar({ descricao: 'Mercado 2', valor: Money.fromDecimal(450.5), data: '2025-03-20', categoria: mercado }),
      Lancamento.registrar({ descricao: 'Mês seguinte', valor: Money.fromDecimal(99), data: '2025-04-01', categoria: mercado }),
    ];
    const orcamentos = [Orcamento.definir({ categoria: mercado, competencia, limite: Money.fromDecimal(1000) })];

    const resumo = new CalculadoraResumoMensal().calcular(competencia, [mercado, salario], lancamentos, orcamentos);

    expect(resumo.totalReceitas).toBe(5000);
    expect(resumo.totalDespesas).toBe(1150.5);
    expect(resumo.saldo).toBe(3849.5);
    expect(resumo.totalOrcado).toBe(1000);
    const linhaMercado = resumo.categorias.find((c) => c.categoriaId === mercado.id)!;
    expect(linhaMercado).toMatchObject({ total: 1150.5, limite: 1000, percentualUtilizado: 115.05, excedido: true });
  });
});
