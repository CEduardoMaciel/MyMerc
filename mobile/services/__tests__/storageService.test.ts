import { beforeEach, describe, expect, jest, test } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { storageService, STORAGE_VERSION_KEY } from '../storageService';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

jest.mock('expo-secure-store', () => {
  const store = new Map<string, string>();
  return {
    __store: store,
    getItemAsync: jest.fn(async (k: string) => (store.has(k) ? store.get(k)! : null)),
    setItemAsync: jest.fn(async (k: string, v: string) => { store.set(k, v); }),
    deleteItemAsync: jest.fn(async (k: string) => { store.delete(k); }),
  };
});

const secure = (SecureStore as unknown as { __store: Map<string, string> }).__store;

const itemAntigo = { id: '1', name: 'Leite', quantidade: '2.00', grupo: 'Alimentício' };

beforeEach(async () => {
  secure.clear();
  await AsyncStorage.clear();
});

describe('storageService.migrateFromSecureStore', () => {
  test('copia os dados de todos os perfis para o AsyncStorage e apaga a cópia antiga', async () => {
    secure.set('myMercProfilesList', JSON.stringify(['maria']));
    secure.set('userCredentials', JSON.stringify({ u: 'maria' }));
    secure.set('isLoggedIn', 'true');
    secure.set('activeListmaria', JSON.stringify([itemAntigo]));
    secure.set('savedPurchasesmaria', JSON.stringify([{ name: 'Mês', items: [itemAntigo] }]));
    secure.set('quickListsmaria', JSON.stringify([{ id: 'q', date: '', timestamp: 0, items: [itemAntigo] }]));
    secure.set('activeListadmin', JSON.stringify([itemAntigo]));
    secure.set('settings_global', JSON.stringify({ theme: 'dark', expirationDays: 7 }));

    await storageService.migrateFromSecureStore();

    for (const key of ['activeListmaria', 'savedPurchasesmaria', 'quickListsmaria', 'activeListadmin', 'settings_global']) {
      expect(secure.has(key)).toBe(false);
      expect(await AsyncStorage.getItem(key)).not.toBeNull();
    }
    // Dados da sessão continuam no SecureStore.
    expect(secure.get('isLoggedIn')).toBe('true');
    expect(secure.has('userCredentials')).toBe(true);
    expect(await AsyncStorage.getItem(STORAGE_VERSION_KEY)).toBe('2');

    expect(await storageService.getActiveList('maria')).toEqual([{ ...itemAntigo, quantidade: 2, unidade: 'un' }]);
    expect((await storageService.getSavedPurchases('maria'))[0].items[0].quantidade).toBe(2);
    expect((await storageService.getQuickLists('maria'))[0].items[0].unidade).toBe('un');
    expect(await storageService.getSettings()).toEqual({ theme: 'dark', expirationDays: 7 });
  });

  test('não sobrescreve um valor que já foi gravado no AsyncStorage', async () => {
    secure.set('activeListadmin', JSON.stringify([itemAntigo]));
    await AsyncStorage.setItem('activeListadmin', '[]');

    await storageService.migrateFromSecureStore();

    expect(await AsyncStorage.getItem('activeListadmin')).toBe('[]');
    expect(secure.has('activeListadmin')).toBe(false);
  });

  test('não roda de novo depois de concluída', async () => {
    await storageService.migrateFromSecureStore();
    secure.set('activeListadmin', JSON.stringify([itemAntigo]));

    await storageService.migrateFromSecureStore();

    expect(secure.has('activeListadmin')).toBe(true);
  });

  test('se a cópia falhar, mantém o dado antigo e o app ainda consegue lê-lo', async () => {
    secure.set('activeListadmin', JSON.stringify([itemAntigo]));
    jest.spyOn(AsyncStorage, 'setItem').mockRejectedValueOnce(new Error('disco cheio'));

    await expect(storageService.migrateFromSecureStore()).rejects.toThrow('disco cheio');

    expect(secure.has('activeListadmin')).toBe(true);
    expect(await AsyncStorage.getItem(STORAGE_VERSION_KEY)).toBeNull();
    expect(await storageService.getActiveList('admin')).toEqual([{ ...itemAntigo, quantidade: 2, unidade: 'un' }]);
  });
});

describe('storageService.migrateProfiles', () => {
  const sessao = () => {
    secure.set('myMercProfilesList', JSON.stringify(['admin', 'maria', 'joao']));
    secure.set('userCredentials', JSON.stringify({ u: 'maria' }));
    secure.set('isLoggedIn', 'true');
  };

  test('os dados do último perfil usado viram os dados do app e a sessão de perfis é apagada', async () => {
    sessao();
    await AsyncStorage.setItem('activeListmaria', JSON.stringify([itemAntigo]));
    await AsyncStorage.setItem('itemHistorymaria', '{"leite":{}}');
    await AsyncStorage.setItem('purchaseHistorymaria', '[]');
    await AsyncStorage.setItem('activeListjoao', '[]');

    await storageService.migrateProfiles();

    expect(await storageService.getActiveList('local')).toEqual([{ ...itemAntigo, quantidade: 2, unidade: 'un' }]);
    expect(await AsyncStorage.getItem('itemHistorylocal')).toBe('{"leite":{}}');
    expect(await AsyncStorage.getItem('purchaseHistorylocal')).toBe('[]');
    expect(await AsyncStorage.getItem('savedPurchaseslocal')).toBeNull();
    for (const key of ['myMercProfilesList', 'userCredentials', 'isLoggedIn']) expect(secure.has(key)).toBe(false);
    // Os dados dos perfis continuam onde estavam.
    expect(await AsyncStorage.getItem('activeListmaria')).not.toBeNull();
    expect(await AsyncStorage.getItem('activeListjoao')).toBe('[]');
  });

  test('sem perfil atual, usa os dados do Admin', async () => {
    secure.set('myMercProfilesList', JSON.stringify(['admin']));
    await AsyncStorage.setItem('quickListsadmin', '[]');

    await storageService.migrateProfiles();

    expect(await AsyncStorage.getItem('quickListslocal')).toBe('[]');
  });

  test('não sobrescreve dados que o app já tem', async () => {
    sessao();
    await AsyncStorage.setItem('activeListmaria', JSON.stringify([itemAntigo]));
    await AsyncStorage.setItem('activeListlocal', '[]');

    await storageService.migrateProfiles();

    expect(await AsyncStorage.getItem('activeListlocal')).toBe('[]');
  });

  test('sem sessão de perfis, não faz nada', async () => {
    await AsyncStorage.setItem('activeListadmin', '[]');

    await storageService.migrateProfiles();

    expect(await AsyncStorage.getItem('activeListlocal')).toBeNull();
  });
});
