import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Linking,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Apartment, ApartmentStatus, COLORS, RootStackParamList } from '../types';
import { loadConfig } from '../utils/storage';
import { NotionService } from '../api/notion';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'ApartmentDetail'>;
  route: RouteProp<RootStackParamList, 'ApartmentDetail'>;
};

function StatusBadge({ status }: { status: ApartmentStatus }) {
  const color = COLORS.statusColors[status];
  const icons: Record<ApartmentStatus, string> = {
    'À visiter': '📅',
    'Visité': '✅',
    'Dossier déposé': '📋',
    'Non retenu': '❌',
  };
  return (
    <View style={[styles.statusBadge, { backgroundColor: color + '18', borderColor: color }]}>
      <Text style={styles.statusIcon}>{icons[status]}</Text>
      <Text style={[styles.statusText, { color }]}>{status}</Text>
    </View>
  );
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value?: string | number;
}) {
  if (!value) return null;
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoIcon}>{icon}</Text>
      <View style={styles.infoContent}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

export default function ApartmentDetailScreen({ navigation, route }: Props) {
  const { apartment } = route.params;
  const [apt, setApt] = useState<Apartment>(apartment);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  async function handleStartVisit() {
    navigation.navigate('Visit', { apartment: apt });
  }

  async function handleMarkNotRetained() {
    Alert.alert(
      'Marquer comme non retenu',
      "Êtes-vous sûr de ne pas vouloir retenir cet appartement ?",
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Confirmer',
          style: 'destructive',
          onPress: async () => {
            setUpdatingStatus(true);
            try {
              const config = await loadConfig();
              if (config) {
                const service = new NotionService(
                  config.notionToken,
                  config.notionDatabaseId,
                );
                await service.updateStatus(apt.id, 'Non retenu');
                setApt((prev) => ({ ...prev, status: 'Non retenu' }));
              }
            } catch (e: any) {
              Alert.alert('Erreur', e.message);
            } finally {
              setUpdatingStatus(false);
            }
          },
        },
      ],
    );
  }

  const hasAgent =
    apt.agent && (apt.agent.name || apt.agent.phone || apt.agent.email);

  const formattedDate = apt.visitDate
    ? new Date(apt.visitDate).toLocaleDateString('fr-FR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : undefined;

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Image de couverture ou placeholder */}
        <View style={styles.coverContainer}>
          {apt.coverImage ? (
            <Image source={{ uri: apt.coverImage }} style={styles.cover} />
          ) : (
            <View style={styles.coverPlaceholder}>
              <Text style={styles.coverEmoji}>🏢</Text>
            </View>
          )}
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="chevron-back" size={24} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          {/* Titre et statut */}
          <Text style={styles.title}>{apt.name}</Text>
          <StatusBadge status={apt.status} />

          {/* Infos principales */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Informations</Text>
            <InfoRow
              icon="📍"
              label="Adresse"
              value={apt.address}
            />
            <InfoRow
              icon="💶"
              label="Loyer mensuel"
              value={apt.price ? `${apt.price.toLocaleString('fr-FR')} €/mois` : undefined}
            />
            <InfoRow
              icon="📐"
              label="Surface"
              value={apt.surface ? `${apt.surface} m²` : undefined}
            />
            <InfoRow
              icon="🏠"
              label="Nombre de pièces"
              value={apt.rooms ? `${apt.rooms} pièce${apt.rooms > 1 ? 's' : ''}` : undefined}
            />
            <InfoRow
              icon="🏗️"
              label="Étage"
              value={apt.floor !== undefined ? `${apt.floor}${apt.floor === 0 ? ' (RDC)' : 'ème étage'}` : undefined}
            />
            <InfoRow
              icon="📅"
              label="Date de visite prévue"
              value={formattedDate}
            />
          </View>

          {/* Lien annonce */}
          {apt.listingUrl && (
            <TouchableOpacity
              style={styles.linkCard}
              onPress={() => apt.listingUrl && Linking.openURL(apt.listingUrl)}
            >
              <Ionicons name="open-outline" size={18} color={COLORS.primary} />
              <Text style={styles.linkText}>Voir l'annonce</Text>
              <Ionicons name="chevron-forward" size={16} color={COLORS.primary} />
            </TouchableOpacity>
          )}

          {/* Contact agent */}
          {hasAgent && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Contact Agent</Text>
              <InfoRow icon="👤" label="Nom" value={apt.agent?.name} />
              <InfoRow icon="📞" label="Téléphone" value={apt.agent?.phone} />
              <InfoRow icon="✉️" label="Email" value={apt.agent?.email} />
              <InfoRow icon="🏢" label="Agence" value={apt.agent?.agency} />

              {/* Actions de contact rapide */}
              <View style={styles.contactActions}>
                {apt.agent?.phone && (
                  <TouchableOpacity
                    style={styles.contactBtn}
                    onPress={() => Linking.openURL(`tel:${apt.agent?.phone}`)}
                  >
                    <Ionicons name="call" size={18} color={COLORS.primary} />
                    <Text style={styles.contactBtnText}>Appeler</Text>
                  </TouchableOpacity>
                )}
                {apt.agent?.email && (
                  <TouchableOpacity
                    style={styles.contactBtn}
                    onPress={() =>
                      Linking.openURL(`mailto:${apt.agent?.email}`)
                    }
                  >
                    <Ionicons name="mail" size={18} color={COLORS.primary} />
                    <Text style={styles.contactBtnText}>Email</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}

          {/* Notes */}
          {apt.notes && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Notes</Text>
              <Text style={styles.notes}>{apt.notes}</Text>
            </View>
          )}

          {/* Actions principales */}
          <View style={styles.actionsContainer}>
            {/* Bouton Commencer / Continuer la visite */}
            {(apt.status === 'À visiter' || apt.status === 'Visité') && (
              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={handleStartVisit}
              >
                <Ionicons name="camera" size={20} color="#fff" />
                <Text style={styles.primaryBtnText}>
                  {apt.status === 'À visiter'
                    ? 'Commencer la visite'
                    : 'Reprendre / Voir les photos'}
                </Text>
              </TouchableOpacity>
            )}

            {/* Bouton Dossier (si visité) */}
            {apt.status === 'Visité' && (
              <TouchableOpacity
                style={styles.successBtn}
                onPress={() =>
                  navigation.navigate('Dossier', {
                    apartment: apt,
                    rooms: [],
                  })
                }
              >
                <Ionicons name="document-text" size={20} color="#fff" />
                <Text style={styles.primaryBtnText}>Déposer un dossier</Text>
              </TouchableOpacity>
            )}

            {/* Bouton Dossier déposé : voir le contact */}
            {apt.status === 'Dossier déposé' && !hasAgent && (
              <TouchableOpacity
                style={styles.successBtn}
                onPress={() =>
                  navigation.navigate('Dossier', {
                    apartment: apt,
                    rooms: [],
                  })
                }
              >
                <Ionicons name="person-add" size={20} color="#fff" />
                <Text style={styles.primaryBtnText}>Ajouter le contact agent</Text>
              </TouchableOpacity>
            )}

            {/* Non retenu */}
            {apt.status !== 'Non retenu' && (
              <TouchableOpacity
                style={styles.dangerBtn}
                onPress={handleMarkNotRetained}
                disabled={updatingStatus}
              >
                <Ionicons name="close-circle-outline" size={20} color={COLORS.error} />
                <Text style={styles.dangerBtnText}>Marquer non retenu</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  coverContainer: {
    position: 'relative',
    height: 220,
  },
  cover: {
    width: '100%',
    height: '100%',
  },
  coverPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.primary + '22',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverEmoji: {
    fontSize: 64,
  },
  backBtn: {
    position: 'absolute',
    top: 16,
    left: 16,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 20,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 10,
    lineHeight: 28,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1.5,
    marginBottom: 20,
    gap: 6,
  },
  statusIcon: {
    fontSize: 14,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '700',
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 18,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 14,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 12,
  },
  infoIcon: {
    fontSize: 18,
    marginTop: 1,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 15,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  linkCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1.5,
    borderColor: COLORS.primary + '40',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  linkText: {
    flex: 1,
    fontSize: 15,
    color: COLORS.primary,
    fontWeight: '600',
  },
  contactActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  contactBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    borderRadius: 10,
    padding: 10,
  },
  contactBtnText: {
    color: COLORS.primary,
    fontWeight: '600',
    fontSize: 14,
  },
  notes: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 22,
  },
  actionsContainer: {
    marginTop: 8,
    gap: 10,
  },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  successBtn: {
    backgroundColor: COLORS.success,
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    shadowColor: COLORS.success,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  primaryBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  dangerBtn: {
    borderWidth: 1.5,
    borderColor: COLORS.error,
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  dangerBtnText: {
    color: COLORS.error,
    fontSize: 15,
    fontWeight: '600',
  },
});
