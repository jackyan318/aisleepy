import OpenAI from 'openai';
import type { AIProvider, GenerateStoryParams } from "./types";
import { getSystemPrompt, getUserPrompt, getRelaxationExtension } from "./prompts";

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

export class OpenAIProvider implements AIProvider {
  name = 'openai' as const;
  private client: OpenAI | null = null;

  constructor() {
    if (OPENAI_API_KEY) {
      this.client = new OpenAI({
        apiKey: OPENAI_API_KEY,
      });
    }
  }

  isAvailable(): boolean {
    return !!OPENAI_API_KEY && !!this.client;
  }

  async generateStory(params: GenerateStoryParams): Promise<string> {
    const { mood, moodDetail, duration, language = 'en' } = params;

    if (!this.isAvailable()) {
      throw new Error('OpenAI API key not configured');
    }

    const systemPrompt = getSystemPrompt(duration, language);
    const userPrompt = getUserPrompt(mood, moodDetail, language);

    try {
      const response = await this.client!.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: duration * 200,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('Empty response from OpenAI');
      }

      return content;
    } catch (error) {
      console.error("OpenAI API error:", error);
      throw error;
    }
  }
}

// Export singleton instance
export const openaiProvider = new OpenAIProvider();
