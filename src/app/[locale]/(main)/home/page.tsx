"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useTranslations } from 'next-intl';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MoodSelector } from "@/components/mood/MoodSelector";
import { DurationSelector } from "@/components/mood/DurationSelector";
import { useStoryStore } from "@/stores/useStoryStore";
import { Moon, Sparkles, Loader2, LogOut, Globe } from "lucide-react";
import { signOut } from "next-auth/react";
import { Link, useRouter as useLocaleRouter } from '@/i18n/routing';
import { locales, type Locale } from '@/i18n/config';

export default function HomePage() {
  const router = useRouter();
  const localeRouter = useLocaleRouter();
  const { data: session } = useSession();
  const t = useTranslations();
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

  const [currentLocale, setCurrentLocale] = useState<Locale>('en');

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
        throw new Error(data.error || t('errors.generateStoryFailed'));
      }

      localeRouter.push("/player");
    } catch (error) {
      setError(error instanceof Error ? error.message : t('errors.generateStoryFailed'));
    } finally {
      setGenerating(false);
    }
  };

  const switchLocale = (locale: Locale) => {
    setCurrentLocale(locale);
    router.push(`/${locale}/home`);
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
          <div className="flex items-center gap-4">
            {/* Language Switcher */}
            <div className="flex items-center gap-1">
              <Globe className="h-4 w-4 text-muted-foreground" />
              <select
                value={currentLocale}
                onChange={(e) => switchLocale(e.target.value as Locale)}
                className="bg-transparent text-sm text-muted-foreground border-none outline-none cursor-pointer"
              >
                {locales.map((locale) => (
                  <option key={locale} value={locale}>
                    {locale === 'en' ? 'English' : '中文'}
                  </option>
                ))}
              </select>
            </div>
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
          <h1 className="text-3xl font-bold mb-2">{t('home.title')}</h1>
          <p className="text-muted-foreground">
            {t('home.subtitle')}
          </p>
        </div>

        <div className="space-y-8">
          {/* Mood Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t('home.selectMood')}</CardTitle>
              <CardDescription>
                {t('home.selectMoodDescription')}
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
              <CardTitle className="text-lg">{t('home.tellMore')}</CardTitle>
              <CardDescription>
                {t('home.tellMoreDescription')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Input
                placeholder={t('home.tellMorePlaceholder')}
                value={moodDetail}
                onChange={(e) => setMoodDetail(e.target.value)}
                className="w-full"
              />
            </CardContent>
          </Card>

          {/* Duration Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t('home.storyLength')}</CardTitle>
              <CardDescription>
                {t('home.storyLengthDescription')}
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
                {t('home.creatingStory')}
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-5 w-5" />
                {t('home.generateStory')}
              </>
            )}
          </Button>
        </div>
      </main>
    </div>
  );
}
