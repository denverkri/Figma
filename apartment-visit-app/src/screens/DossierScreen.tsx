import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { AgentContact, COLORS, RootStackParamList } from '../types';
import { loadConfig } from '../utils/storage';
import { NotionService } from '../api/notion';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Dossier'>;
  route: RouteProp<RootStackParamList, 'Dossier'>;
};

function InputField({
  label,
  icon,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  autoCapitalize,
}: {
  label: string;
  icon: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  keyboardType?: any;
  autoCapitalize?: any;
}) {
  return (
    <View style={styles.inputField}>
      <Text style={styles.inputLabel}>
        {icon} {label}
      </Text>
      <TextInput
        style={styles.textInput}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={COLORS.textMuted}
        keyboardType={keyboardType || 'default'}
        autoCapitalize={autoCapitalize || 'words'}
        autoCorrect={false}
      />
    </View>
  );
}

export default function DossierScreen({ navigation, route }: Props) {
  const { apartment } = route.params;

  const [dossierDecision, setDossierDecision] = useState<boolean | null>(null);
  const [saving, setSaving] = useState(false);

  // Pré-remplir avec les infos de l'agent si disponibles
  const [agent, setAgent] = useState<AgentContact>({
    name: apartment.agent?.name || '',
    phone: apartment.agent?.phone || '',
    email: apartment.agent?.email || '',
    agency: apartment.agent?.agency || '',
  });

  const [notes, setNotes] = useState('');

  function updateAgent(field: keyof AgentContact, value: string) {
    setAgent((prev) => ({ ...prev, [field]: value }));
  }

  async function handleConfirm() {
    if (dossierDecision === null) {
      Alert.alert(
        'Décision requise',
        'Indiquez si vous déposez un dossier ou non.',
      );
      return;
    }

    setSaving(true);
    try {
      const config = await loadConfig();
      if (!config) throw new Error('Configuration non trouvée');

      const service = new NotionService(config.notionToken, config.notionDatabaseId);

      // Mettre à jour Notion avec la décision et le contact
      await service.updateDossierInfo(
        apartment.id,
        dossierDecision,
        dossierDecision ? agent : undefined,
      );

      // Ajouter une note si renseignée
      if (notes.trim()) {
        await service.addNote(apartment.id, notes.trim());
      }

      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      const message = dossierDecision
        ? "Super ! Le dossier a été marqué comme déposé dans Notion. Bonne chance !"
        : "L'appartement a été marqué comme visité sans dossier.";

      Alert.alert('Enregistré !', message, [
        {
          text: 'Retour aux visites',
          onPress: () => navigation.navigate('Home'),
        },
      ]);
    } catch (err: any) {
      Alert.alert('Erreur', err.message || 'Une erreur est survenue.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="chevron-back" size={24} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Après la visite</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Recap appartement */}
          <View style={styles.apartmentRecap}>
            <Text style={styles.recapEmoji}>🏠</Text>
            <View style={styles.recapInfo}>
              <Text style={styles.recapName} numberOfLines={2}>
                {apartment.name}
              </Text>
              {apartment.price && (
                <Text style={styles.recapPrice}>
                  {apartment.price.toLocaleString('fr-FR')} €/mois
                </Text>
              )}
            </View>
          </View>

          {/* Décision dossier */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Déposer un dossier ?</Text>
            <Text style={styles.cardSubtitle}>
              Avez-vous décidé de candidater pour cet appartement ?
            </Text>

            <View style={styles.decisionRow}>
              <TouchableOpacity
                style={[
                  styles.decisionBtn,
                  dossierDecision === true && styles.decisionBtnYes,
                ]}
                onPress={() => {
                  setDossierDecision(true);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                }}
              >
                <Text style={styles.decisionEmoji}>✅</Text>
                <Text
                  style={[
                    styles.decisionLabel,
                    dossierDecision === true && styles.decisionLabelActive,
                  ]}
                >
                  Oui, je dépose
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.decisionBtn,
                  dossierDecision === false && styles.decisionBtnNo,
                ]}
                onPress={() => {
                  setDossierDecision(false);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
              >
                <Text style={styles.decisionEmoji}>❌</Text>
                <Text
                  style={[
                    styles.decisionLabel,
                    dossierDecision === false && styles.decisionLabelActive,
                  ]}
                >
                  Non, pas intéressé
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Contact agent (si dossier = oui) */}
          {dossierDecision === true && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Contact de l'agent</Text>
              <Text style={styles.cardSubtitle}>
                Enregistrez les coordonnées de l'agent pour le suivi de votre
                dossier.
              </Text>

              <InputField
                label="Nom de l'agent"
                icon="👤"
                value={agent.name}
                onChangeText={(v) => updateAgent('name', v)}
                placeholder="ex. Jean Dupont"
              />
              <InputField
                label="Agence immobilière"
                icon="🏢"
                value={agent.agency}
                onChangeText={(v) => updateAgent('agency', v)}
                placeholder="ex. Century 21 Paris 15"
              />
              <InputField
                label="Téléphone"
                icon="📞"
                value={agent.phone}
                onChangeText={(v) => updateAgent('phone', v)}
                placeholder="ex. 06 12 34 56 78"
                keyboardType="phone-pad"
                autoCapitalize="none"
              />
              <InputField
                label="Email"
                icon="✉️"
                value={agent.email}
                onChangeText={(v) => updateAgent('email', v)}
                placeholder="ex. agent@agence.fr"
                keyboardType="email-address"
                autoCapitalize="none"
              />

              {/* Actions de contact rapide */}
              {(agent.phone || agent.email) && (
                <View style={styles.quickContact}>
                  {agent.phone ? (
                    <TouchableOpacity
                      style={styles.quickContactBtn}
                      onPress={() => Linking.openURL(`tel:${agent.phone}`)}
                    >
                      <Ionicons name="call" size={16} color={COLORS.primary} />
                      <Text style={styles.quickContactText}>Appeler</Text>
                    </TouchableOpacity>
                  ) : null}
                  {agent.email ? (
                    <TouchableOpacity
                      style={styles.quickContactBtn}
                      onPress={() => Linking.openURL(`mailto:${agent.email}`)}
                    >
                      <Ionicons name="mail" size={16} color={COLORS.primary} />
                      <Text style={styles.quickContactText}>Email</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              )}
            </View>
          )}

          {/* Notes supplémentaires */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Notes sur la visite</Text>
            <TextInput
              style={styles.notesInput}
              value={notes}
              onChangeText={setNotes}
              placeholder="Vos impressions, points positifs, négatifs, questions posées à l'agent..."
              placeholderTextColor={COLORS.textMuted}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              autoCorrect
            />
          </View>

          {/* Bouton Confirmer */}
          <TouchableOpacity
            style={[
              styles.confirmBtn,
              dossierDecision === null && styles.confirmBtnDisabled,
              saving && styles.confirmBtnDisabled,
            ]}
            onPress={handleConfirm}
            disabled={dossierDecision === null || saving}
          >
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="checkmark-circle" size={22} color="#fff" />
                <Text style={styles.confirmBtnText}>
                  {dossierDecision === true
                    ? 'Confirmer le dossier'
                    : dossierDecision === false
                    ? 'Marquer comme visité'
                    : 'Confirmer'}
                </Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.skipBtn}
            onPress={() => navigation.navigate('Home')}
          >
            <Text style={styles.skipBtnText}>Passer cette étape</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: {
    padding: 4,
    width: 40,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  apartmentRecap: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  recapEmoji: {
    fontSize: 36,
  },
  recapInfo: {
    flex: 1,
  },
  recapName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  recapPrice: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  cardSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginBottom: 18,
  },
  decisionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  decisionBtn: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: COLORS.border,
    gap: 8,
  },
  decisionBtnYes: {
    borderColor: COLORS.success,
    backgroundColor: COLORS.success + '12',
  },
  decisionBtnNo: {
    borderColor: COLORS.error,
    backgroundColor: COLORS.error + '12',
  },
  decisionEmoji: {
    fontSize: 28,
  },
  decisionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  decisionLabelActive: {
    color: COLORS.textPrimary,
  },
  inputField: {
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  textInput: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.background,
  },
  quickContact: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  quickContactBtn: {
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
  quickContactText: {
    color: COLORS.primary,
    fontWeight: '600',
    fontSize: 14,
  },
  notesInput: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.background,
    minHeight: 100,
  },
  confirmBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 12,
  },
  confirmBtnDisabled: {
    opacity: 0.5,
  },
  confirmBtnText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },
  skipBtn: {
    alignItems: 'center',
    padding: 12,
  },
  skipBtnText: {
    color: COLORS.textMuted,
    fontSize: 14,
  },
});
