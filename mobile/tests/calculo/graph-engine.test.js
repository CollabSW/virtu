import { describe, expect, it } from '@jest/globals';

import { GRAPH_LIMITS, graphFunction } from '@/modules/calculo/services/graphEngine';

describe('motor seguro para graficar f(x)', () => {
  it('grafica x^2 con valores correctos', () => {
    const result = graphFunction('x^2', { min: -2, max: 2, samples: 5 });

    expect(result.ok).toBe(true);
    expect(result.branches).toHaveLength(1);

    const points = result.branches[0].points;
    expect(points).toHaveLength(5);
    expect(points.find((point) => point.x === 0).y).toBeCloseTo(0, 9);
    expect(points.find((point) => point.x === 2).y).toBeCloseTo(4, 9);
  });

  it('grafica sin(x) dentro de [-1, 1]', () => {
    const result = graphFunction('sin(x)', { min: -Math.PI, max: Math.PI, samples: 21 });

    expect(result.ok).toBe(true);

    const values = result.branches.flatMap((branch) => branch.points.map((point) => point.y));
    expect(values.length).toBeGreaterThan(0);
    values.forEach((value) => {
      expect(value).toBeGreaterThanOrEqual(-1.000001);
      expect(value).toBeLessThanOrEqual(1.000001);
    });
  });

  it('detecta la asintota de 1/x y separa las ramas', () => {
    const result = graphFunction('1/x', { min: -1, max: 1, samples: 5 });

    expect(result.ok).toBe(true);
    expect(result.discontinuities.some((point) => Math.abs(point.x) < 0.5)).toBe(true);
    expect(result.branches.length).toBeGreaterThanOrEqual(2);
  });

  it('rechaza una expresion vacia', () => {
    expect(graphFunction('').error.code).toBe('empty-expression');
  });

  it('rechaza multiplicacion implicita', () => {
    expect(graphFunction('2x').error.code).toBe('unknown-token');
  });

  it('rechaza una expresion demasiado larga', () => {
    expect(GRAPH_LIMITS.maxExpressionLength).toBe(120);
    expect(graphFunction('x+'.repeat(80)).error.code).toBe('expression-too-long');
  });

  it('rechaza un dominio invalido', () => {
    expect(graphFunction('x', { min: 5, max: 1 }).error.code).toBe('invalid-domain');
  });

  it('reporta division por cero', () => {
    expect(graphFunction('1/0').error.code).toBe('division-by-zero');
  });

  it('rechaza una expresion demasiado profunda', () => {
    expect(GRAPH_LIMITS.maxDepth).toBe(32);

    const code = graphFunction(`${'('.repeat(40)}x${')'.repeat(40)}`).error.code;
    expect(['too-complex', 'unexpected-token']).toContain(code);
  });
});
