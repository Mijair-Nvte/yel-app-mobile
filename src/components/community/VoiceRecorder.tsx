// src/components/community/VoiceRecorder.tsx
import React, { useCallback, useEffect, useRef } from 'react';
import { Alert, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  RecordingOptions,
  RecordingPresets,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { LocalFile } from '@/services/community/community.service';
import { clock } from '@/utils/community';

// Debe coincidir con CommunityMediaService en el backend
const MAX_SECONDS = 600;

const KEEP_AWAKE_TAG = 'voice-recorder';

// M4A (AAC) mono en calidad de voz: cerca de medio MB por minuto
const VOICE: RecordingOptions = {
  ...RecordingPresets.HIGH_QUALITY,
  numberOfChannels: 1,
  bitRate: 64000,
  web: { mimeType: 'audio/mp4', bitsPerSecond: 64000 },
};

/** Barra de grabación: empieza a grabar al mostrarse. El permiso se pide antes. */
export function VoiceRecorder({
  onFinish,
  onCancel,
}: {
  onFinish: (audio: LocalFile) => void;
  onCancel: () => void;
}) {
  const recorder = useAudioRecorder(VOICE);
  const { durationMillis } = useAudioRecorderState(recorder, 200);
  const isClosingRef = useRef(false);
  const seconds = durationMillis / 1000;

  // Si la pantalla se apaga, el teléfono corta la grabación. Si esto falla, se graba igual
  useEffect(() => {
    activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(() => {});
    return () => {
      deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => {});
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    const start = async () => {
      try {
        await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
        await recorder.prepareToRecordAsync();
        if (isMounted) recorder.record();
      } catch {
        if (!isMounted) return;
        Alert.alert('Audio', 'No pudimos empezar a grabar. Intenta de nuevo.');
        onCancel();
      }
    };
    void start();

    return () => {
      isMounted = false;
      // Sin esto, el iPhone seguiría en modo grabación y los audios sonarían muy bajo
      setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true }).catch(() => {});
    };
    // Solo al abrir la barra: `onCancel` cambia en cada render de la pantalla
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recorder]);

  const finish = useCallback(
    async (recordedSeconds: number) => {
      if (isClosingRef.current) return;
      isClosingRef.current = true;

      try {
        await recorder.stop();
        if (!recorder.uri) throw new Error('empty_recording');
        onFinish({
          uri: recorder.uri,
          mimeType: 'audio/mp4',
          fileName: 'audio.m4a',
          durationSeconds: Math.min(MAX_SECONDS, Math.max(1, Math.round(recordedSeconds))),
        });
      } catch {
        Alert.alert('Audio', 'No se guardó la grabación. Intenta de nuevo.');
        onCancel();
      }
    },
    [recorder, onFinish, onCancel]
  );

  useEffect(() => {
    if (seconds >= MAX_SECONDS) void finish(MAX_SECONDS);
  }, [seconds, finish]);

  const cancel = async () => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;
    await recorder.stop().catch(() => {});
    onCancel();
  };

  return (
    <View className="flex-row items-center">
      <TouchableOpacity
        onPress={cancel}
        accessibilityLabel="Descartar grabación"
        className="h-11 w-11 items-center justify-center rounded-full bg-humo"
      >
        <Ionicons name="trash-outline" size={20} color="#DC2626" />
      </TouchableOpacity>

      <View className="mx-2 h-11 flex-1 flex-row items-center rounded-full bg-humo px-4">
        <View className="mr-2.5 h-2.5 w-2.5 rounded-full bg-red-600" />
        <Text className="flex-1 text-[15px] font-bold text-negro">Grabando</Text>
        <Text className="text-sm font-semibold text-gris" style={{ fontVariant: ['tabular-nums'] }}>
          {clock(seconds)} / {clock(MAX_SECONDS)}
        </Text>
      </View>

      <TouchableOpacity
        onPress={() => finish(seconds)}
        // Un toque accidental no deja una grabación vacía
        disabled={seconds < 1}
        accessibilityLabel="Terminar grabación"
        className={`h-11 w-11 items-center justify-center rounded-full ${seconds < 1 ? 'bg-niebla' : 'bg-primario'}`}
      >
        <Ionicons name="checkmark" size={22} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
}
