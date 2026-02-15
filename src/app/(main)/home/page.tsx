"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MoodSelector } from "@/components/mood/MoodSelector";
import { DurationSelector } from "@/components/mood/DurationSelector";
import { useStoryStore } from "@/stores/useStoryStore";
import { Moon, Sparkles, Loader2, LogOut } from "lucide-react";
import { signOut } from "next-auth/react";
import type { MoodType } from "@/types";

export default function HomePage() {
  const router = useRouter();
  const { data: session } = useSession();
  const {
    selectedMood,
    moodDetail,
    duration,
    isGenerating,
    setSelectedMood,
    setMoodDetail,
    setDuration,
    setGenerating,
    setError,
  } = useStoryStore();

  const handleGenerateStory = async () => {
    if (!selectedMood) return;

    setGenerating(true);
    setError(null);

    try {
      const response = await fetch("/api/stories/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mood: selectedMood,
          moodDetail,
          duration,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate story");
      }

      // Navigate to player page
      router.push("/player");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to generate story");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Moon className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">AiSleepy</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">
              {session?.user?.name || session?.user?.email}
            </span>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => signOut({ callbackUrl: "/login" })}
            >
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">How are you feeling?</h1>
          <p className="text-muted-foreground">
            Tell us your mood and we&apos;ll create the perfect bedtime story for you
          </p>
        </div>

        <div className="space-y-8">
          {/* Mood Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Select your mood</CardTitle>
              <CardDescription>
                Choose the emotion that best describes how you feel right now
              </CardDescription>
            </CardHeader>
            <CardContent>
              <MoodSelector
                selectedMood={selectedMood}
                onMoodSelect={setSelectedMood}
              />
            </CardContent>
          </Card>

          {/* Custom Mood Detail */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Tell us more (optional)</CardTitle>
              <CardDescription>
                Add any details about what&apos;s on your mind
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Input
                placeholder="e.g., Had a long day at work, thinking about tomorrow's meeting..."
                value={moodDetail}
                onChange={(e) => setMoodDetail(e.target.value)}
                className="w-full"
              />
            </CardContent>
          </Card>

          {/* Duration Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Story Length</CardTitle>
              <CardDescription>
                How long should your story be?
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DurationSelector
                duration={duration}
                onDurationChange={setDuration}
              />
            </CardContent>
          </Card>

          {/* Generate Button */}
          <Button
            size="lg"
            className="w-full h-14 text-lg"
            onClick={handleGenerateStory}
            disabled={isGenerating || !selectedMood}
          >
            {isGenerating ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Creating your story...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-5 w-5" />
                Generate My Story
              </>
            )}
          </Button>
        </div>
      </main>
    </div>
  );
}
