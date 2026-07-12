import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Linking,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, COLORS } from '../types';
import { saveConfig } from '../utils/storage';
import { NotionService } from '../api/notion';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Setup'>;
};

export default function SetupScreen({ navigation }: Props) {
  const [notionToken, setNotionToken] = useState('');
  const [databaseId, setDatabaseId] = useState('0f45308e7f494b43bd80e88aaf49646a');
  const [imgbbKey, setImgbbKey] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSave() {
    if (!notionToken.trim()) {
      Alert.alert('Champ requis', 'Le token Notion est obligatoire.');
      return;
    }

    setLoading(true);
    try {
      // Valider le token en tentant une requête Notion
      const service = new NotionService(notionToken.trim(), databaseId.trim());
      await service.fetchApartments();

      await saveConfig({
        notionToken: notionToken.trim(),
        notionDatabaseId: databaseId.trim(),
        imgbbApiKey: imgbbKey.trim(),
      });

      navigation.replace('Home');
    } catch (error: any) {
      Alert.alert(
        'Erreur de connexion',
        `Impossible de se connecter à Notion.\n\nVérifiez votre token et l'ID de la base.\n\nErreur : ${error.message}`,
        [{ text: 'OK' }],
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.emoji}>🏠</Text>
            <Text style={styles.title}>VisiteAppart</Text>
            <Text style={styles.subtitle}>
              Configurez votre connexion Notion pour commencer
            </Text>
          </View>

          {/* Notion Token */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>🔑 Token Notion</Text>
            <Text style={styles.description}>
              Créez une intégration sur notion.so/my-integrations et copiez le
              token secret.
            </Text>
            <TouchableOpacity
              onPress={() => Linking.openURL('https://www.notion.so/my-integrations')}
            >
              <Text style={styles.link}>➜ Ouvrir notion.so/my-integrations</Text>
            </TouchableOpacity>
            <TextInput
              style={styles.input}
              value={notionToken}
              onChangeText={setNotionToken}
              placeholder="secret_xxxxxxxxxxxx"
              placeholderTextColor={COLORS.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
              secureTextEntry
            />

            <Text style={[styles.description, { marginTop: 16 }]}>
              N'oubliez pas de partager votre base de données avec l'intégration
              dans Notion (bouton "•••" → "Connexions" → votre intégration).
            </Text>
          </View>

          {/* Database ID */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>🗄️ ID de la base de données</Text>
            <Text style={styles.description}>
              L'ID se trouve dans l'URL de votre base Notion.
            </Text>
            <TextInput
              style={styles.input}
              value={databaseId}
              onChangeText={setDatabaseId}
              placeholder="0f45308e7f494b43bd80e88aaf49646a"
              placeholderTextColor={COLORS.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          {/* ImgBB Key */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>📸 Clé ImgBB (optionnel)</Text>
            <Text style={styles.description}>
              Pour uploader les photos dans Notion. Créez un compte gratuit sur
              imgbb.com pour obtenir une clé API.
            </Text>
            <TouchableOpacity
              onPress={() => Linking.openURL('https://api.imgbb.com/')}
            >
              <Text style={styles.link}>➜ Obtenir une clé sur api.imgbb.com</Text>
            </TouchableOpacity>
            <TextInput
              style={styles.input}
              value={imgbbKey}
              onChangeText={setImgbbKey}
              placeholder="Clé API ImgBB (optionnel)"
              placeholderTextColor={COLORS.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <Text style={[styles.description, { marginTop: 8, fontSize: 12 }]}>
              Sans clé ImgBB, les photos seront sauvegardées localement mais ne
              s'afficheront pas dans Notion.
            </Text>
          </View>

          {/* Save Button */}
          <TouchableOpacity
            style={[styles.saveButton, loading && styles.saveButtonDisabled]}
            onPress={handleSave}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.saveButtonText}>Commencer →</Text>
            )}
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
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 28,
    marginTop: 12,
  },
  emoji: {
    fontSize: 56,
    marginBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  description: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginBottom: 8,
  },
  link: {
    fontSize: 13,
    color: COLORS.primary,
    marginBottom: 12,
    fontWeight: '500',
  },
  input: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.background,
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    padding: 18,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },
});
