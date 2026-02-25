import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import {
  Apartment,
  ApartmentStatus,
  COLORS,
  RootStackParamList,
} from '../types';
import { loadConfig } from '../utils/storage';
import { NotionService } from '../api/notion';
import ApartmentCard from '../components/ApartmentCard';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Home'>;
};

const STATUS_TABS: { key: ApartmentStatus | 'Tous'; label: string; emoji: string }[] = [
  { key: 'Tous', label: 'Tous', emoji: '🏠' },
  { key: 'À visiter', label: 'À visiter', emoji: '📅' },
  { key: 'Visité', label: 'Visités', emoji: '✅' },
  { key: 'Dossier déposé', label: 'Dossier', emoji: '📋' },
  { key: 'Non retenu', label: 'Refusés', emoji: '❌' },
];

export default function HomeScreen({ navigation }: Props) {
  const [apartments, setApartments] = useState<Apartment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<ApartmentStatus | 'Tous'>('Tous');
  const [error, setError] = useState<string | null>(null);

  const loadApartments = useCallback(async () => {
    try {
      setError(null);
      const config = await loadConfig();
      if (!config) {
        navigation.replace('Setup');
        return;
      }

      const service = new NotionService(config.notionToken, config.notionDatabaseId);
      const data = await service.fetchApartments();
      setApartments(data);
    } catch (err: any) {
      setError(err.message || 'Erreur de chargement');
      Alert.alert('Erreur', `Impossible de charger les appartements.\n${err.message}`);
    }
  }, [navigation]);

  // Recharger à chaque focus de l'écran
  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      loadApartments().finally(() => setLoading(false));
    }, [loadApartments]),
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadApartments();
    setRefreshing(false);
  }, [loadApartments]);

  const filteredApartments = apartments.filter((a) => {
    if (activeTab === 'Tous') return true;
    return a.status === activeTab;
  });

  const counts = STATUS_TABS.reduce(
    (acc, tab) => {
      if (tab.key === 'Tous') {
        acc['Tous'] = apartments.length;
      } else {
        acc[tab.key] = apartments.filter((a) => a.status === tab.key).length;
      }
      return acc;
    },
    {} as Record<string, number>,
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Mes Visites</Text>
          <Text style={styles.headerSubtitle}>
            {apartments.length} appartement{apartments.length > 1 ? 's' : ''}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.settingsBtn}
          onPress={() => navigation.navigate('Setup')}
        >
          <Ionicons name="settings-outline" size={22} color={COLORS.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Onglets de filtrage */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabsContainer}
        contentContainerStyle={styles.tabsContent}
      >
        {STATUS_TABS.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.tabActive]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Text style={styles.tabEmoji}>{tab.emoji}</Text>
            <Text
              style={[
                styles.tabLabel,
                activeTab === tab.key && styles.tabLabelActive,
              ]}
            >
              {tab.label}
            </Text>
            <View
              style={[
                styles.tabBadge,
                activeTab === tab.key && styles.tabBadgeActive,
              ]}
            >
              <Text
                style={[
                  styles.tabBadgeText,
                  activeTab === tab.key && styles.tabBadgeTextActive,
                ]}
              >
                {counts[tab.key] ?? 0}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Liste */}
      {loading ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.loadingText}>Chargement depuis Notion...</Text>
        </View>
      ) : filteredApartments.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyEmoji}>🔍</Text>
          <Text style={styles.emptyTitle}>
            {activeTab === 'Tous'
              ? 'Aucun appartement trouvé'
              : `Aucun appartement "${activeTab}"`}
          </Text>
          <Text style={styles.emptySubtitle}>
            Ajoutez des appartements dans votre base Notion et tirez vers le bas
            pour rafraîchir.
          </Text>
          <TouchableOpacity style={styles.refreshBtn} onPress={onRefresh}>
            <Text style={styles.refreshBtnText}>Rafraîchir</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredApartments}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ApartmentCard
              apartment={item}
              onPress={() =>
                navigation.navigate('ApartmentDetail', { apartment: item })
              }
            />
          )}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={COLORS.primary}
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  headerSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  settingsBtn: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
  },
  tabsContainer: {
    flexGrow: 0,
    marginBottom: 8,
  },
  tabsContent: {
    paddingHorizontal: 16,
    gap: 8,
    paddingVertical: 4,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    gap: 6,
  },
  tabActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  tabEmoji: {
    fontSize: 14,
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  tabLabelActive: {
    color: '#fff',
  },
  tabBadge: {
    backgroundColor: COLORS.border,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  tabBadgeActive: {
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  tabBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  tabBadgeTextActive: {
    color: '#fff',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 12,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  loadingText: {
    fontSize: 15,
    color: COLORS.textSecondary,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  refreshBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
  },
  refreshBtnText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 15,
  },
});
