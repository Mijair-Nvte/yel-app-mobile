// src/components/community/AudioPlayer.tsx
import React, { useEffect, useId, useState } from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useActiveAudio } from '@/store/useActiveAudio';
import { clock } from '@/utils/community';

const SPEEDS = [1, 1.5, 2];
const SKIP_SECONDS = 10;

/**
 * Reproductor de un audio. No carga nada hasta tocar "reproducir", para que un muro
 * con muchos audios siga ligero, y solo suena uno a la vez.
 */
export function AudioPlayer({ uri, durationSeconds }: { uri: string; durationSeconds: number | null }) {
  const id = useId();
  const isActive = useActiveAudio((state) => state.activeId === id);
  const setActive = useActiveAudio((state) => state.setActive);
  const [hasError, setHasError] = useState(false);

  if (isActive) {
    return (
      <PlayingAudio
        uri={uri}
        durationSeconds={durationSeconds}
        onFinish={() => setActive(null)}
        onError={() => {
          setHasError(true);
          setActive(null);
        }}
      />
    );
  }

  return (
    <Controls
      duration={durationSeconds ?? 0}
      hasError={hasError}
      onToggle={() => {
        setHasError(false);
        setActive(id);
      }}
    />
  );
}

function PlayingAudio({
  uri,
  durationSeconds,
  onFinish,
  onError,
}: {
  uri: string;
  durationSeconds: number | null;
  onFinish: () => void;
  onError: () => void;
}) {
  // El enlace temporal cambia al actualizar el muro: se conserva el primero para no cortar el audio
  const [source] = useState(uri);
  const player = useAudioPlayer(source, { updateInterval: 250 });
  const status = useAudioPlayerStatus(player);
  const [speed, setSpeed] = useState(SPEEDS[0]);

  useEffect(() => {
    let isMounted = true;
    // Suena aunque el iPhone esté en silencio, y por la bocina después de haber grabado
    setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false, interruptionMode: 'doNotMix' })
      .catch(() => {})
      .finally(() => {
        if (isMounted) player.play();
      });
    return () => {
      isMounted = false;
    };
  }, [player]);

  useEffect(() => {
    if (status.error) onError();
    else if (status.didJustFinish) onFinish();
  }, [status.error, status.didJustFinish, onError, onFinish]);

  const duration = status.duration > 0 && Number.isFinite(status.duration) ? status.duration : (durationSeconds ?? 0);

  return (
    <Controls
      duration={duration}
      position={status.currentTime}
      isPlaying={status.playing}
      isLoading={!status.isLoaded}
      speed={speed}
      onToggle={() => (status.playing ? player.pause() : player.play())}
      onSeek={(seconds) => void player.seekTo(Math.min(Math.max(seconds, 0), duration))}
      onChangeSpeed={() => {
        const next = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
        player.setPlaybackRate(next);
        setSpeed(next);
      }}
    />
  );
}

function Controls({
  duration,
  position = 0,
  isPlaying = false,
  isLoading = false,
  hasError = false,
  speed,
  onToggle,
  onSeek,
  onChangeSpeed,
}: {
  duration: number;
  position?: number;
  isPlaying?: boolean;
  isLoading?: boolean;
  hasError?: boolean;
  speed?: number;
  onToggle: () => void;
  onSeek?: (seconds: number) => void;
  onChangeSpeed?: () => void;
}) {
  const [barWidth, setBarWidth] = useState(0);
  const progress = duration > 0 ? Math.min(position / duration, 1) : 0;

  return (
    <View className="flex-row items-center rounded-2xl bg-humo p-3">
      <TouchableOpacity
        onPress={onToggle}
        disabled={isLoading}
        activeOpacity={0.85}
        accessibilityLabel={isPlaying ? 'Pausar audio' : 'Reproducir audio'}
        className="h-11 w-11 items-center justify-center rounded-full bg-primario"
      >
        {isLoading ? (
          <ActivityIndicator size="small" color="#FFFFFF" />
        ) : (
          <Ionicons
            name={isPlaying ? 'pause' : 'play'}
            size={20}
            color="#FFFFFF"
            style={{ marginLeft: isPlaying ? 0 : 2 }}
          />
        )}
      </TouchableOpacity>

      <View className="ml-3 flex-1">
        <View
          onLayout={(event) => setBarWidth(event.nativeEvent.layout.width)}
          // Toque directo y no Pressable: en web, onPress no dice en qué punto se tocó
          onStartShouldSetResponder={() => onSeek !== undefined}
          onResponderRelease={({ nativeEvent }) =>
            barWidth > 0 && onSeek?.((nativeEvent.locationX / barWidth) * duration)
          }
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel="Avance del audio"
          accessibilityValue={{ text: `${clock(position)} de ${clock(duration)}` }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(event) =>
            onSeek?.(position + (event.nativeEvent.actionName === 'increment' ? SKIP_SECONDS : -SKIP_SECONDS))
          }
          className="h-7 justify-center"
        >
          {/* Sin toques: así la posición se mide siempre sobre la barra completa */}
          <View pointerEvents="none" className="h-1.5 overflow-hidden rounded-full bg-[#D4D4D4]">
            <View className="h-full rounded-full bg-primario" style={{ width: `${progress * 100}%` }} />
          </View>
        </View>
        <Text className="text-xs font-semibold text-gris">
          {hasError
            ? 'No se pudo reproducir. Actualiza e intenta de nuevo.'
            : position > 0
              ? `${clock(position)} / ${clock(duration)}`
              : clock(duration)}
        </Text>
      </View>

      {speed !== undefined && (
        <TouchableOpacity
          onPress={onChangeSpeed}
          accessibilityLabel={`Velocidad ${speed}x`}
          className="ml-3 h-9 min-w-[44px] items-center justify-center rounded-full bg-blanco px-2"
        >
          <Text className="text-xs font-extrabold text-negro">{speed}x</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
