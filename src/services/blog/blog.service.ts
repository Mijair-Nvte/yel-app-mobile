// src/services/blog/blog.service.ts
import axios from 'axios';

const BLOG_BASE_URL = process.env.EXPO_PUBLIC_BLOG_URL ?? 'https://kennethchavarria.com';

// Cliente propio para WordPress: NO usa `api` para no enviar el token de la app a un sitio externo
const wpClient = axios.create({
  baseURL: `${BLOG_BASE_URL}/wp-json/wp/v2`,
  timeout: 15000,
  headers: { Accept: 'application/json' },
});

// ---------- Tipos de la respuesta de WordPress (solo lo que usamos) ----------

interface WpRendered {
  rendered: string;
}

interface WpMediaSize {
  source_url: string;
}

interface WpMedia {
  source_url?: string;
  media_details?: {
    sizes?: Record<string, WpMediaSize | undefined>;
  };
}

interface WpTerm {
  id: number;
  name: string;
  taxonomy: string;
}

interface WpPost {
  id: number;
  slug: string;
  date: string;
  link: string;
  title: WpRendered;
  excerpt: WpRendered;
  _embedded?: {
    'wp:featuredmedia'?: WpMedia[];
    'wp:term'?: WpTerm[][];
  };
}

// ---------- Tipos limpios que usa la app ----------

export interface BlogPost {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  url: string;
  imageUrl: string | null;
  category: string | null;
}

export interface BlogPage {
  posts: BlogPost[];
  page: number;
  totalPages: number;
}

// ---------- Utilidades: WordPress manda títulos y resúmenes con HTML y entidades ----------

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  hellip: '…',
  ndash: '–',
  mdash: '—',
  lsquo: '‘',
  rsquo: '’',
  ldquo: '“',
  rdquo: '”',
  iexcl: '¡',
  iquest: '¿',
};

const decodeEntities = (text: string): string =>
  text.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match: string, code: string) => {
    if (code.startsWith('#')) {
      const isHex = code[1]?.toLowerCase() === 'x';
      const value = isHex ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isNaN(value) ? match : String.fromCodePoint(value);
    }
    return NAMED_ENTITIES[code.toLowerCase()] ?? match;
  });

const stripHtml = (html: string): string =>
  decodeEntities(html.replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();

const getImageUrl = (post: WpPost): string | null => {
  const media = post._embedded?.['wp:featuredmedia']?.[0];
  if (!media) return null;

  const sizes = media.media_details?.sizes;
  return (
    sizes?.medium_large?.source_url ??
    sizes?.large?.source_url ??
    media.source_url ??
    null
  );
};

const IGNORED_CATEGORIES = ['uncategorized', 'sin categoría', 'sin categoria'];

const getCategory = (post: WpPost): string | null => {
  const categories = post._embedded?.['wp:term']?.[0] ?? [];
  const category = categories.find(
    (term) => term.taxonomy === 'category' && !IGNORED_CATEGORIES.includes(term.name.toLowerCase())
  );
  return category ? decodeEntities(category.name) : null;
};

const toBlogPost = (post: WpPost): BlogPost => ({
  id: post.id,
  slug: post.slug,
  title: stripHtml(post.title.rendered),
  // WordPress termina el resumen con "[…]": lo cambiamos por "…"
  excerpt: stripHtml(post.excerpt.rendered).replace(/\s*\[…\]\s*$/, '…'),
  date: post.date,
  url: post.link,
  imageUrl: getImageUrl(post),
  category: getCategory(post),
});

// ---------- Servicio ----------

export const blogService = {
  getPosts: async (page = 1, perPage = 10): Promise<BlogPage> => {
    const response = await wpClient.get<WpPost[]>('/posts', {
      params: {
        page,
        per_page: perPage,
        _embed: 'wp:featuredmedia,wp:term',
      },
    });

    const totalPages = Number(response.headers['x-wp-totalpages'] ?? 1) || 1;

    return {
      posts: response.data.map(toBlogPost),
      page,
      totalPages,
    };
  },
};
