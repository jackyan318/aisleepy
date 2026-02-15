import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { generateStoryWithFallback, getProviderStatus } from "@/lib/ai";
import { textToSpeech } from "@/lib/tts/elevenlabs";
import { trackStoryGenerateStart, trackStoryGenerateSuccess, trackStoryGenerateError } from "@/lib/analytics";
import { z } from "zod";

const generateStorySchema = z.object({
  mood: z.string(),
  moodDetail: z.string().optional(),
  duration: z.number().min(5).max(30),
  language: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { mood, moodDetail, duration, language = 'en' } = generateStorySchema.parse(body);

    // Track story generation start
    trackStoryGenerateStart(mood, duration);

    // Generate story content using AI provider with fallback
    const storyContent = await generateStoryWithFallback({
      mood,
      moodDetail,
      duration,
      language,
    });

    // Create story record
    const story = await prisma.story.create({
      data: {
        userId: session.user.id,
        mood,
        moodDetail,
        content: storyContent,
        duration,
      },
    });

    // Track story generation success
    trackStoryGenerateSuccess(mood, duration, story.id);

    // Generate TTS audio (async, non-blocking)
    const ttsResult = await textToSpeech(storyContent);

    if (ttsResult.audioUrl) {
      // Update story with audio URL
      await prisma.story.update({
        where: { id: story.id },
        data: { audioUrl: ttsResult.audioUrl },
      });
      story.audioUrl = ttsResult.audioUrl;
    }

    return NextResponse.json({
      success: true,
      story: {
        id: story.id,
        mood: story.mood,
        moodDetail: story.moodDetail,
        content: story.content,
        audioUrl: story.audioUrl,
        duration: story.duration,
        createdAt: story.createdAt,
      },
    });
  } catch (error) {
    console.error("Story generation error:", error);

    // Track error
    if (error instanceof Error) {
      trackStoryGenerateError('unknown', error.message);
    }

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to generate story" },
      { status: 500 }
    );
  }
}

// Endpoint to check AI provider status
export async function GET() {
  const status = getProviderStatus();
  return NextResponse.json({ providers: status });
}
