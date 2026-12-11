import {
  convert,
  formatPlainNumber,
  getDefaultPair,
  parseNumber,
  roundForDisplay,
  type CategoryId,
} from '../../src/core';
import {
  createConversionReducer,
  createInitialState,
  selectInput,
  selectResult,
  type ConversionAction,
  type ConversionState,
} from '../../src/features/conversion/state';

const INITIAL_STATE = createInitialState('pt-BR');
const reducer = createConversionReducer('pt-BR');

/** Aplica uma sequência de ações a partir do estado inicial. */
function run(...actions: ConversionAction[]): ConversionState {
  return actions.reduce(reducer, INITIAL_STATE);
}

describe('estado inicial', () => {
  it('abre em Comprimento, Metro → Pé, sem valor (PRODUCT.md §4 e D-022)', () => {
    expect(INITIAL_STATE).toEqual({
      categoryId: 'length',
      fromUnitId: 'meter',
      toUnitId: 'foot',
      input: '',
      inputLocale: 'pt-BR',
    });
  });

  it('usa o par padrão do catálogo, sem duplicá-lo à mão', () => {
    const expected = getDefaultPair('length');
    expect(INITIAL_STATE.fromUnitId).toBe(expected.from);
    expect(INITIAL_STATE.toUnitId).toBe(expected.to);
  });

  it('não produz resultado nem erro com o campo vazio', () => {
    expect(selectResult(INITIAL_STATE, 'pt-BR')).toEqual({ status: 'empty' });
  });
});

describe('digitação', () => {
  it('preserva unidades e categoria', () => {
    const state = run({ type: 'change-input', text: '12' });

    expect(state.input).toBe('12');
    expect(state.fromUnitId).toBe('meter');
    expect(state.toUnitId).toBe('foot');
    expect(state.categoryId).toBe('length');
  });

  it('converte durante a digitação', () => {
    const state = run({ type: 'change-input', text: '1' });

    expect(selectResult(state, 'pt-BR')).toEqual({
      status: 'ok',
      value: 3.280839895013123,
      display: '3,2808399',
    });
  });

  it('normaliza zeros à esquerda ao perder o foco (D-032)', () => {
    const typing = run({ type: 'change-input', text: '007' });
    expect(typing.input).toBe('007');

    expect(reducer(typing, { type: 'blur-input' }).input).toBe('7');
  });

  it('mantém o texto inválido ao perder o foco, sem inventar número', () => {
    const typing = run({ type: 'change-input', text: 'abc' });
    expect(reducer(typing, { type: 'blur-input' }).input).toBe('abc');
  });
});

describe('sinal negativo (controle +/− de temperatura)', () => {
  it('insere o hífen quando não há sinal', () => {
    const state = run({ type: 'change-input', text: '10' }, { type: 'toggle-sign' });

    expect(state.input).toBe('-10');
  });

  it('remove o sinal quando já existe', () => {
    const state = run(
      { type: 'change-input', text: '-10' },
      { type: 'toggle-sign' },
    );

    expect(state.input).toBe('10');
  });

  it('remove também o sinal tipográfico, aceito pelo parser', () => {
    const state = run({ type: 'change-input', text: '−10' }, { type: 'toggle-sign' });

    expect(state.input).toBe('10');
  });

  it('normaliza espaços das pontas, para o parser não recusar o resultado', () => {
    const state = run({ type: 'change-input', text: ' 10 ' }, { type: 'toggle-sign' });

    expect(state.input).toBe('-10');
    expect(parseNumber(state.input, 'pt-BR')).toEqual({ status: 'valid', value: -10 });
  });

  it('produz entrada incompleta quando o campo está vazio', () => {
    const state = run({ type: 'toggle-sign' });

    expect(state.input).toBe('-');
    expect(selectResult(state, 'pt-BR')).toEqual({ status: 'incomplete' });
  });
});

describe('mudança de categoria (PRODUCT.md §5.3)', () => {
  it('preserva o texto digitado e carrega o par padrão da nova categoria', () => {
    const state = run(
      { type: 'change-input', text: '12' },
      { type: 'change-category', categoryId: 'mass' },
    );

    expect(state.input).toBe('12');
    expect(state.categoryId).toBe('mass');
    expect(state.fromUnitId).toBe('kilogram');
    expect(state.toUnitId).toBe('pound');
  });

  it('reinterpreta o valor na nova unidade de origem, sem converter a grandeza', () => {
    // 12 metros viram 12 quilogramas — não há conversão semântica entre
    // categorias (PRODUCT.md §5.3 e §12).
    const state = run(
      { type: 'change-input', text: '12' },
      { type: 'change-category', categoryId: 'mass' },
    );

    expect(selectResult(state, 'pt-BR')).toEqual({
      status: 'ok',
      value: 26.455471462185308,
      display: '26,455471',
    });
  });

  it('não altera nada quando a categoria escolhida já está ativa', () => {
    const state = run(
      { type: 'change-input', text: '1' },
      { type: 'select-unit', target: 'from', unitId: 'kilometer' },
    );

    expect(reducer(state, { type: 'change-category', categoryId: 'length' })).toBe(state);
  });

  it('aplica o par padrão de cada categoria do catálogo', () => {
    const categories: CategoryId[] = ['length', 'mass', 'temperature', 'volume', 'speed', 'area'];

    for (const categoryId of categories) {
      const state = run({ type: 'change-category', categoryId });
      const expected = getDefaultPair(categoryId);

      expect(state.fromUnitId).toBe(expected.from);
      expect(state.toUnitId).toBe(expected.to);
    }
  });
});

describe('seleção de unidade (PRODUCT.md §5.4)', () => {
  it('troca a unidade de origem', () => {
    const state = run({ type: 'select-unit', target: 'from', unitId: 'kilometer' });

    expect(state.fromUnitId).toBe('kilometer');
    expect(state.toUnitId).toBe('foot');
  });

  it('troca a unidade de destino', () => {
    const state = run({ type: 'select-unit', target: 'to', unitId: 'inch' });

    expect(state.toUnitId).toBe('inch');
    expect(state.fromUnitId).toBe('meter');
  });

  it('aceita origem e destino iguais, que preservam o valor (PRODUCT.md §5.2)', () => {
    const state = run(
      { type: 'change-input', text: '7' },
      { type: 'select-unit', target: 'to', unitId: 'meter' },
    );

    expect(selectResult(state, 'pt-BR')).toEqual({ status: 'ok', value: 7, display: '7' });
  });

  it('recusa unidade de outra categoria, mantendo a invariante do motor', () => {
    const state = run({ type: 'select-unit', target: 'from', unitId: 'kilogram' });

    expect(state).toBe(INITIAL_STATE);
  });
});

describe('inversão (PRODUCT.md §5.5 e D-017)', () => {
  it('troca as unidades de origem e destino', () => {
    const state = run({ type: 'change-input', text: '1' }, { type: 'invert' });

    expect(state.fromUnitId).toBe('foot');
    expect(state.toUnitId).toBe('meter');
  });

  it('usa o valor apresentado/arredondado como nova origem, não a precisão plena', () => {
    const before = run({ type: 'change-input', text: '100' });
    const displayed = selectResult(before, 'pt-BR');
    expect(displayed).toEqual({
      status: 'ok',
      value: 328.0839895013123,
      display: '328,08399',
    });

    const after = reducer(before, { type: 'invert' });

    expect(after.input).toBe('328,08399');
    // O valor de precisão plena seria 328,0839895013123 — descartado de
    // propósito (D-017).
    expect(after.input).not.toBe('328,0839895013123');
  });

  it('reinsere um texto que o parser relê como o mesmo valor apresentado', () => {
    const before = run({ type: 'change-input', text: '100' });
    const result = selectResult(before, 'pt-BR');
    if (result.status !== 'ok') {
      throw new Error('o caso de teste exige um resultado válido');
    }

    const after = reducer(before, { type: 'invert' });
    const reparsed = parseNumber(after.input, 'pt-BR');

    expect(reparsed.status).toBe('valid');
    if (reparsed.status === 'valid') {
      expect(reparsed.value).toBe(roundForDisplay(result.value));
    }
  });

  it('usa a forma decimal mesmo quando o resultado é apresentado em notação científica (T-017)', () => {
    // 1 × 10⁻⁷ m em pés é apresentado como `3,2808399 × 10⁻⁷`, forma que o
    // parser recusa na entrada.
    const before = run({ type: 'change-input', text: '0,0000001' });
    const displayed = selectResult(before, 'pt-BR');
    expect(displayed).toEqual({
      status: 'ok',
      value: 3.280839895013123e-7,
      display: '3,2808399 × 10⁻⁷',
    });

    const after = reducer(before, { type: 'invert' });

    expect(after.input).toBe(
      formatPlainNumber(roundForDisplay(convert(0.0000001, 'meter', 'foot')), 'pt-BR'),
    );
    expect(parseNumber(after.input, 'pt-BR').status).toBe('valid');
  });

  it('apenas troca as unidades quando não há resultado apresentado', () => {
    const empty = run({ type: 'invert' });
    expect(empty).toEqual({
      categoryId: 'length',
      fromUnitId: 'foot',
      toUnitId: 'meter',
      input: '',
      inputLocale: 'pt-BR',
    });

    const invalid = run({ type: 'change-input', text: 'abc' }, { type: 'invert' });
    expect(invalid.fromUnitId).toBe('foot');
    expect(invalid.input).toBe('abc');
  });

  it('inverter duas vezes volta ao estado anterior', () => {
    const before = run({ type: 'change-input', text: '100' });
    const after = reducer(reducer(before, { type: 'invert' }), { type: 'invert' });

    expect(after.fromUnitId).toBe(before.fromUnitId);
    expect(after.toUnitId).toBe(before.toUnitId);
  });
});

describe('limpar (PRODUCT.md §5.6)', () => {
  it('apaga a origem e o resultado sem mexer em categoria e unidades', () => {
    const state = run(
      { type: 'change-input', text: '100' },
      { type: 'select-unit', target: 'from', unitId: 'kilometer' },
      { type: 'clear' },
    );

    expect(state.input).toBe('');
    expect(state.fromUnitId).toBe('kilometer');
    expect(state.toUnitId).toBe('foot');
    expect(state.categoryId).toBe('length');
    expect(selectResult(state, 'pt-BR')).toEqual({ status: 'empty' });
  });
});

describe('troca de idioma (PRODUCT.md §7.1, D-024 e SET-007)', () => {
  it('mantém valor e unidades e muda apenas a apresentação', () => {
    const state = run({ type: 'change-input', text: '1234' });

    const ptBr = selectResult(state, 'pt-BR');
    const en = selectResult(state, 'en');

    expect(ptBr.status).toBe('ok');
    expect(en.status).toBe('ok');
    if (ptBr.status === 'ok' && en.status === 'ok') {
      expect(ptBr.value).toBe(en.value);
      expect(ptBr.display).toBe('4.048,5564');
      expect(en.display).toBe('4,048.5564');
    }
  });

  it('reescreve o texto pela gramática nova em vez de reinterpretá-lo', () => {
    // `1234,56` vale 1234,56 em pt-BR; lido ao pé da letra em en, valeria
    // 123456. O texto é retraduzido, e não reinterpretado.
    const state = run({ type: 'change-input', text: '1234,56' });

    expect(selectInput(state, 'pt-BR')).toBe('1234,56');
    expect(selectInput(state, 'en')).toBe('1234.56');

    const ptBr = selectResult(state, 'pt-BR');
    const en = selectResult(state, 'en');

    expect(ptBr.status).toBe('ok');
    expect(en.status).toBe('ok');
    if (ptBr.status === 'ok' && en.status === 'ok') {
      expect(en.value).toBe(ptBr.value);
      expect(en.value).toBe(4050.393700787401);
    }
  });

  it('preserva separador de milhar e zeros à esquerda ao reescrever', () => {
    const state = run({ type: 'change-input', text: '007.654,3' });

    expect(selectInput(state, 'en')).toBe('007,654.3');
  });

  it('preserva o estado incompleto sem descartar o que foi digitado', () => {
    const separator = run({ type: 'change-input', text: '1,' });
    expect(selectInput(separator, 'en')).toBe('1.');
    expect(selectResult(separator, 'en')).toEqual({ status: 'incomplete' });

    const sign = run({ type: 'change-input', text: '-' });
    expect(selectInput(sign, 'en')).toBe('-');
    expect(selectResult(sign, 'en')).toEqual({ status: 'incomplete' });
  });

  it('não altera texto inválido, porque não há interpretação a remapear', () => {
    const state = run({ type: 'change-input', text: 'abc' });

    expect(selectInput(state, 'en')).toBe('abc');
    expect(selectResult(state, 'en')).toEqual({ status: 'invalid' });
  });

  it('mantém vazio como vazio', () => {
    const state = run();

    expect(selectInput(state, 'en')).toBe('');
    expect(selectResult(state, 'en')).toEqual({ status: 'empty' });
  });

  it('preserva categoria e unidades na troca de idioma', () => {
    const state = run(
      { type: 'change-input', text: '12' },
      { type: 'change-category', categoryId: 'mass' },
      { type: 'select-unit', target: 'to', unitId: 'ounce' },
    );

    expect(state.categoryId).toBe('mass');
    expect(state.fromUnitId).toBe('kilogram');
    expect(state.toUnitId).toBe('ounce');
    expect(selectResult(state, 'en').status).toBe('ok');
  });

  it('um texto digitado depois da troca já pertence ao idioma novo', () => {
    const before = run({ type: 'change-input', text: '1234,56' });
    // O reducer do idioma novo recebe a próxima digitação, que vem da tela já
    // reescrita pelo idioma ativo.
    const reducerEn = createConversionReducer('en');
    const after = reducerEn(before, { type: 'change-input', text: '1234.56' });

    expect(after.inputLocale).toBe('en');
    expect(selectInput(after, 'en')).toBe('1234.56');
    expect(selectInput(after, 'pt-BR')).toBe('1234,56');
  });
});
