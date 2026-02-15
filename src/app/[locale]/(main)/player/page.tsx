"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useTranslations } from 'next-intl';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AudioPlayer } from "@/components/player/AudioPlayer";
import { SleepTimer, useSleepTimer } from "@/components/player/SleepTimer";
import { StoryDisplay } from "@/components/player/StoryDisplay";
import { useStoryStore } from "@/stores/useStoryStore";
import { useAudioStore } from "@/stores/useAudioStore";
import { Moon, Home, RefreshCw, Music } from "lucide-react";
import { useRouter as useLocaleRouter } from '@/i18n/routing';

export default function PlayerPage() {
  const router = useRouter();
  const localeRouter = useLocaleRouter();
  const { data: session } = useSession();
  const t = useTranslations();
  const { currentStory, setSelectedMood, setMoodDetail, setDuration } =
    useStoryStore();
  const { isPlaying, setBackgroundMusicVolume, backgroundMusicVolume } =
    useAudioStore();
  const [showText, setShowText] = useState(true);

  // Enable sleep timer countdown
  useSleepTimer();

  // Redirect if no story
  useEffect(() => {
    if (!currentStory) {
      localeRouter.push("/home");
    }
  }, [currentStory, localeRouter]);

  if (!currentStory) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Moon className="h-12 w-12 mx-auto mb-4 animate-pulse text-primary" />
          <p className="text-muted-foreground">{t('player.loadingStory')}</p>
        </div>
      </div>
    );
  }

  const handleGenerateNew = () => {
    setSelectedMood("relaxed");
    setMoodDetail("");
    setDuration(10);
    localeRouter.push("/home");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Moon className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">{t('common.appName')}</span>
          </div>
          <div className="flex items-center gap-2">
            <SleepTimer />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => localeRouter.push("/home")}
            >
              <Home className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-3xl">
        <div className="space-y-8">
          {/* Story info */}
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-2">
              {t('player.yourStory', { duration: currentStory.duration })}
            </h1>
            <p className="text-muted-foreground capitalize">
              {t('player.taleForMood', { mood: t(`mood.${currentStory.mood}`) })}
            </p>
          </div>

          {/* Audio Player */}
          <AudioPlayer
            audioUrl={currentStory.audioUrl}
            storyContent={currentStory.content}
          />

          {/* Background Music Volume */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Music className="h-4 w-4" />
                {t('player.backgroundMusic')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <span className="text-xs text-muted-foreground">{t('player.off')}</span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={backgroundMusicVolume}
                  onChange={(e) =>
                    setBackgroundMusicVolume(parseFloat(e.target.value))
                  }
                  className="flex-1 h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
                />
                <span className="text-xs text-muted-foreground">{t('player.loud')}</span>
              </div>
            </CardContent>
          </Card>

          {/* Story Text Toggle */}
          <div className="flex justify-center">
            <Button
              variant="outline"
              onClick={() => setShowText(!showText)}
              className="min-w-[200px]"
            >
              {showText ? t('player.hideStoryText') : t('player.showStoryText')}
            </Button>
          </div>

          {/* Story Text */}
          {showText && (
            <Card>
              <CardContent className="pt-6">
                <StoryDisplay
                  content={currentStory.content}
                  isPlaying={isPlaying}
                />
              </CardContent>
            </Card>
          )}

          {/* Actions */}
          <div className="flex justify-center gap-4">
            <Button variant="outline" onClick={handleGenerateNew}>
              <RefreshCw className="h-4 w-4 mr-2" />
              {t('player.newStory')}
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
