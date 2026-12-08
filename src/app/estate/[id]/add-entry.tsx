// Screen 7 — Add asset or debt (Member B, Mazen). FR3. Matches part 1 of the activity diagram.
// Lab 02: controlled inputs with useState, validation, useRef + focus() on the invalid field,
// router.back() after saving. Lab 03: AppInput / AppButton / Card primitives.
// Phase 2, task 04 (Lab 07): an optional camera photo (EntryPhotoPicker) and haptic feedback.
import { useRef, useState } from 'react';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View, type TextInputInstance } from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { AppInput } from '@/components/ui/AppInput';
import { Card } from '@/components/ui/Card';
import type { EntryKind } from '@/data/types';
import { EntryPhotoPicker } from '@/features/entries/EntryPhotoPicker';
import { errorFeedback, successFeedback } from '@/features/entries/feedback';
import { useEstates } from '@/features/estates/EstateContext';
import { colors, spacing } from '@/theme/tokens';

export default function AddEntryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { estates, addEntry } = useEstates();
  const estate = estates.find((e) => e.id === id);

  const [kind, setKind] = useState<EntryKind>('asset');
  const [name, setName] = useState('');
  const [value, setValue] = useState('');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');
  const [photoUri, setPhotoUri] = useState<string | undefined>(undefined);

  const [nameError, setNameError] = useState('');
  const [valueError, setValueError] = useState('');
  const [locationError, setLocationError] = useState('');

  const nameRef = useRef<TextInputInstance>(null);
  const valueRef = useRef<TextInputInstance>(null);
  const categoryRef = useRef<TextInputInstance>(null);
  const locationRef = useRef<TextInputInstance>(null);

  if (!estate) {
    return (
      <View style={styles.center}>
        <Stack.Screen options={{ title: 'Not found' }} />
        <Card style={styles.notFound}>
          <Text style={styles.notFoundIcon}>🔍</Text>
          <Text style={styles.notFoundTitle}>Estate not found</Text>
          <Text style={styles.muted}>It may have been removed, or the link is wrong.</Text>
          <AppButton label="Back to estates" onPress={() => router.replace('/')} />
        </Card>
      </View>
    );
  }

  function save() {
    setNameError('');
    setValueError('');
    setLocationError('');

    if (!name.trim()) {
      setNameError(kind === 'asset' ? 'Enter the name of the asset.' : 'Enter the name of the debt.');
      nameRef.current?.focus();
      errorFeedback();
      return;
    }
    const amount = Number(value.trim());
    if (!value.trim() || Number.isNaN(amount) || amount <= 0) {
      setValueError('Enter a number above 0, for example 250000.');
      valueRef.current?.focus();
      errorFeedback();
      return;
    }
    if (!location.trim()) {
      setLocationError('Enter where it is, for example a city, bank or safe.');
      locationRef.current?.focus();
      errorFeedback();
      return;
    }

    addEntry(id, kind, name.trim(), amount, category.trim() || 'Other', location.trim(), photoUri);
    successFeedback();
    setName('');
    setValue('');
    setCategory('');
    setLocation('');
    setPhotoUri(undefined);
    router.back();
  }

  const isAsset = kind === 'asset';

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.intro}>
          <Text style={styles.title}>Add an asset or debt</Text>
          <Text style={styles.subtitle}>For the estate of {estate.deceasedName}.</Text>
        </View>

        {/* Asset or debt choice */}
        <View style={styles.choice}>
          <View style={styles.flex1}>
            <AppButton
              label="Asset"
              variant={isAsset ? 'primary' : 'secondary'}
              onPress={() => setKind('asset')}
            />
          </View>
          <View style={styles.flex1}>
            <AppButton
              label="Debt"
              variant={isAsset ? 'secondary' : 'primary'}
              onPress={() => setKind('debt')}
            />
          </View>
        </View>

        <Card style={styles.form}>
          <AppInput
            ref={nameRef}
            label="Name"
            placeholder={isAsset ? 'e.g. Apartment in Nasr City' : 'e.g. Bank loan'}
            value={name}
            onChangeText={setName}
            error={nameError}
            returnKeyType="next"
            onSubmitEditing={() => valueRef.current?.focus()}
          />
          <AppInput
            ref={valueRef}
            label="Value in EGP"
            placeholder="e.g. 250000"
            value={value}
            onChangeText={setValue}
            error={valueError}
            keyboardType="numeric"
            returnKeyType="next"
            onSubmitEditing={() => categoryRef.current?.focus()}
          />
          <AppInput
            ref={categoryRef}
            label="Category"
            placeholder={isAsset ? 'e.g. Property, Gold, Cash' : 'e.g. Loan, Bill'}
            value={category}
            onChangeText={setCategory}
            hint="Optional."
            returnKeyType="next"
            onSubmitEditing={() => locationRef.current?.focus()}
          />
          <AppInput
            ref={locationRef}
            label="Location"
            placeholder={isAsset ? 'e.g. Nasr City, Cairo' : 'e.g. Banque Misr'}
            value={location}
            onChangeText={setLocation}
            error={locationError}
            returnKeyType="done"
            onSubmitEditing={save}
          />
        </Card>

        {/* Optional photo (an «extend» in the use case diagram) */}
        <EntryPhotoPicker photoUri={photoUri} onChange={setPhotoUri} />

        <View style={styles.actions}>
          <AppButton label={isAsset ? 'Save asset' : 'Save debt'} onPress={save} />
          <AppButton label="Cancel" variant="ghost" onPress={() => router.back()} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  flex1: { flex: 1 },
  content: { padding: spacing.xl, gap: spacing.xl, width: '100%', maxWidth: 640, alignSelf: 'center' },
  center: { flex: 1, justifyContent: 'center', padding: spacing.xl },
  notFound: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xxl },
  notFoundIcon: { fontSize: 36 },
  notFoundTitle: { fontSize: 20, fontWeight: '800', color: colors.text },
  muted: { fontSize: 14, color: colors.muted },
  intro: { gap: 6 },
  title: { fontSize: 28, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 15, color: colors.muted, lineHeight: 21 },
  choice: { flexDirection: 'row', gap: spacing.md },
  form: { gap: spacing.lg },
  actions: { gap: spacing.md },
});
