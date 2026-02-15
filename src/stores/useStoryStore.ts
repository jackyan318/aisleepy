import { create } from "zustand";
import type { Story, MoodType } from "@/types";

interface StoryState {
  currentStory: Story | null;
  stories: Story[];
  selectedMood: MoodType;
  moodDetail: string;
  duration: number;
  isGenerating: boolean;
  error: string | null;

  setSelectedMood: (mood: MoodType) => void;
  setMoodDetail: (detail: string) => void;
  setDuration: (duration: number) => void;
  setCurrentStory: (story: Story | null) => void;
  setGenerating: (isGenerating: boolean) => void;
  setError: (error: string | null) => void;
  addStory: (story: Story) => void;
  reset: () => void;
}

const initialState = {
  currentStory: null,
  stories: [],
  selectedMood: "relaxed" as MoodType,
  moodDetail: "",
  duration: 10,
  isGenerating: false,
  error: null,
};

export const useStoryStore = create<StoryState>((set) => ({
  ...initialState,

  setSelectedMood: (mood) => set({ selectedMood: mood }),
  setMoodDetail: (moodDetail) => set({ moodDetail }),
  setDuration: (duration) => set({ duration }),
  setCurrentStory: (story) => set({ currentStory: story }),
  setGenerating: (isGenerating) => set({ isGenerating }),
  setError: (error) => set({ error }),
  addStory: (story) =>
    set((state) => ({
      stories: [story, ...state.stories],
      currentStory: story,
    })),
  reset: () => set(initialState),
}));
