/**
 * Tolerâncias numéricas por classe de conversão (TESTING.md §3.4, P-006).
 *
 * Não é uma suíte de testes: o `testMatch` do projeto exige `.test.` no nome.
 *
 * **Por que a temperatura precisa de piso absoluto.** As conversões lineares
 * somam no máximo dois arredondamentos, então o erro é proporcional ao valor
 * e uma tolerância relativa basta. A temperatura passa por um intermediário
 * de ~273 K: para uma entrada próxima do zero em °F, o resultado sofre
 * cancelamento catastrófico e o erro relativo cresce sem que haja perda de
 * exatidão absoluta. Medido: `1e-6 °F` convertido para °C e de volta difere
 * do original em ~9,6e-15 absolutos — irrelevante em valor absoluto, mas
 * ~9,6e-9 em termos relativos. Daí o piso de 1e-9.
 */

/** Erro relativo máximo aceito em conversões lineares. */
export const LINEAR_RELATIVE_TOLERANCE = 1e-12;

/** Erro relativo máximo aceito em conversões de temperatura. */
export const TEMPERATURE_RELATIVE_TOLERANCE = 1e-12;

/** Piso absoluto para conversões de temperatura, por causa do cancelamento. */
export const TEMPERATURE_ABSOLUTE_TOLERANCE = 1e-9;

function expectWithinTolerance(
  actual: number,
  expected: number,
  tolerance: number,
  label: string,
): void {
  const difference = Math.abs(actual - expected);
  expect({
    label,
    actual,
    expected,
    difference,
    tolerance,
    withinTolerance: difference <= tolerance,
  }).toEqual({
    label,
    actual,
    expected,
    difference,
    tolerance,
    withinTolerance: true,
  });
}

/** Compara um resultado de conversão linear com o valor esperado. */
export function expectLinear(actual: number, expected: number, label: string): void {
  expectWithinTolerance(
    actual,
    expected,
    LINEAR_RELATIVE_TOLERANCE * Math.abs(expected),
    label,
  );
}

/** Compara um resultado de conversão de temperatura com o valor esperado. */
export function expectTemperature(actual: number, expected: number, label: string): void {
  expectWithinTolerance(
    actual,
    expected,
    Math.max(
      TEMPERATURE_ABSOLUTE_TOLERANCE,
      TEMPERATURE_RELATIVE_TOLERANCE * Math.abs(expected),
    ),
    label,
  );
}
