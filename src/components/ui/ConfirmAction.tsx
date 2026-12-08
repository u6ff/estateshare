// Lab 03 UI primitive: a delete button that asks first, inside the screen.
// React Native's Alert.alert does nothing on the web, so the question is shown in place:
// the first press opens a small red box with the message, and only "Delete" in that box acts.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '@/theme/tokens';
import { AppButton } from './AppButton';

type Props = {
  label: string; // the first button, e.g. "Delete estate" or "Remove"
  message: string; // the question, e.g. "Delete the estate of Ahmad Rahman? This can't be undone."
  confirmLabel?: string;
  onConfirm: () => void;
  compact?: boolean; // a small text link instead of a full-width button (for list rows)
  accessibilityLabel?: string; // what a screen reader says, e.g. "Remove Omar Ahmad"
};

export function ConfirmAction({
  label,
  message,
  confirmLabel = 'Delete',
  onConfirm,
  compact,
  accessibilityLabel,
}: Props) {
  const [asking, setAsking] = useState(false);

  if (!asking) {
    return compact ? (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label}
        onPress={() => setAsking(true)}
        hitSlop={8}
        style={({ pressed }) => [styles.link, pressed && styles.pressed]}
      >
        <Text style={styles.linkText}>{label}</Text>
      </Pressable>
    ) : (
      <AppButton label={label} variant="ghost" onPress={() => setAsking(true)} />
    );
  }

  return (
    <View style={styles.box} accessibilityRole="alert">
      <Text style={styles.message}>{message}</Text>
      <View style={styles.row}>
        <View style={styles.flex1}>
          <AppButton
            label={confirmLabel}
            variant="danger"
            onPress={() => {
              setAsking(false);
              onConfirm();
            }}
          />
        </View>
        <View style={styles.flex1}>
          <AppButton label="Cancel" variant="ghost" onPress={() => setAsking(false)} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  link: { paddingHorizontal: spacing.sm, paddingVertical: 4 },
  pressed: { opacity: 0.6 },
  linkText: { fontSize: 13, fontWeight: '700', color: colors.danger },
  box: {
    alignSelf: 'stretch',
    width: '100%',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#FECACA',
    backgroundColor: colors.dangerSoft,
  },
  message: { fontSize: 14, fontWeight: '600', color: colors.danger, lineHeight: 20 },
  row: { flexDirection: 'row', gap: spacing.md },
  flex1: { flex: 1 },
});
