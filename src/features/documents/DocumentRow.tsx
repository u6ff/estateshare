// Phase 2 (FR4 + task 03): one document in the vault, with its photo in Supabase Storage.
// Lab 02: local state for this row (busy, error, link); the shared data changes through
// useEstates(). Every failure is caught and shown as a friendly message under the row.
import { useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Badge } from '@/components/ui/Badge';
import type { EstateDocument } from '@/data/types';
import { useEstates } from '@/features/estates/EstateContext';
import { DOCUMENT_STATUS } from '@/features/estates/statusLabels';
import { colors, radius, spacing } from '@/theme/tokens';
import { PhotoError, getDocumentPhotoUrl, pickDocumentPhoto, uploadDocumentPhoto } from './documentPhotos';

type Props = { doc: EstateDocument; first: boolean };
type Busy = 'uploading' | 'loading' | null;

function friendly(err: unknown): string {
  return err instanceof PhotoError ? err.message : 'Something went wrong. Please try again.';
}

export function DocumentRow({ doc, first }: Props) {
  const { attachDocumentPhoto } = useEstates();
  const [busy, setBusy] = useState<Busy>(null);
  const [error, setError] = useState<string | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const status = DOCUMENT_STATUS[doc.status];

  async function addPhoto() {
    setError(null);
    try {
      const photo = await pickDocumentPhoto();
      if (!photo) return; // the user closed the picker
      setBusy('uploading');
      const path = await uploadDocumentPhoto(doc.estateId, doc.id, photo);
      attachDocumentPhoto(doc.id, path);
      setPhotoUrl(null); // the old link pointed to the previous photo
    } catch (err) {
      setError(friendly(err));
    } finally {
      setBusy(null);
    }
  }

  async function togglePhoto() {
    setError(null);
    if (photoUrl) {
      setPhotoUrl(null);
      return;
    }
    if (!doc.photoPath) return;
    setBusy('loading');
    try {
      setPhotoUrl(await getDocumentPhotoUrl(doc.photoPath));
    } catch (err) {
      setError(friendly(err));
    } finally {
      setBusy(null);
    }
  }

  return (
    <View style={[styles.row, !first && styles.divider]}>
      <View style={styles.top}>
        <View style={styles.icon}>
          <Text>{doc.photoPath ? '🖼️' : '📄'}</Text>
        </View>
        <Text style={styles.title}>{doc.title}</Text>
        <Badge label={status.label} tone={status.tone} />
      </View>

      <View style={styles.actions}>
        {busy ? (
          <View style={styles.busy} accessibilityLiveRegion="polite">
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={styles.busyText}>{busy === 'uploading' ? 'Uploading photo…' : 'Loading photo…'}</Text>
          </View>
        ) : (
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${doc.photoPath ? 'Replace' : 'Add'} photo of ${doc.title}`}
              onPress={addPhoto}
              style={({ pressed }) => [styles.link, pressed && styles.pressed]}
            >
              <Text style={styles.linkText}>{doc.photoPath ? 'Replace photo' : '＋ Add photo'}</Text>
            </Pressable>
            {doc.photoPath && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${photoUrl ? 'Hide' : 'View'} photo of ${doc.title}`}
                onPress={togglePhoto}
                style={({ pressed }) => [styles.link, pressed && styles.pressed]}
              >
                <Text style={styles.linkText}>{photoUrl ? 'Hide photo' : 'View photo'}</Text>
              </Pressable>
            )}
          </>
        )}
      </View>

      {error && (
        <Text style={styles.error} accessibilityRole="alert">
          {error}
        </Text>
      )}

      {photoUrl && (
        <Image
          source={{ uri: photoUrl }}
          style={styles.photo}
          resizeMode="contain"
          accessibilityLabel={`Photo of ${doc.title}`}
          onError={() => setError("We couldn't show this photo. Please try again.")}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { paddingVertical: spacing.md, gap: spacing.sm },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  icon: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { flex: 1, fontSize: 15, fontWeight: '600', color: colors.text },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, paddingLeft: 48 },
  link: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  pressed: { opacity: 0.7 },
  linkText: { fontSize: 13, fontWeight: '700', color: colors.primary },
  busy: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: 6 },
  busyText: { fontSize: 13, color: colors.muted },
  error: { paddingLeft: 48, fontSize: 13, fontWeight: '600', color: colors.danger, lineHeight: 18 },
  photo: {
    marginLeft: 48,
    height: 220,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
  },
});
