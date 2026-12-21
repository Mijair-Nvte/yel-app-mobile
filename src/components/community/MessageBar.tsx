// src/components/community/MessageBar.tsx
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { requestRecordingPermissionsAsync } from 'expo-audio';
import * as ImagePicker from 'expo-image-picker';
import { LocalFile } from '@/services/community/community.service';
import { useActiveAudio } from '@/store/useActiveAudio';
import { getCommunityError } from '@/utils/community';
import { AudioPlayer } from './AudioPlayer';
import { VoiceRecorder } from './VoiceRecorder';
import { Brand } from '@/constants/theme';

// Deben coincidir con CommunityMediaService en el backend
const MAX_PHOTOS = 10;
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const pickPhotos = async (limit: number): Promise<LocalFile[]> => {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: true,
    orderedSelection: true,
    selectionLimit: limit,
    quality: 0.8,
    // El iPhone guarda en HEIC; así entrega las fotos en JPG
    preferredAssetRepresentationMode: ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible,
  });
  if (result.canceled) return [];

  const photos = result.assets.map((asset) => ({
    uri: asset.uri,
    mimeType: asset.mimeType ?? 'image/jpeg',
    fileName: asset.fileName ?? 'foto.jpg',
  }));
  const valid = photos.filter((photo) => PHOTO_TYPES.includes(photo.mimeType));
  if (valid.length < photos.length) Alert.alert('Fotos', 'Solo se pueden subir fotos JPG, PNG o WebP.');
  return valid.slice(0, limit);
};

const canUseMicrophone = async (): Promise<boolean> => {
  const { granted, canAskAgain } = await requestRecordingPermissionsAsync();
  if (!granted) {
    Alert.alert(
      'Micrófono',
      'Necesitamos permiso para usar el micrófono y grabar tu audio.',
      canAskAgain
        ? undefined
        : [{ text: 'Ahora no', style: 'cancel' }, { text: 'Abrir Ajustes', onPress: () => Linking.openSettings() }]
    );
  }
  return granted;
};

/** Barra inferior para publicar o comentar, como en un chat. Si el envío falla, conserva lo escrito. */
export function MessageBar({
  placeholder,
  maxLength,
  allowMedia = false,
  replyingTo,
  onCancelReply,
  onSend,
}: {
  placeholder: string;
  maxLength: number;
  /** Fotos y un audio */
  allowMedia?: boolean;
  replyingTo?: string;
  onCancelReply?: () => void;
  onSend: (body: string, files: LocalFile[]) => Promise<void>;
}) {
  const [body, setBody] = useState('');
  const [photos, setPhotos] = useState<LocalFile[]>([]);
  const [audio, setAudio] = useState<LocalFile | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  // Al tocar "Responder" se abre el teclado. La espera es por la animación al llegar desde el muro
  useEffect(() => {
    if (!replyingTo) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 350);
    return () => clearTimeout(timer);
  }, [replyingTo]);

  const canSend = !isSending && (body.trim().length > 0 || photos.length > 0 || audio !== null);

  const addPhotos = async () => {
    try {
      const picked = await pickPhotos(MAX_PHOTOS - photos.length);
      setPhotos((prev) => [...prev, ...picked]);
    } catch {
      Alert.alert('Fotos', 'No pudimos abrir tus fotos. Intenta de nuevo.');
    }
  };

  const startRecording = async () => {
    try {
      if (!(await canUseMicrophone())) return;
      useActiveAudio.getState().setActive(null); // Que no se grabe lo que está sonando
      setIsRecording(true);
    } catch {
      Alert.alert('Audio', 'No pudimos usar el micrófono. Intenta de nuevo.');
    }
  };

  const send = async () => {
    setIsSending(true);
    try {
      await onSend(body.trim(), audio ? [audio, ...photos] : photos);
      setBody('');
      setPhotos([]);
      setAudio(null);
    } catch (err: unknown) {
      Alert.alert('No se envió', getCommunityError(err, 'Revisa tu conexión e intenta de nuevo.'));
    } finally {
      setIsSending(false);
    }
  };

  return (
    <View className="border-t border-niebla bg-blanco px-4 pb-2 pt-2">
      {replyingTo && (
        <View className="mb-2 flex-row items-center">
          <Text className="flex-1 text-xs font-semibold text-gris" numberOfLines={1}>
            Respondiendo a <Text className="font-bold text-negro">{replyingTo}</Text>
          </Text>
          <TouchableOpacity onPress={onCancelReply} accessibilityLabel="Cancelar respuesta" hitSlop={12}>
            <Ionicons name="close" size={18} color="#8C8C8C" />
          </TouchableOpacity>
        </View>
      )}

      {photos.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-2" keyboardShouldPersistTaps="handled">
          {photos.map((photo) => (
            <View key={photo.uri} className="mr-2 pr-1.5 pt-1.5">
              <Image source={{ uri: photo.uri }} style={{ width: 64, height: 64, borderRadius: 12 }} contentFit="cover" />
              <TouchableOpacity
                onPress={() => setPhotos((prev) => prev.filter((other) => other !== photo))}
                disabled={isSending}
                accessibilityLabel="Quitar foto"
                hitSlop={8}
                className="absolute right-0 top-0 h-6 w-6 items-center justify-center rounded-full bg-primario"
              >
                <Ionicons name="close" size={14} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      )}

      {audio && (
        <View className="mb-2 flex-row items-center">
          <View className="flex-1">
            <AudioPlayer uri={audio.uri} durationSeconds={audio.durationSeconds ?? null} />
          </View>
          <TouchableOpacity
            onPress={() => setAudio(null)}
            disabled={isSending}
            accessibilityLabel="Quitar audio"
            className="ml-2 h-11 w-11 items-center justify-center rounded-full bg-humo"
          >
            <Ionicons name="trash-outline" size={18} color="#DC2626" />
          </TouchableOpacity>
        </View>
      )}

      {isRecording ? (
        <VoiceRecorder
          onFinish={(recorded) => {
            setAudio(recorded);
            setIsRecording(false);
          }}
          onCancel={() => setIsRecording(false)}
        />
      ) : (
        <View className="flex-row items-end">
          {allowMedia && (
            <TouchableOpacity
              onPress={addPhotos}
              disabled={isSending || photos.length >= MAX_PHOTOS}
              accessibilityLabel="Agregar fotos"
              className="mr-2 h-11 w-11 items-center justify-center rounded-full bg-humo"
            >
              <Ionicons name="image-outline" size={20} color="#000000" />
            </TouchableOpacity>
          )}
          {allowMedia && (
            <TouchableOpacity
              onPress={startRecording}
              disabled={isSending || audio !== null}
              accessibilityLabel="Grabar audio"
              className={`mr-2 h-11 w-11 items-center justify-center rounded-full bg-humo ${audio ? 'opacity-40' : ''}`}
            >
              <Ionicons name="mic-outline" size={20} color="#000000" />
            </TouchableOpacity>
          )}

          <TextInput
            ref={inputRef}
            value={body}
            onChangeText={setBody}
            placeholder={placeholder}
            placeholderTextColor="#8C8C8C"
            selectionColor={Brand.primary}
            accessibilityLabel={placeholder}
            multiline
            maxLength={maxLength}
            editable={!isSending}
            className="max-h-32 min-h-[44px] flex-1 rounded-3xl bg-humo px-4 font-medium text-negro"
            style={{ fontSize: 15, paddingTop: 12, paddingBottom: 12 }}
          />

          <TouchableOpacity
            onPress={send}
            disabled={!canSend}
            accessibilityLabel="Enviar"
            className={`ml-2 h-11 w-11 items-center justify-center rounded-full ${canSend || isSending ? 'bg-primario' : 'bg-niebla'}`}
          >
            {isSending ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Ionicons name="arrow-up" size={20} color="#FFFFFF" />
            )}
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}
