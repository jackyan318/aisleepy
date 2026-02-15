import Anthropic from '@anthropic-ai/sdk';
import type { AIProvider, GenerateStoryParams } from "./types";
import { getSystemPrompt, getUserPrompt } from "./prompts";

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

export class ClaudeProvider implements AIProvider {
  name = 'claude' as const;
  private client: Anthropic | null = null;

  constructor() {
    if (ANTHROPIC_API_KEY) {
      this.client = new Anthropic({
        apiKey: ANTHROPIC_API_KEY,
      });
    }
  }

  isAvailable(): boolean {
    return !!ANTHROPIC_API_KEY && !!this.client;
  }

  async generateStory(params: GenerateStoryParams): Promise<string> {
    const { mood, moodDetail, duration, language = 'en' } = params;

    if (!this.isAvailable()) {
      throw new Error('Anthropic API key not configured');
    }

    const systemPrompt = getSystemPrompt(duration, language);
    const userPrompt = getUserPrompt(mood, moodDetail, language);

    try {
      const response = await this.client!.messages.create({
        model: "claude-3-haiku-20240307",
        max_tokens: duration * 200,
        system: systemPrompt,
        messages: [
          { role: "user", content: userPrompt },
        ],
      });

      const content = response.content[0];
      if (content.type !== 'text') {
        throw new Error('Unexpected response type from Claude');
      }

      return content.text;
    } catch (error) {
      console.error("Claude API error:", error);
      throw error;
    }
  }
}

// Export singleton instance
export const claudeProvider = new ClaudeProvider();
