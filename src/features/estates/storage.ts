// Lab 06: persistent storage with AsyncStorage.
// AsyncStorage keeps text, not objects, so all estate data is saved as one JSON string
// under one key. Screens never call AsyncStorage: only EstateProvider uses these functions.
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Entry, Estate, EstateDocument, Heir, Task } from '@/data/types';

export type EstateData = {
  estates: Estate[];
  heirs: Heir[];
  entries: Entry[];
  documents: EstateDocument[];
  tasks: Task[];
};

export const STORAGE_KEY = 'estateshare.data.v1';

const LISTS: (keyof EstateData)[] = ['estates', 'heirs', 'entries', 'documents', 'tasks'];

// Checks that text read back from the phone really has our shape before the app uses it.
export function isEstateData(value: unknown): value is EstateData {
  if (typeof value !== 'object' || value === null) return false;
  const record = value as Record<string, unknown>;
  return LISTS.every((key) => Array.isArray(record[key]));
}

// Returns the saved data, or null when nothing has been saved yet (first launch).
// Throws when the saved text is broken, so the caller can show a friendly message.
export async function loadEstateData(): Promise<EstateData | null> {
  const text = await AsyncStorage.getItem(STORAGE_KEY);
  if (text === null) return null;
  const parsed: unknown = JSON.parse(text);
  if (!isEstateData(parsed)) throw new Error('Saved estate data has the wrong shape');
  return parsed;
}

export async function saveEstateData(data: EstateData): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
