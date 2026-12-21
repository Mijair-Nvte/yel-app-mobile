// src/services/resources/resource.service.ts
import { api } from '@/services/api';

export interface ResourceFolder {
  uid: string;
  name: string;
  folders_count: number;
  documents_count: number;
}

export interface ResourceDocument {
  uid: string;
  title: string;
  description: string | null;
  mime_type: string | null;
  file_size: number | null;
}

export interface ResourceContent {
  folders: ResourceFolder[];
  documents: ResourceDocument[];
}

export const resourceService = {
  // Carpetas compartidas con YEL Academy
  getSharedFolders: async (companyUid: string): Promise<ResourceFolder[]> => {
    const response = await api.get<{ data: ResourceFolder[] }>(`/academy/companies/${companyUid}/resources`);
    return response.data.data;
  },

  getFolder: async (companyUid: string, folderUid: string): Promise<ResourceContent> => {
    const response = await api.get<{ data: ResourceContent }>(
      `/academy/companies/${companyUid}/resources/folders/${folderUid}`
    );
    return response.data.data;
  },

  // El enlace caduca: se pide justo antes de abrir el archivo, no se guarda
  getDocumentUrl: async (companyUid: string, documentUid: string): Promise<string> => {
    const response = await api.get<{ data: { url: string } }>(
      `/academy/companies/${companyUid}/resources/documents/${documentUid}/link`
    );
    return response.data.data.url;
  },
};
