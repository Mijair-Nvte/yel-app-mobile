// src/utils/blog.ts
import { Alert } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { BlogPost } from '@/services/blog/blog.service';

export const formatPostDate = (dateString: string): string => {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
};

/** Abre el artículo dentro de la app. */
export const openBlogPost = async (post: BlogPost): Promise<void> => {
  try {
    await WebBrowser.openBrowserAsync(post.url, {
      controlsColor: '#000000',
      toolbarColor: '#FFFFFF',
      dismissButtonStyle: 'close',
      enableBarCollapsing: true,
      showTitle: true,
    });
  } catch {
    Alert.alert('Error', 'No pudimos abrir el artículo. Intenta de nuevo.');
  }
};
