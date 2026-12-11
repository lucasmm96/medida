import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  PREFERENCE_KEYS,
  loadPreferences,
  savePreferences,
} from '../../src/features/preferences/storage';
import { DEFAULT_PREFERENCES } from '../../src/features/preferences/types';

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.restoreAllMocks();
});

describe('leitura das preferências', () => {
  it('devolve os padrões automáticos quando nada foi gravado (§7.1, §7.2)', async () => {
    expect(await loadPreferences()).toEqual(DEFAULT_PREFERENCES);
  });

  it('lê o que foi gravado', async () => {
    await AsyncStorage.multiSet([
      [PREFERENCE_KEYS.theme, 'dark'],
      [PREFERENCE_KEYS.language, 'en'],
    ]);

    expect(await loadPreferences()).toEqual({ theme: 'dark', language: 'en' });
  });

  it('ignora valor desconhecido, campo a campo, sem invalidar o conjunto', async () => {
    await AsyncStorage.multiSet([
      [PREFERENCE_KEYS.theme, 'sepia'],
      [PREFERENCE_KEYS.language, 'en'],
    ]);

    expect(await loadPreferences()).toEqual({ theme: 'system', language: 'en' });
  });

  it('não lança quando o armazenamento falha (§7.3)', async () => {
    jest.spyOn(AsyncStorage, 'multiGet').mockRejectedValueOnce(new Error('falha de leitura'));

    await expect(loadPreferences()).resolves.toEqual(DEFAULT_PREFERENCES);
  });
});

describe('gravação das preferências', () => {
  it('grava somente tema e idioma (§7.3 e D-021)', async () => {
    await savePreferences({ theme: 'light', language: 'pt-BR' });

    expect(await AsyncStorage.getAllKeys()).toEqual(
      expect.arrayContaining([PREFERENCE_KEYS.theme, PREFERENCE_KEYS.language]),
    );
    expect(await AsyncStorage.getAllKeys()).toHaveLength(2);
  });

  it('devolve verdadeiro quando conclui', async () => {
    await expect(savePreferences({ theme: 'dark', language: 'en' })).resolves.toBe(true);
  });

  it('devolve falso, sem lançar, quando o armazenamento falha (§7.3)', async () => {
    jest.spyOn(AsyncStorage, 'multiSet').mockRejectedValueOnce(new Error('falha de gravação'));

    await expect(savePreferences({ theme: 'dark', language: 'en' })).resolves.toBe(false);
  });
});
