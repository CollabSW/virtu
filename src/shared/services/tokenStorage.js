import * as SecureStore from 'expo-secure-store';
import { biologyFixtureEnabled } from '../../config/fixtureMode';

const KEY = 'auth_token';
let fixtureToken = null;

export async function getToken() {
  if (biologyFixtureEnabled) return fixtureToken;
  try {
    return await SecureStore.getItemAsync(KEY);
  } catch {
    throw new Error('No pudimos leer tu sesión guardada.');
  }
}

export async function saveToken(token) {
  if (biologyFixtureEnabled) {
    fixtureToken = token;
    return;
  }
  try {
    await SecureStore.setItemAsync(KEY, token);
  } catch {
    throw new Error('No pudimos guardar tu sesión.');
  }
}

export async function clearToken() {
  if (biologyFixtureEnabled) {
    fixtureToken = null;
    return;
  }
  try {
    await SecureStore.deleteItemAsync(KEY);
  } catch {
    throw new Error('No pudimos borrar tu sesión guardada.');
  }
}
