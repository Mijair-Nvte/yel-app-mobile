// src/store/useActiveAudio.ts
import { create } from 'zustand';

/** Qué reproductor está sonando. Al activar uno, el anterior se detiene. */
interface ActiveAudioState {
  activeId: string | null;
  setActive: (id: string | null) => void;
}

export const useActiveAudio = create<ActiveAudioState>((set) => ({
  activeId: null,
  setActive: (activeId) => set({ activeId }),
}));
