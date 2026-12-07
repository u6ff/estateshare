// Lab 02: shared state with React Context + a custom hook.
// The provider owns the data; every screen reads it through useEstates().
// Lab 06: the provider loads the data from the phone when the app opens and saves it
// after every change, so nothing is lost when the app closes. Screens did not change.
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import {
  SAMPLE_DOCUMENTS,
  SAMPLE_ENTRIES,
  SAMPLE_ESTATES,
  SAMPLE_HEIRS,
  SAMPLE_TASKS,
} from '@/data/sampleData';
import type { Entry, Estate, EstateDocument, Heir, Task } from '@/data/types';
import { colors } from '@/theme/tokens';
import { loadEstateData, saveEstateData } from './storage';

type EstateValue = {
  estates: Estate[];
  heirs: Heir[];
  entries: Entry[];
  documents: EstateDocument[];
  tasks: Task[];
  addEstate: (deceasedName: string, deathDate: string) => string;
  addHeir: (estateId: string, name: string, relationship: string) => void;
  storageError: string | null;
  dismissStorageError: () => void;
};

const EstateContext = createContext<EstateValue | null>(null);

function newId(prefix: string): string {
  return `${prefix}${Date.now().toString(36)}`;
}

export function EstateProvider({ children }: { children: ReactNode }) {
  // Sample data is only used on the very first launch, before anything has been saved.
  const [estates, setEstates] = useState<Estate[]>(SAMPLE_ESTATES);
  const [heirs, setHeirs] = useState<Heir[]>(SAMPLE_HEIRS);
  // Member B adds the functions that change entries, documents and tasks.
  const [entries, setEntries] = useState<Entry[]>(SAMPLE_ENTRIES);
  const [documents, setDocuments] = useState<EstateDocument[]>(SAMPLE_DOCUMENTS);
  const [tasks, setTasks] = useState<Task[]>(SAMPLE_TASKS);
  const [loaded, setLoaded] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);

  // Load once, when the app opens.
  useEffect(() => {
    let cancelled = false;
    loadEstateData()
      .then((saved) => {
        if (cancelled || !saved) return;
        setEstates(saved.estates);
        setHeirs(saved.heirs);
        setEntries(saved.entries);
        setDocuments(saved.documents);
        setTasks(saved.tasks);
      })
      .catch(() => {
        if (!cancelled) {
          setStorageError("We couldn't read your saved estates, so the sample data is shown instead.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Save after every change. Waits for the first load, so saved data is never
  // overwritten by the sample data while it is still being read.
  useEffect(() => {
    if (!loaded) return;
    saveEstateData({ estates, heirs, entries, documents, tasks }).catch(() => {
      setStorageError("Your latest change couldn't be saved on this phone. Please try again.");
    });
  }, [loaded, estates, heirs, entries, documents, tasks]);

  function addEstate(deceasedName: string, deathDate: string): string {
    const id = newId('e');
    // New array instead of push(), so React sees the change.
    setEstates((current) => [{ id, deceasedName, deathDate }, ...current]);
    return id;
  }

  function addHeir(estateId: string, name: string, relationship: string) {
    setHeirs((current) => [...current, { id: newId('h'), estateId, name, relationship }]);
  }

  if (!loaded) {
    return (
      <View style={styles.loading} accessibilityLabel="Loading your estates">
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <EstateContext.Provider
      value={{
        estates,
        heirs,
        entries,
        documents,
        tasks,
        addEstate,
        addHeir,
        storageError,
        dismissStorageError: () => setStorageError(null),
      }}
    >
      {children}
    </EstateContext.Provider>
  );
}

export function useEstates(): EstateValue {
  const value = useContext(EstateContext);
  if (!value) throw new Error('useEstates() must be used inside <EstateProvider>');
  return value;
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
});
