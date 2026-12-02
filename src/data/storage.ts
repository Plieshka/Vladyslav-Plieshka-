import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Key-value storage abstraction. Today backed by AsyncStorage (works in Expo Go);
 * can be swapped for MMKV in a development build without touching callers.
 */
export interface KeyValueStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

export const asyncStorage: KeyValueStorage = {
  getItem: (key) => AsyncStorage.getItem(key),
  setItem: (key, value) => AsyncStorage.setItem(key, value),
  removeItem: (key) => AsyncStorage.removeItem(key),
};

export const appStorage: KeyValueStorage = asyncStorage;
