// src/hooks/community/useContentActions.ts
import { useState } from 'react';
import { Alert } from 'react-native';
import { communityService, ContentType } from '@/services/community/community.service';
import { getCommunityError, REPORT_REASONS } from '@/utils/community';
import { SheetOption } from '@/components/community/ActionSheet';

export interface ContentTarget {
  type: ContentType;
  uid: string;
  authorName: string;
  isMine: boolean;
  canDelete: boolean;
}

/** Contenido con "me gusta". El cambio se ve al instante y se deshace si el servidor lo rechaza. */
export const toggleLike = async (
  type: ContentType,
  item: { uid: string; liked: boolean; likes_count: number },
  patch: (uid: string, changes: { liked: boolean; likes_count: number }) => void
): Promise<void> => {
  const liked = !item.liked;
  patch(item.uid, { liked, likes_count: Math.max(0, item.likes_count + (liked ? 1 : -1)) });
  try {
    patch(item.uid, await communityService.setLike(type, item.uid, liked));
  } catch {
    patch(item.uid, { liked: item.liked, likes_count: item.likes_count });
  }
};

/** Menú "···" de publicaciones y comentarios: eliminar, reportar y bloquear. */
export const useContentActions = (callbacks: {
  onDeleted: (target: ContentTarget) => void;
  onBlocked: (target: ContentTarget) => void;
}) => {
  const [target, setTarget] = useState<ContentTarget | null>(null);
  const [step, setStep] = useState<'menu' | 'delete' | 'report' | 'block'>('menu');

  const close = () => setTarget(null);

  const open = (next: ContentTarget) => {
    setStep('menu');
    setTarget(next);
  };

  const run = async (action: () => Promise<void>, onSuccess: () => void) => {
    close();
    try {
      await action();
      onSuccess();
    } catch (err: unknown) {
      Alert.alert('Comunidad', getCommunityError(err, 'No se pudo completar. Intenta de nuevo.'));
    }
  };

  const getSheet = (): { title: string; message?: string; options: SheetOption[] } | null => {
    if (!target) return null;
    const { type, uid, authorName } = target;
    const noun = type === 'posts' ? 'publicación' : 'comentario';

    if (step === 'delete') {
      return {
        title: type === 'posts' ? '¿Eliminar esta publicación?' : '¿Eliminar este comentario?',
        message: 'Se borra para todos y no se puede deshacer.',
        options: [
          {
            label: 'Eliminar',
            icon: 'trash-outline',
            destructive: true,
            onPress: () => run(() => communityService.remove(type, uid), () => callbacks.onDeleted(target)),
          },
        ],
      };
    }

    if (step === 'report') {
      return {
        title: '¿Por qué lo reportas?',
        message: 'El equipo lo revisará. No se le avisa a quien lo escribió.',
        options: REPORT_REASONS.map(({ value, label }) => ({
          label,
          onPress: () =>
            run(
              () => communityService.report(type, uid, value),
              () => Alert.alert('Gracias por avisar', 'Vamos a revisar este contenido.')
            ),
        })),
      };
    }

    if (step === 'block') {
      return {
        title: `¿Bloquear a ${authorName}?`,
        message: 'Dejarás de ver lo que publique y comente. Puedes desbloquear desde la información del grupo.',
        options: [
          {
            label: 'Bloquear',
            icon: 'ban-outline',
            destructive: true,
            onPress: () => run(() => communityService.blockAuthor(type, uid), () => callbacks.onBlocked(target)),
          },
        ],
      };
    }

    const options: SheetOption[] = [];
    if (!target.isMine) {
      options.push(
        { label: `Reportar ${noun}`, icon: 'flag-outline', onPress: () => setStep('report') },
        { label: `Bloquear a ${authorName}`, icon: 'ban-outline', onPress: () => setStep('block') }
      );
    }
    if (target.canDelete) {
      options.push({
        label: `Eliminar ${noun}`,
        icon: 'trash-outline',
        destructive: true,
        onPress: () => setStep('delete'),
      });
    }
    return { title: 'Opciones', options };
  };

  return { open, close, sheet: getSheet() };
};
