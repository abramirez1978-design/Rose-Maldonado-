import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'aura_demo_user_id';

export async function saveUserId(id: string): Promise<void> {
  await AsyncStorage.setItem(KEY, id);
}

export async function getUserId(): Promise<string | null> {
  return AsyncStorage.getItem(KEY);
}

export async function clearUserId(): Promise<void> {
  await AsyncStorage.removeItem(KEY);
}
