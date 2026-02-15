// AI Provider types and interfaces

export interface GenerateStoryParams {
  mood: string;
  moodDetail?: string;
  duration: number;
  language?: string;
}

export interface AIProvider {
  name: string;
  generateStory(params: GenerateStoryParams): Promise<string>;
  isAvailable(): boolean;
}

export interface AIConfig {
  provider: 'grok' | 'openai' | 'claude';
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

export type AIProviderType = 'grok' | 'openai' | 'claude';

// Provider status for monitoring
export interface ProviderStatus {
  name: string;
  available: boolean;
  lastUsed?: Date;
  errorCount: number;
}
