import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
  Alert,
  ActivityIndicator,
  FlatList,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import * as Haptics from 'expo-haptics';
import {
  DEFAULT_ROOMS,
  MediaItem,
  RoomVisit,
  COLORS,
  RootStackParamList,
} from '../types';
import { loadConfig } from '../utils/storage';
import { NotionService } from '../api/notion';
import { uploadImageToImgBB } from '../api/upload';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Visit'>;
  route: RouteProp<RootStackParamList, 'Visit'>;
};

const SCREEN_WIDTH = Dimensions.get('window').width;
const PHOTO_SIZE = (SCREEN_WIDTH - 48 - 16) / 3;

export default function VisitScreen({ navigation, route }: Props) {
  const { apartment } = route.params;

  // Initialiser les pièces
  const [rooms, setRooms] = useState<RoomVisit[]>(
    DEFAULT_ROOMS.map((r) => ({ ...r, media: [] })),
  );
  const [selectedRoomId, setSelectedRoomId] = useState<string>(DEFAULT_ROOMS[0].id);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');
  const [finishing, setFinishing] = useState(false);

  const selectedRoom = rooms.find((r) => r.id === selectedRoomId)!;

  // ── Prendre une photo avec la caméra ──────────────────────────────────
  const takePhoto = useCallback(async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        'Permission refusée',
        'Autorisez l\'accès à la caméra dans les paramètres.',
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.85,
      allowsEditing: false,
    });

    if (!result.canceled && result.assets.length > 0) {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const asset = result.assets[0];

      // Sauvegarder dans la galerie
      try {
        const libPerm = await MediaLibrary.requestPermissionsAsync();
        if (libPerm.granted) {
          await MediaLibrary.saveToLibraryAsync(asset.uri);
        }
      } catch {
        // Non bloquant
      }

      addMediaToRoom(selectedRoomId, { uri: asset.uri, type: 'photo' });
    }
  }, [selectedRoomId]);

  // ── Choisir depuis la galerie ─────────────────────────────────────────
  const pickFromGallery = useCallback(async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        'Permission refusée',
        "Autorisez l'accès à la galerie dans les paramètres.",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.85,
      selectionLimit: 10,
    });

    if (!result.canceled && result.assets.length > 0) {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      for (const asset of result.assets) {
        addMediaToRoom(selectedRoomId, { uri: asset.uri, type: 'photo' });
      }
    }
  }, [selectedRoomId]);

  function addMediaToRoom(roomId: string, media: Omit<MediaItem, 'timestamp'>) {
    setRooms((prev) =>
      prev.map((r) =>
        r.id === roomId
          ? {
              ...r,
              media: [
                ...r.media,
                { ...media, timestamp: new Date().toISOString() },
              ],
            }
          : r,
      ),
    );
  }

  function removePhoto(roomId: string, uri: string) {
    setRooms((prev) =>
      prev.map((r) =>
        r.id === roomId
          ? { ...r, media: r.media.filter((m) => m.uri !== uri) }
          : r,
      ),
    );
  }

  const totalPhotos = rooms.reduce((sum, r) => sum + r.media.length, 0);

  // ── Terminer la visite ────────────────────────────────────────────────
  async function finishVisit() {
    if (totalPhotos === 0) {
      Alert.alert(
        'Aucune photo',
        'Ajoutez au moins une photo avant de terminer la visite.',
        [
          { text: 'Continuer quand même', onPress: () => saveAndFinish(false) },
          { text: 'Rester', style: 'cancel' },
        ],
      );
      return;
    }

    Alert.alert(
      'Terminer la visite',
      `Uploader ${totalPhotos} photo${totalPhotos > 1 ? 's' : ''} vers Notion ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Uploader et terminer', onPress: () => saveAndFinish(true) },
      ],
    );
  }

  async function saveAndFinish(uploadPhotos: boolean) {
    setFinishing(true);
    try {
      const config = await loadConfig();
      if (!config) {
        Alert.alert('Erreur', 'Configuration non trouvée.');
        return;
      }

      const service = new NotionService(config.notionToken, config.notionDatabaseId);
      let updatedRooms = rooms;

      // Upload des photos vers ImgBB si clé disponible
      if (uploadPhotos && config.imgbbApiKey) {
        setUploading(true);
        let photoCount = 0;
        const totalToUpload = rooms.reduce(
          (sum, r) => sum + r.media.filter((m) => m.type === 'photo').length,
          0,
        );

        const newRooms: RoomVisit[] = [];
        for (const room of rooms) {
          const newMedia: MediaItem[] = [];
          for (const media of room.media) {
            if (media.type === 'photo') {
              try {
                photoCount++;
                setUploadProgress(`Upload ${photoCount}/${totalToUpload}...`);
                const url = await uploadImageToImgBB(
                  media.uri,
                  config.imgbbApiKey,
                  `${apartment.name}_${room.name}_${photoCount}`,
                );
                newMedia.push({ ...media, notionUrl: url });
              } catch (e) {
                console.warn('Upload failed for', media.uri, e);
                newMedia.push(media); // Garder sans URL
              }
            } else {
              newMedia.push(media);
            }
          }
          newRooms.push({ ...room, media: newMedia });
        }
        updatedRooms = newRooms;
        setRooms(newRooms);
        setUploading(false);

        // Ajouter les photos à la page Notion
        setUploadProgress('Mise à jour Notion...');
        const visitDate = new Date().toLocaleDateString('fr-FR', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        });
        await service.addVisitPhotosToPage(apartment.id, updatedRooms, visitDate);
      }

      // Mettre à jour le statut → Visité
      await service.updateStatus(apartment.id, 'Visité');

      setUploadProgress('');
      setFinishing(false);

      // Aller à l'écran Dossier
      navigation.replace('Dossier', {
        apartment: { ...apartment, status: 'Visité' },
        rooms: updatedRooms,
      });
    } catch (err: any) {
      setFinishing(false);
      setUploading(false);
      setUploadProgress('');
      Alert.alert('Erreur', err.message || 'Une erreur est survenue.');
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {apartment.name}
          </Text>
          <Text style={styles.headerSubtitle}>
            {totalPhotos} photo{totalPhotos > 1 ? 's' : ''} prise{totalPhotos > 1 ? 's' : ''}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.finishBtn, finishing && styles.finishBtnDisabled]}
          onPress={finishVisit}
          disabled={finishing}
        >
          {finishing ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.finishBtnText}>Terminer</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Indicateur d'upload */}
      {uploadProgress ? (
        <View style={styles.uploadBanner}>
          <ActivityIndicator size="small" color={COLORS.primary} />
          <Text style={styles.uploadText}>{uploadProgress}</Text>
        </View>
      ) : null}

      {/* Sélecteur de pièces */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.roomTabs}
        contentContainerStyle={styles.roomTabsContent}
      >
        {rooms.map((room) => (
          <TouchableOpacity
            key={room.id}
            style={[
              styles.roomTab,
              selectedRoomId === room.id && styles.roomTabActive,
            ]}
            onPress={() => setSelectedRoomId(room.id)}
          >
            <Text style={styles.roomTabIcon}>{room.icon}</Text>
            <Text
              style={[
                styles.roomTabName,
                selectedRoomId === room.id && styles.roomTabNameActive,
              ]}
              numberOfLines={1}
            >
              {room.name}
            </Text>
            {room.media.length > 0 && (
              <View style={styles.roomTabBadge}>
                <Text style={styles.roomTabBadgeText}>{room.media.length}</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Zone photos de la pièce sélectionnée */}
      <FlatList
        data={selectedRoom.media}
        keyExtractor={(item) => item.uri}
        numColumns={3}
        contentContainerStyle={styles.photosGrid}
        ListHeaderComponent={
          <Text style={styles.roomTitle}>
            {selectedRoom.icon} {selectedRoom.name}
          </Text>
        }
        ListEmptyComponent={
          <View style={styles.emptyPhotos}>
            <Text style={styles.emptyPhotosEmoji}>📷</Text>
            <Text style={styles.emptyPhotosText}>
              Aucune photo pour cette pièce.{'\n'}Utilisez les boutons ci-dessous.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.photoWrapper}>
            <Image source={{ uri: item.uri }} style={styles.photo} />
            {item.notionUrl && (
              <View style={styles.uploadedBadge}>
                <Ionicons name="cloud-done" size={12} color="#fff" />
              </View>
            )}
            <TouchableOpacity
              style={styles.removeBtn}
              onPress={() => removePhoto(selectedRoomId, item.uri)}
            >
              <Ionicons name="close-circle" size={20} color="rgba(255,255,255,0.9)" />
            </TouchableOpacity>
          </View>
        )}
        showsVerticalScrollIndicator={false}
      />

      {/* Boutons photo */}
      <View style={styles.cameraActions}>
        <TouchableOpacity style={styles.galleryBtn} onPress={pickFromGallery}>
          <Ionicons name="images-outline" size={22} color={COLORS.primary} />
          <Text style={styles.galleryBtnText}>Galerie</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.cameraBtn} onPress={takePhoto}>
          <Ionicons name="camera" size={28} color="#fff" />
        </TouchableOpacity>

        <View style={styles.spacer} />
      </View>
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
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 12,
  },
  backBtn: {
    padding: 4,
  },
  headerCenter: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  headerSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  finishBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    minWidth: 80,
    alignItems: 'center',
  },
  finishBtnDisabled: {
    opacity: 0.7,
  },
  finishBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  uploadBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.primary + '15',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.primary + '30',
  },
  uploadText: {
    fontSize: 13,
    color: COLORS.primary,
    fontWeight: '600',
  },
  roomTabs: {
    flexGrow: 0,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  roomTabsContent: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  roomTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: COLORS.background,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    gap: 5,
  },
  roomTabActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  roomTabIcon: {
    fontSize: 14,
  },
  roomTabName: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    maxWidth: 80,
  },
  roomTabNameActive: {
    color: '#fff',
  },
  roomTabBadge: {
    backgroundColor: COLORS.warning,
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  roomTabBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#fff',
  },
  photosGrid: {
    padding: 16,
    paddingBottom: 100,
  },
  roomTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 16,
  },
  emptyPhotos: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyPhotosEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyPhotosText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  photoWrapper: {
    width: PHOTO_SIZE,
    height: PHOTO_SIZE,
    margin: 4,
    borderRadius: 10,
    overflow: 'hidden',
    position: 'relative',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  uploadedBadge: {
    position: 'absolute',
    bottom: 5,
    left: 5,
    backgroundColor: COLORS.success,
    borderRadius: 8,
    padding: 3,
  },
  removeBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
  },
  cameraActions: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 40,
    paddingVertical: 20,
    paddingBottom: 32,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  galleryBtn: {
    alignItems: 'center',
    gap: 4,
  },
  galleryBtnText: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
  },
  cameraBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 6,
  },
  spacer: {
    width: 60,
  },
});
