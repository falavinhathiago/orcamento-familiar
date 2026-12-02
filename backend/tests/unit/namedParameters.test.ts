import { describe, expect, it } from 'vitest';
import { compilarParametros } from '../../src/infrastructure/database/namedParameters';

describe('compilarParametros', () => {
  it('converte parâmetros nomeados em posicionais reaproveitando repetidos', () => {
    const { text, values } = compilarParametros('SELECT * FROM t WHERE (@tipo::varchar IS NULL OR tipo = @tipo) AND id = @id', {
      tipo: 'DESPESA',
      id: 1,
    });
    expect(text).toBe('SELECT * FROM t WHERE ($1::varchar IS NULL OR tipo = $1) AND id = $2');
    expect(values).toEqual(['DESPESA', 1]);
  });

  it('falha quando um parâmetro não é informado', () => {
    expect(() => compilarParametros('SELECT @x', {})).toThrow('@x');
  });
});
