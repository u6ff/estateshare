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
import type {
  DocumentStatus,
  Entry,
  EntryKind,
  Estate,
  EstateDocument,
  Heir,
  Task,
  TaskStatus,
} from '@/data/types';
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
  deleteEstate: (estateId: string) => void;
  removeHeir: (heirId: string) => void;
  addDocument: (estateId: string, title: string) => void;
  setDocumentStatus: (documentId: string, status: DocumentStatus) => void;
  deleteDocument: (documentId: string) => void;
  addEntry: (
    estateId: string,
    kind: EntryKind,
    name: string,
    value: number,
    category: string,
    location: string,
    photoUri?: string,
  ) => void;
  addTask: (estateId: string, title: string, deadline: string) => void;
  setTaskStatus: (taskId: string, status: TaskStatus) => void;
  attachDocumentPhoto: (documentId: string, photoPath: string) => void;
  storageError: string | null;
  dismissStorageError: () => void;
};

const EstateContext = createContext<EstateValue | null>(null);

// Time + a few random letters, so two things added in the same millisecond never share an id.
function newId(prefix: string): string {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export function EstateProvider({ children }: { children: ReactNode }) {
  // Sample data is only used on the very first launch, before anything has been saved.
  const [estates, setEstates] = useState<Estate[]>(SAMPLE_ESTATES);
  const [heirs, setHeirs] = useState<Heir[]>(SAMPLE_HEIRS);
  // Member B: addEntry, addTask and setTaskStatus (below) change entries and tasks.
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

  // Deleting an estate also removes everything that belongs to it (estateId is the link in the ERD),
  // so no heir, entry, document or task is left pointing at an estate that no longer exists.
  function deleteEstate(estateId: string) {
    setEstates((current) => current.filter((estate) => estate.id !== estateId));
    setHeirs((current) => current.filter((heir) => heir.estateId !== estateId));
    setEntries((current) => current.filter((entry) => entry.estateId !== estateId));
    setDocuments((current) => current.filter((doc) => doc.estateId !== estateId));
    setTasks((current) => current.filter((task) => task.estateId !== estateId));
  }

  function removeHeir(heirId: string) {
    setHeirs((current) => current.filter((heir) => heir.id !== heirId));
  }

  // FR4: a new document starts as missing until its photo is uploaded or its status is changed.
  function addDocument(estateId: string, title: string) {
    setDocuments((current) => [...current, { id: newId('doc'), estateId, title, status: 'missing' }]);
  }

  // FR4: the family marks a document missing, submitted or verified.
  function setDocumentStatus(documentId: string, status: DocumentStatus) {
    setDocuments((current) => current.map((doc) => (doc.id === documentId ? { ...doc, status } : doc)));
  }

  function deleteDocument(documentId: string) {
    setDocuments((current) => current.filter((doc) => doc.id !== documentId));
  }

  // FR3: record one asset or debt. value is in EGP.
  // Phase 2 (task 04): photoUri is optional, so an entry can be saved with or without a photo.
  function addEntry(
    estateId: string,
    kind: EntryKind,
    name: string,
    value: number,
    category: string,
    location: string,
    photoUri?: string,
  ) {
    setEntries((current) => [
      ...current,
      {
        id: newId(kind === 'asset' ? 'a' : 'd'),
        estateId,
        kind,
        name,
        value,
        category,
        location,
        ...(photoUri ? { photoUri } : {}),
      },
    ]);
  }

  // FR6: a new task always starts as 'pending'. deadline is YYYY-MM-DD.
  function addTask(estateId: string, title: string, deadline: string) {
    setTasks((current) => [...current, { id: newId('t'), estateId, title, deadline, status: 'pending' }]);
  }

  // FR6: map() returns a new array with a copy of the matching task, so React sees the change.
  function setTaskStatus(taskId: string, status: TaskStatus) {
    setTasks((current) => current.map((task) => (task.id === taskId ? { ...task, status } : task)));
  }

  // Phase 2 (FR4): remember where a document's photo is stored in the cloud.
  // A missing document becomes "submitted" once its photo is uploaded; verified stays verified.
  function attachDocumentPhoto(documentId: string, photoPath: string) {
    setDocuments((current) =>
      current.map((doc) =>
        doc.id === documentId
          ? { ...doc, photoPath, status: doc.status === 'missing' ? 'submitted' : doc.status }
          : doc,
      ),
    );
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
        deleteEstate,
        removeHeir,
        addDocument,
        setDocumentStatus,
        deleteDocument,
        addEntry,
        addTask,
        setTaskStatus,
        attachDocumentPhoto,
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
