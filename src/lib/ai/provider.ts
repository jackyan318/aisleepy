import type { AIProvider, AIProviderType, GenerateStoryParams } from "./types";
import { grokProvider } from "./grok";
import { openaiProvider } from "./openai";
import { claudeProvider } from "./claude";

// Default provider from environment or 'grok'
const DEFAULT_PROVIDER: AIProviderType = (process.env.AI_DEFAULT_PROVIDER as AIProviderType) || 'grok';

// Provider order for fallback
const PROVIDER_ORDER: AIProviderType[] = ['grok', 'openai', 'claude'];

// Provider instances map
const providers: Record<AIProviderType, AIProvider> = {
  grok: grokProvider,
  openai: openaiProvider,
  claudeProvider,
} as Record<AIProviderType, AIProvider>;

// Fix: correct the key
providers.claude = claudeProvider;

/**
 * Get a specific AI provider by name
 */
export function getProvider(name: AIProviderType): AIProvider {
  return providers[name];
}

/**
 * Get the default AI provider
 */
export function getDefaultProvider(): AIProvider {
  return providers[DEFAULT_PROVIDER] || grokProvider;
}

/**
 * Get the first available provider from the fallback list
 */
export function getAvailableProvider(): AIProvider {
  // Try default provider first
  const defaultProvider = getDefaultProvider();
  if (defaultProvider.isAvailable()) {
    return defaultProvider;
  }

  // Try other providers in order
  for (const providerName of PROVIDER_ORDER) {
    const provider = providers[providerName];
    if (provider.isAvailable()) {
      console.log(`Using fallback provider: ${providerName}`);
      return provider;
    }
  }

  // Return grok provider as final fallback (it has mock stories)
  console.log('No API keys configured, using mock stories');
  return grokProvider;
}

/**
 * Generate a story using the best available provider
 */
export async function generateStory(params: GenerateStoryParams): Promise<string> {
  const provider = getAvailableProvider();
  return provider.generateStory(params);
}

/**
 * Generate a story with fallback to other providers on failure
 */
export async function generateStoryWithFallback(params: GenerateStoryParams): Promise<string> {
  const triedProviders: AIProviderType[] = [];

  for (const providerName of PROVIDER_ORDER) {
    const provider = providers[providerName];

    if (!provider.isAvailable()) {
      continue;
    }

    triedProviders.push(providerName);

    try {
      return await provider.generateStory(params);
    } catch (error) {
      console.error(`Provider ${providerName} failed:`, error);
      continue;
    }
  }

  // All providers failed, use grok's mock stories as final fallback
  console.log('All providers failed, using mock stories');
  return grokProvider.generateStory(params);
}

/**
 * Get status of all providers
 */
export function getProviderStatus(): Array<{ name: string; available: boolean }> {
  return PROVIDER_ORDER.map(name => ({
    name,
    available: providers[name].isAvailable(),
  }));
}

// Re-export types and providers
export * from './types';
export { grokProvider } from './grok';
export { openaiProvider } from './openai';
export { claudeProvider } from './claude';
