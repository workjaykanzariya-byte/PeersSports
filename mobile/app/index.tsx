import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { createApiClient, type Tournament, type Auction } from '../../packages/api-client/src';
import { GalaxyButton } from '../components/GalaxyButton';

const api = createApiClient({
  baseUrl: process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8000/api/v1',
});

export default function MobileHomeScreen() {
  const [tab, setTab] = useState<'tournaments' | 'auctions' | 'scorer'>('tournaments');
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [auctions, setAuctions] = useState<Auction[]>([]);
  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(0);

  useEffect(() => {
    api.get<{ data: Tournament[] }>('/tournaments').then((r) => setTournaments(r.data)).catch(() => {});
    api.get<{ data: Auction[] }>('/auctions').then((r) => setAuctions(r.data)).catch(() => {});
  }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={styles.brand}>PEERS SPORTS</Text>
        <Text style={styles.title}>Tournaments, Live Scoring &amp; Auctions</Text>
        <View style={styles.tabs}>
          {(['tournaments', 'auctions', 'scorer'] as const).map((t) => (
            <TouchableOpacity
              key={t}
              onPress={() => setTab(t)}
              style={[styles.tabPill, tab === t && styles.tabPillActive]}
            >
              <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>{t.toUpperCase()}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {tab === 'tournaments' &&
        tournaments.map((t) => (
          <View key={t.id} style={styles.card}>
            <Text style={styles.badge}>{t.sport.toUpperCase()}</Text>
            <Text style={styles.cardTitle}>{t.title}</Text>
            <Text style={styles.meta}>{t.venue}, {t.city}</Text>
          </View>
        ))}

      {tab === 'auctions' &&
        auctions.map((a) => (
          <View key={a.id} style={styles.card}>
            <Text style={styles.badge}>{a.sport.toUpperCase()} · {a.status.toUpperCase()}</Text>
            <Text style={styles.cardTitle}>{a.title}</Text>
            <Text style={styles.meta}>Purse: ₹{a.team_purse.toLocaleString('en-IN')}</Text>
          </View>
        ))}

      {tab === 'scorer' && (
        <View style={styles.card}>
          <Text style={styles.badge}>ONE-HAND LIVE SCORER</Text>
          <Text style={styles.cardTitle}>Court 1 · Match Sync</Text>
          <View style={styles.scoreRow}>
            <View style={styles.scoreBox}>
              <Text style={styles.meta}>Side A</Text>
              <Text style={styles.scoreNum}>{scoreA}</Text>
              <GalaxyButton title="+1 Point" onPress={() => setScoreA((s) => s + 1)} />
            </View>
            <View style={styles.scoreBox}>
              <Text style={styles.meta}>Side B</Text>
              <Text style={styles.scoreNum}>{scoreB}</Text>
              <GalaxyButton title="+1 Point" onPress={() => setScoreB((s) => s + 1)} />
            </View>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { paddingBottom: 40 },
  hero: { backgroundColor: '#050B17', padding: 24, paddingTop: 56 },
  brand: { color: '#38BDF8', fontSize: 12, fontWeight: '700', letterSpacing: 1.5 },
  title: { color: '#FFFFFF', fontSize: 24, fontWeight: '600', marginTop: 8 },
  tabs: { flexDirection: 'row', gap: 8, marginTop: 18 },
  tabPill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.1)' },
  tabPillActive: { backgroundColor: '#1D4ED8' },
  tabText: { color: '#CBD5E1', fontSize: 11, fontWeight: '600' },
  tabTextActive: { color: '#FFFFFF' },
  card: { marginHorizontal: 16, marginTop: 14, backgroundColor: '#FFFFFF', borderRadius: 16, padding: 18, borderWidth: 1, borderColor: '#DDE3EE' },
  badge: { color: '#1D4ED8', fontSize: 11, fontWeight: '700' },
  cardTitle: { color: '#0F172A', fontSize: 17, fontWeight: '600', marginTop: 6 },
  meta: { color: '#64748B', fontSize: 13, marginTop: 4 },
  scoreRow: { flexDirection: 'row', gap: 12, marginTop: 16 },
  scoreBox: { flex: 1, alignItems: 'center', gap: 10 },
  scoreNum: { fontSize: 34, fontWeight: '700', color: '#0F172A' },
});
