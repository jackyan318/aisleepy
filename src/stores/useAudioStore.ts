import { create } from "zustand";

interface AudioState {
  // Playback state
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  buffered: number;

  // Volume state
  volume: number;
  isMuted: boolean;
  backgroundMusicVolume: number;

  // Sleep timer
  sleepTimerMinutes: number | null;
  sleepTimerRemaining: number | null;

  // Actions
  play: () => void;
  pause: () => void;
  toggle: () => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
  setBuffered: (buffered: number) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  setBackgroundMusicVolume: (volume: number) => void;
  setSleepTimer: (minutes: number | null) => void;
  decrementSleepTimer: () => void;
  reset: () => void;
}

const initialState = {
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  buffered: 0,
  volume: 0.8,
  isMuted: false,
  backgroundMusicVolume: 0.3,
  sleepTimerMinutes: null,
  sleepTimerRemaining: null,
};

export const useAudioStore = create<AudioState>((set) => ({
  ...initialState,

  play: () => set({ isPlaying: true }),
  pause: () => set({ isPlaying: false }),
  toggle: () => set((state) => ({ isPlaying: !state.isPlaying })),

  setCurrentTime: (currentTime) => set({ currentTime }),
  setDuration: (duration) => set({ duration }),
  setBuffered: (buffered) => set({ buffered }),

  setVolume: (volume) => set({ volume, isMuted: volume === 0 }),
  toggleMute: () =>
    set((state) => ({
      isMuted: !state.isMuted,
    })),

  setBackgroundMusicVolume: (backgroundMusicVolume) =>
    set({ backgroundMusicVolume }),

  setSleepTimer: (minutes) =>
    set({
      sleepTimerMinutes: minutes,
      sleepTimerRemaining: minutes ? minutes * 60 : null,
    }),

  decrementSleepTimer: () =>
    set((state) => {
      if (state.sleepTimerRemaining === null) return state;
      const newRemaining = state.sleepTimerRemaining - 1;
      if (newRemaining <= 0) {
        return {
          sleepTimerRemaining: null,
          sleepTimerMinutes: null,
          isPlaying: false,
        };
      }
      return { sleepTimerRemaining: newRemaining };
    }),

  reset: () => set(initialState),
}));
