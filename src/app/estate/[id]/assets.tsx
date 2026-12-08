// Screen 6 — Asset and debt list (Member B, Mazen). FR3.
// Lab 02: typed route param with useLocalSearchParams, Context via useEstates(), useMemo so the
// lists are only rebuilt when entries change. Lab 03: Card, StatTile, SectionTitle, AppButton.
// Phase 2, task 04: a small thumbnail next to entries that have a photo.
import { useMemo } from 'react';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { Card } from '@/components/ui/Card';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { StatTile } from '@/components/ui/StatTile';
import type { Entry } from '@/data/types';
import { useEstates } from '@/features/estates/EstateContext';
import { netEstate, totalAssets, totalDebts } from '@/features/estates/selectors';
import { colors, radius, spacing } from '@/theme/tokens';
import { formatEGP } from '@/utils/format';

export default function AssetsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { estates, entries } = useEstates();
  const estate = estates.find((e) => e.id === id);

  const assets = useMemo(
    () => entries.filter((e) => e.estateId === id && e.kind === 'asset'),
    [entries, id],
  );
  const debts = useMemo(
    () => entries.filter((e) => e.estateId === id && e.kind === 'debt'),
    [entries, id],
  );
  const totals = useMemo(
    () => ({
      assets: totalAssets(entries, id),
      debts: totalDebts(entries, id),
      net: netEstate(entries, id),
    }),
    [entries, id],
  );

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

  function openAddEntry() {
    router.push({ pathname: '/estate/[id]/add-entry', params: { id } });
  }

  const isEmpty = assets.length === 0 && debts.length === 0;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.subtitle}>Everything {estate.deceasedName} owned and owed.</Text>

      {/* Totals */}
      <View style={styles.tiles}>
        <StatTile label="Total assets" value={formatEGP(totals.assets)} tone="success" />
        <StatTile label="Total debts" value={formatEGP(totals.debts)} tone="danger" />
      </View>
      <Card style={styles.netCard}>
        <Text style={styles.netLabel}>Net estate (assets − debts)</Text>
        <Text style={styles.netValue}>{formatEGP(totals.net)}</Text>
      </Card>

      <View style={styles.addButton}>
        <AppButton label="Add asset or debt" icon="＋" onPress={openAddEntry} />
      </View>

      {isEmpty ? (
        <Card style={styles.empty}>
          <Text style={styles.emptyIcon}>📦</Text>
          <Text style={styles.emptyTitle}>No assets or debts yet</Text>
          <Text style={styles.muted}>Record what the deceased owned and owed.</Text>
          <AppButton label="Add" variant="secondary" onPress={openAddEntry} />
        </Card>
      ) : (
        <>
          <SectionTitle title="Assets" right={`${assets.length} items`} />
          <EntryList items={assets} emptyText="No assets recorded yet." />

          <SectionTitle title="Debts" right={`${debts.length} items`} />
          <EntryList items={debts} emptyText="No debts recorded yet." />
        </>
      )}
    </ScrollView>
  );
}

function EntryList({ items, emptyText }: { items: Entry[]; emptyText: string }) {
  if (items.length === 0) {
    return (
      <Card>
        <Text style={styles.emptyLine}>{emptyText}</Text>
      </Card>
    );
  }
  return (
    <View style={styles.list}>
      {items.map((entry) => (
        <Card key={entry.id} style={styles.row}>
          {entry.photoUri ? (
            <Image
              source={{ uri: entry.photoUri }}
              style={styles.thumb}
              accessibilityLabel={`Photo of ${entry.name}`}
            />
          ) : null}
          <View style={styles.rowText}>
            <Text style={styles.rowTitle}>{entry.name}</Text>
            <Text style={styles.muted}>
              {entry.category} · {entry.location}
            </Text>
          </View>
          <Text style={[styles.value, entry.kind === 'asset' ? styles.asset : styles.debt]}>
            {formatEGP(entry.value)}
          </Text>
        </Card>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.xl, paddingBottom: spacing.xxl * 2, width: '100%', maxWidth: 640, alignSelf: 'center' },
  center: { flex: 1, justifyContent: 'center', padding: spacing.xl },
  notFound: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xxl },
  notFoundIcon: { fontSize: 36 },
  notFoundTitle: { fontSize: 20, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 15, color: colors.muted, marginBottom: spacing.lg },
  muted: { fontSize: 13, color: colors.muted },
  tiles: { flexDirection: 'row', gap: spacing.md },
  netCard: { marginTop: spacing.md, gap: 4 },
  netLabel: { fontSize: 13, fontWeight: '600', color: colors.muted },
  netValue: { fontSize: 26, fontWeight: '800', color: colors.primary },
  addButton: { marginTop: spacing.md },
  empty: { marginTop: spacing.lg, alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xl },
  emptyIcon: { fontSize: 32 },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: colors.text },
  emptyLine: { color: colors.muted, textAlign: 'center' },
  list: { gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  rowText: { flex: 1, gap: 2 },
  thumb: { width: 48, height: 48, borderRadius: radius.sm, backgroundColor: colors.surfaceMuted },
  rowTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  value: { fontSize: 15, fontWeight: '800' },
  asset: { color: colors.success },
  debt: { color: colors.danger },
});
