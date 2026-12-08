// Phase 2, task 04 (device feature: the camera). Lab 07: useCameraPermissions, CameraView,
// onMountError, Linking.openSettings. The photo is optional («extend» in the use case diagram):
// the parent form only receives a uri, or undefined when there is no photo.
import { useRef, useState } from 'react';
import { ActivityIndicator, Image, Linking, StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { AppButton } from '@/components/ui/AppButton';
import { colors, radius, spacing } from '@/theme/tokens';

type Props = {
  photoUri?: string;
  onChange: (uri: string | undefined) => void;
};

export function EntryPhotoPicker({ photoUri, onChange }: Props) {
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraOpen, setCameraOpen] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [noCamera, setNoCamera] = useState(false);
  const cameraRef = useRef<CameraView>(null);

  async function openCamera() {
    setError(null);
    // Ask the phone the first time. If the user said no for good, the screen below shows Open settings.
    if (!permission?.granted && permission?.canAskAgain !== false) {
      await requestPermission();
    }
    setCameraOpen(true);
  }

  async function capture() {
    if (!cameraRef.current || capturing) return;
    setError(null);
    setCapturing(true);
    try {
      const picture = await cameraRef.current.takePictureAsync({ quality: 0.5 });
      if (!picture?.uri) throw new Error('No photo returned');
      onChange(picture.uri);
      setCameraOpen(false);
    } catch {
      setError("We couldn't take the photo. Please try again.");
    } finally {
      setCapturing(false);
    }
  }

  // 1. No camera on this device (e.g. a laptop on the web): the form still saves without a photo.
  if (noCamera) {
    return (
      <View style={styles.box}>
        <Text style={styles.icon}>📷</Text>
        <Text style={styles.message}>
          This device has no camera we can use. You can still save without a photo.
        </Text>
      </View>
    );
  }

  // 2. The camera is open.
  if (cameraOpen) {
    // Still asking the phone for the permission.
    if (!permission) {
      return (
        <View style={styles.box} accessibilityLiveRegion="polite">
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.message}>Checking camera permission…</Text>
        </View>
      );
    }

    // The user said no.
    if (!permission.granted) {
      return (
        <View style={styles.box}>
          <Text style={styles.icon}>🔒</Text>
          <Text style={styles.message}>
            EstateShare needs the camera to photograph assets. The photo is optional, so you can
            also save without one.
          </Text>
          <View style={styles.row}>
            {permission.canAskAgain ? (
              <View style={styles.flex1}>
                <AppButton label="Try again" onPress={requestPermission} />
              </View>
            ) : (
              <View style={styles.flex1}>
                <AppButton label="Open settings" onPress={() => Linking.openSettings()} />
              </View>
            )}
            <View style={styles.flex1}>
              <AppButton label="Cancel" variant="ghost" onPress={() => setCameraOpen(false)} />
            </View>
          </View>
        </View>
      );
    }

    // Allowed: the live camera with Capture and Cancel.
    return (
      <View style={styles.cameraWrap}>
        <CameraView
          ref={cameraRef}
          style={styles.camera}
          facing="back"
          onMountError={() => {
            setCameraOpen(false);
            setNoCamera(true);
          }}
        />
        {error && (
          <Text style={styles.error} accessibilityRole="alert">
            {error}
          </Text>
        )}
        <View style={styles.row}>
          <View style={styles.flex1}>
            <AppButton
              label={capturing ? 'Taking…' : 'Capture'}
              icon="📸"
              onPress={capture}
              disabled={capturing}
            />
          </View>
          <View style={styles.flex1}>
            <AppButton label="Cancel" variant="ghost" onPress={() => setCameraOpen(false)} />
          </View>
        </View>
      </View>
    );
  }

  // 3. A photo was taken: show the preview with Retake and Remove photo.
  if (photoUri) {
    return (
      <View style={styles.previewWrap}>
        <Image source={{ uri: photoUri }} style={styles.preview} accessibilityLabel="Photo of this entry" />
        <View style={styles.row}>
          <View style={styles.flex1}>
            <AppButton label="Retake" variant="secondary" onPress={openCamera} />
          </View>
          <View style={styles.flex1}>
            <AppButton label="Remove photo" variant="ghost" onPress={() => onChange(undefined)} />
          </View>
        </View>
      </View>
    );
  }

  // 4. No photo yet.
  return (
    <View style={styles.box}>
      <Text style={styles.icon}>📷</Text>
      <Text style={styles.message}>Add a photo of it (optional).</Text>
      <AppButton label="Take photo" variant="secondary" onPress={openCamera} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex1: { flex: 1 },
  box: {
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.xl,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
  },
  icon: { fontSize: 28 },
  message: { fontSize: 14, color: colors.muted, textAlign: 'center', lineHeight: 20 },
  row: { flexDirection: 'row', gap: spacing.md, alignSelf: 'stretch' },
  cameraWrap: { gap: spacing.md },
  camera: { height: 360, borderRadius: radius.md, overflow: 'hidden' },
  error: { fontSize: 13, fontWeight: '600', color: colors.danger, textAlign: 'center' },
  previewWrap: { gap: spacing.md },
  preview: { height: 240, borderRadius: radius.md, backgroundColor: colors.surfaceMuted },
});
