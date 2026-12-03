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

  it('acepta el signo de multiplicacion de la ayuda de sintaxis', () => {
    const result = graphFunction('2×x', { min: 1, max: 2, samples: 2 });

    expect(result.ok).toBe(true);
    expect(result.branches[0].points.map((point) => point.y)).toEqual([2, 4]);
  });

  it('acepta el signo de division de la ayuda de sintaxis', () => {
    const result = graphFunction('4÷x', { min: 1, max: 2, samples: 2 });

    expect(result.ok).toBe(true);
    expect(result.branches[0].points.map((point) => point.y)).toEqual([4, 2]);
  });

  it('acepta el signo menos unicode de la ayuda de sintaxis', () => {
    const result = graphFunction('x−1', { min: 0, max: 1, samples: 2 });

    expect(result.ok).toBe(true);
    expect(result.branches[0].points.map((point) => point.y)).toEqual([-1, 0]);
  });

  it('corta la rama de tan(x) en la asintota real de pi/2', () => {
    const result = graphFunction('tan(x)', { min: 0, max: Math.PI, samples: 9 });

    expect(result.ok).toBe(true);
    // Math.tan(pi/2) es finito pero enorme: se trata como divergencia, la rama se
    // corta en la asintota real y el valor gigante no entra en el dibujo.
    expect(result.branches).toHaveLength(2);
    expect(result.discontinuities).toHaveLength(1);
    expect(result.discontinuities[0].x).toBeCloseTo(Math.PI / 2, 9);

    const drawnValues = result.branches.flatMap((branch) => branch.points.map((point) => point.y));
    expect(drawnValues.every((y) => Math.abs(y) <= 1e6)).toBe(true);
    expect(result.branches[0].points.some((point) => point.x === Math.PI / 2)).toBe(false);
  });

  // Estos tests documentan el comportamiento actual del motor en dominios con singularidades.
  it('documenta como el motor trata log(x) al cruzar cero', () => {
    const result = graphFunction('log(x)', { min: -2, max: 2, samples: 9 });

    expect(result.ok).toBe(true);
    // log no esta definida en x <= 0: se reporta una sola discontinuidad en la
    // ultima muestra no definida (x = 0) y la rama empieza en x = 0.5.
    expect(result.discontinuities).toEqual([{ x: 0 }]);
    expect(result.branches).toHaveLength(1);
    expect(result.branches[0].points[0].x).toBe(0.5);
    result.branches[0].points.forEach((point) => {
      expect(Number.isFinite(point.y)).toBe(true);
    });
  });

  it('documenta como el motor trata sqrt(x) al cruzar cero', () => {
    const result = graphFunction('sqrt(x)', { min: -2, max: 2, samples: 9 });

    expect(result.ok).toBe(true);
    // sqrt no esta definida en x < 0: la discontinuidad se marca en la ultima
    // muestra negativa (-0.5) y la rama arranca en x = 0.
    expect(result.discontinuities).toEqual([{ x: -0.5 }]);
    expect(result.branches).toHaveLength(1);

    const points = result.branches[0].points;
    expect(points).toHaveLength(5);
    expect(points.every((point) => point.x >= 0)).toBe(true);
    expect(points[0]).toEqual({ x: 0, y: 0 });
    expect(points[1].y).toBeCloseTo(Math.sqrt(0.5), 12);
    expect(points[4].y).toBeCloseTo(Math.sqrt(2), 12);
  });
});
