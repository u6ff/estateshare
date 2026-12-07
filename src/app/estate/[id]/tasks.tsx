// Screen 8 — Task tracker (Member B, Mazen). FR6.
// Lab 02: typed route param, Context via useEstates(), useMemo for the filtered list and progress,
// controlled form with useState + useRef focus(). Lab 03: Card, Badge, SectionTitle, AppInput, AppButton.
import { useMemo, useRef, useState } from 'react';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View, type TextInputInstance } from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { AppInput } from '@/components/ui/AppInput';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { SectionTitle } from '@/components/ui/SectionTitle';
import type { TaskStatus } from '@/data/types';
import { useEstates } from '@/features/estates/EstateContext';
import { TASK_STATUS } from '@/features/estates/statusLabels';
import { colors, radius, spacing } from '@/theme/tokens';
import { formatDate } from '@/utils/format';

const DATE_PATTERN = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

// Pending -> In progress -> Done. Done has no next status.
const NEXT_STATUS: Record<TaskStatus, TaskStatus | null> = {
  pending: 'in_progress',
  in_progress: 'done',
  done: null,
};

export default function TasksScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { estates, tasks, addTask, setTaskStatus } = useEstates();
  const estate = estates.find((e) => e.id === id);

  const [title, setTitle] = useState('');
  const [deadline, setDeadline] = useState('');
  const [titleError, setTitleError] = useState('');
  const [deadlineError, setDeadlineError] = useState('');
  const titleRef = useRef<TextInputInstance>(null);
  const deadlineRef = useRef<TextInputInstance>(null);

  const estateTasks = useMemo(() => tasks.filter((t) => t.estateId === id), [tasks, id]);
  const doneCount = useMemo(() => estateTasks.filter((t) => t.status === 'done').length, [estateTasks]);
  const percent = estateTasks.length === 0 ? 0 : Math.round((doneCount / estateTasks.length) * 100);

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

  function saveTask() {
    setTitleError('');
    setDeadlineError('');
    if (!title.trim()) {
      setTitleError('Enter what needs to be done.');
      titleRef.current?.focus();
      return;
    }
    if (!DATE_PATTERN.test(deadline.trim())) {
      setDeadlineError('Use the format YYYY-MM-DD, for example 2026-01-15.');
      deadlineRef.current?.focus();
      return;
    }
    addTask(id, title.trim(), deadline.trim());
    setTitle('');
    setDeadline('');
    titleRef.current?.focus();
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* Progress */}
        <Card style={styles.progressCard}>
          <View style={styles.progressTop}>
            <Text style={styles.progressLabel}>Distribution progress</Text>
            <Text style={styles.progressValue}>
              {doneCount} of {estateTasks.length} done
            </Text>
          </View>
          <View
            style={styles.track}
            accessibilityRole="progressbar"
            accessibilityValue={{ min: 0, max: 100, now: percent }}
          >
            <View style={[styles.fill, { width: `${percent}%` }]} />
          </View>
        </Card>

        <SectionTitle title="Tasks" right={`${estateTasks.length} total`} />
        {estateTasks.length === 0 ? (
          <Card>
            <Text style={styles.emptyLine}>No tasks yet. Add the first one below.</Text>
          </Card>
        ) : (
          <View style={styles.list}>
            {estateTasks.map((task) => {
              const status = TASK_STATUS[task.status];
              const next = NEXT_STATUS[task.status];
              return (
                <Card key={task.id} style={styles.taskCard}>
                  <View style={styles.taskTop}>
                    <View style={styles.taskText}>
                      <Text style={styles.taskTitle}>{task.title}</Text>
                      <Text style={styles.muted}>Due {formatDate(task.deadline)}</Text>
                    </View>
                    <Badge label={status.label} tone={status.tone} />
                  </View>
                  {next ? (
                    <AppButton
                      label={`Move to ${TASK_STATUS[next].label}`}
                      variant="secondary"
                      onPress={() => setTaskStatus(task.id, next)}
                    />
                  ) : null}
                </Card>
              );
            })}
          </View>
        )}

        {/* Add a task */}
        <Card style={styles.form}>
          <Text style={styles.formTitle}>Add a task</Text>
          <AppInput
            ref={titleRef}
            label="Title"
            placeholder="e.g. Sell the car"
            value={title}
            onChangeText={setTitle}
            error={titleError}
            returnKeyType="next"
            onSubmitEditing={() => deadlineRef.current?.focus()}
          />
          <AppInput
            ref={deadlineRef}
            label="Deadline"
            placeholder="YYYY-MM-DD"
            value={deadline}
            onChangeText={setDeadline}
            error={deadlineError}
            keyboardType="numbers-and-punctuation"
            returnKeyType="done"
            onSubmitEditing={saveTask}
          />
          <AppButton label="Add task" icon="＋" variant="secondary" onPress={saveTask} />
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.xl, paddingBottom: spacing.xxl * 2, width: '100%', maxWidth: 640, alignSelf: 'center' },
  center: { flex: 1, justifyContent: 'center', padding: spacing.xl },
  notFound: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xxl },
  notFoundIcon: { fontSize: 36 },
  notFoundTitle: { fontSize: 20, fontWeight: '800', color: colors.text },
  muted: { fontSize: 13, color: colors.muted },
  progressCard: { gap: spacing.md },
  progressTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  progressLabel: { fontSize: 13, fontWeight: '600', color: colors.muted },
  progressValue: { fontSize: 18, fontWeight: '800', color: colors.primary },
  track: { height: 8, borderRadius: radius.pill, backgroundColor: colors.surfaceMuted, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill, backgroundColor: colors.primary },
  emptyLine: { color: colors.muted, textAlign: 'center' },
  list: { gap: spacing.md },
  taskCard: { gap: spacing.md },
  taskTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  taskText: { flex: 1, gap: 2 },
  taskTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  form: { marginTop: spacing.xl, gap: spacing.lg },
  formTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
});
