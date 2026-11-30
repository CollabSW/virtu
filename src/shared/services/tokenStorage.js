import * as SecureStore from 'expo-secure-store';

const KEY = 'auth_token';

export async function getToken() {
  try {
    return await SecureStore.getItemAsync(KEY);
  } catch {
    throw new Error('No pudimos leer tu sesión guardada.');
  }
}

export async function saveToken(token) {
  try {
    await SecureStore.setItemAsync(KEY, token);
  } catch {
    throw new Error('No pudimos guardar tu sesión.');
  }
}

export async function clearToken() {
  try {
    await SecureStore.deleteItemAsync(KEY);
  } catch {
    throw new Error('No pudimos borrar tu sesión guardada.');
  }
}
