// User types
export interface User {
  id: string;
  email: string;
  name?: string | null;
  image?: string | null;
}

// Subscription types
export type PlanType = "FREE" | "PREMIUM" | "PRO";
export type SubStatus = "ACTIVE" | "CANCELED" | "EXPIRED" | "PENDING";

export interface Subscription {
  id: string;
  userId: string;
  planType: PlanType;
  status: SubStatus;
  startDate: Date;
  endDate?: Date | null;
}

// Story types
export interface Story {
  id: string;
  userId: string;
  mood: string;
  moodDetail?: string | null;
  content: string;
  audioUrl?: string | null;
  duration: number;
  createdAt: Date;
}

// User Preferences types
export interface UserPreferences {
  id: string;
  userId: string;
  preferredVoice?: string | null;
  preferredDuration: number;
  autoPlay: boolean;
}

// Mood types
export type MoodType =
  | "relaxed"
  | "anxious"
  | "sad"
  | "happy"
  | "stressed"
  | "neutral"
  | "custom";

export interface MoodOption {
  id: MoodType;
  label: string;
  emoji: string;
  description: string;
}

// API Request/Response types
export interface GenerateStoryRequest {
  mood: string;
  moodDetail?: string;
  duration: number;
}

export interface GenerateStoryResponse {
  success: boolean;
  story?: Story;
  error?: string;
}

// Audio Player types
export interface AudioState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
}

// Auth types
export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}
