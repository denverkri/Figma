import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Apartment, ApartmentStatus, COLORS } from '../types';

type Props = {
  apartment: Apartment;
  onPress: () => void;
};

function StatusChip({ status }: { status: ApartmentStatus }) {
  const color = COLORS.statusColors[status];
  const emojis: Record<ApartmentStatus, string> = {
    'À visiter': '📅',
    'Visité': '✅',
    'Dossier déposé': '📋',
    'Non retenu': '❌',
  };
  return (
    <View style={[styles.chip, { backgroundColor: color + '18', borderColor: color }]}>
      <Text style={styles.chipEmoji}>{emojis[status]}</Text>
      <Text style={[styles.chipText, { color }]}>{status}</Text>
    </View>
  );
}

export default function ApartmentCard({ apartment, onPress }: Props) {
  const formattedDate = apartment.visitDate
    ? new Date(apartment.visitDate).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'short',
      })
    : null;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      {/* Miniature / placeholder */}
      <View style={styles.imageContainer}>
        {apartment.coverImage ? (
          <Image
            source={{ uri: apartment.coverImage }}
            style={styles.image}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.imagePlaceholderEmoji}>🏠</Text>
          </View>
        )}
        <View style={styles.imageOverlay}>
          <StatusChip status={apartment.status} />
        </View>
      </View>

      {/* Contenu */}
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={2}>
          {apartment.name}
        </Text>

        {/* Infos rapides */}
        <View style={styles.infoRow}>
          {apartment.price ? (
            <View style={styles.infoChip}>
              <Text style={styles.infoChipText}>
                💶 {apartment.price.toLocaleString('fr-FR')} €/mois
              </Text>
            </View>
          ) : null}
          {apartment.surface ? (
            <View style={styles.infoChip}>
              <Text style={styles.infoChipText}>📐 {apartment.surface} m²</Text>
            </View>
          ) : null}
          {apartment.rooms ? (
            <View style={styles.infoChip}>
              <Text style={styles.infoChipText}>
                🏠 {apartment.rooms}P
              </Text>
            </View>
          ) : null}
        </View>

        {/* Date de visite */}
        {formattedDate && (
          <View style={styles.dateRow}>
            <Ionicons name="calendar-outline" size={13} color={COLORS.textMuted} />
            <Text style={styles.dateText}>Visite prévue le {formattedDate}</Text>
          </View>
        )}

        {/* Agent */}
        {apartment.agent?.name && (
          <View style={styles.agentRow}>
            <Ionicons name="person-outline" size={13} color={COLORS.textMuted} />
            <Text style={styles.agentText} numberOfLines={1}>
              {apartment.agent.name}
              {apartment.agent.agency ? ` — ${apartment.agent.agency}` : ''}
            </Text>
          </View>
        )}
      </View>

      {/* Flèche */}
      <View style={styles.arrow}>
        <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    flexDirection: 'row',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 3,
  },
  imageContainer: {
    width: 110,
    position: 'relative',
  },
  image: {
    width: 110,
    height: '100%',
  },
  imagePlaceholder: {
    width: 110,
    height: '100%',
    backgroundColor: COLORS.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 100,
  },
  imagePlaceholderEmoji: {
    fontSize: 32,
  },
  imageOverlay: {
    position: 'absolute',
    top: 8,
    left: 6,
    right: 6,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    gap: 3,
    alignSelf: 'flex-start',
    maxWidth: '100%',
  },
  chipEmoji: {
    fontSize: 9,
  },
  chipText: {
    fontSize: 9,
    fontWeight: '700',
    flexShrink: 1,
  },
  body: {
    flex: 1,
    padding: 14,
    justifyContent: 'center',
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8,
    lineHeight: 20,
  },
  infoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    marginBottom: 6,
  },
  infoChip: {
    backgroundColor: COLORS.background,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
  },
  infoChipText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  dateText: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  agentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 3,
  },
  agentText: {
    fontSize: 11,
    color: COLORS.textMuted,
    flex: 1,
  },
  arrow: {
    paddingRight: 12,
    justifyContent: 'center',
  },
});
