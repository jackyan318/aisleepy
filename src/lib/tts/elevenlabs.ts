import axios from "axios";

const ELEVENLABS_API_URL = "https://api.elevenlabs.io/v1";
const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY;
const DEFAULT_VOICE_ID = process.env.ELEVENLABS_VOICE_ID || "21m00Tcm4TlvDq8ikWAM"; // Rachel

interface TTSResponse {
  audioUrl?: string | null;
  error?: string;
}

interface ElevenLabsVoice {
  voice_id: string;
  name: string;
}

export async function textToSpeech(
  text: string,
  voiceId: string = DEFAULT_VOICE_ID
): Promise<TTSResponse> {
  // If no API key, return mock response
  if (!ELEVENLABS_API_KEY) {
    return { audioUrl: null }; // Will use browser TTS as fallback
  }

  try {
    const response = await axios.post(
      `${ELEVENLABS_API_URL}/text-to-speech/${voiceId}`,
      {
        text,
        model_id: "eleven_monolingual_v1",
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.5,
          style: 0.2, // Slightly expressive for storytelling
          use_speaker_boost: true,
        },
      },
      {
        headers: {
          "xi-api-key": ELEVENLABS_API_KEY,
          "Content-Type": "application/json",
        },
        responseType: "arraybuffer",
      }
    );

    // Convert audio buffer to base64 data URL
    const audioBuffer = Buffer.from(response.data);
    const base64Audio = audioBuffer.toString("base64");
    const audioUrl = `data:audio/mpeg;base64,${base64Audio}`;

    return { audioUrl };
  } catch (error) {
    console.error("ElevenLabs TTS error:", error);
    return { audioUrl: null };
  }
}

export async function getVoices(): Promise<ElevenLabsVoice[]> {
  if (!ELEVENLABS_API_KEY) {
    return [
      { voice_id: "rachel", name: "Rachel (Default)" },
      { voice_id: "adam", name: "Adam" },
      { voice_id: "bella", name: "Bella" },
    ];
  }

  try {
    const response = await axios.get(`${ELEVENLABS_API_URL}/voices`, {
      headers: {
        "xi-api-key": ELEVENLABS_API_KEY,
      },
    });

    return response.data.voices.map((voice: any) => ({
      voice_id: voice.voice_id,
      name: voice.name,
    }));
  } catch (error) {
    console.error("Failed to fetch voices:", error);
    return [];
  }
}

export function estimateAudioDuration(text: string): number {
  // Average speaking rate is about 150 words per minute
  const words = text.split(/\s+/).length;
  return Math.ceil(words / 150);
}
