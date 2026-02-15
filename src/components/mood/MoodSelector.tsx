"use client";

import { useTranslations } from 'next-intl';
import { cn } from "@/lib/utils";
import type { MoodType, MoodOption } from "@/types";

interface MoodSelectorProps {
  selectedMood: MoodType;
  onMoodSelect: (mood: MoodType) => void;
}

const moodEmojis: Record<string, string> = {
  relaxed: "😌",
  anxious: "😰",
  sad: "😢",
  happy: "😊",
  stressed: "😫",
  neutral: "😐",
};

const moodDescriptions: Record<string, { en: string; zh: string }> = {
  relaxed: { en: "Calm and peaceful", zh: "平静安详" },
  anxious: { en: "Feeling worried", zh: "感到担忧" },
  sad: { en: "Feeling down", zh: "情绪低落" },
  happy: { en: "Feeling joyful", zh: "快乐愉悦" },
  stressed: { en: "Overwhelmed", zh: "压力过大" },
  neutral: { en: "Just okay", zh: "一般般" },
};

export function MoodSelector({ selectedMood, onMoodSelect }: MoodSelectorProps) {
  const t = useTranslations('mood');
  const locale = typeof window !== 'undefined' && window.location.pathname.startsWith('/zh') ? 'zh' : 'en';

  const moodOptions: MoodOption[] = [
    { id: "relaxed", label: t('relaxed'), emoji: moodEmojis.relaxed, description: moodDescriptions.relaxed[locale] },
    { id: "anxious", label: t('anxious'), emoji: moodEmojis.anxious, description: moodDescriptions.anxious[locale] },
    { id: "sad", label: t('sad'), emoji: moodEmojis.sad, description: moodDescriptions.sad[locale] },
    { id: "happy", label: t('happy'), emoji: moodEmojis.happy, description: moodDescriptions.happy[locale] },
    { id: "stressed", label: t('stressed'), emoji: moodEmojis.stressed, description: moodDescriptions.stressed[locale] },
    { id: "neutral", label: t('neutral'), emoji: moodEmojis.neutral, description: moodDescriptions.neutral[locale] },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      {moodOptions.map((mood) => (
        <button
          key={mood.id}
          onClick={() => onMoodSelect(mood.id)}
          className={cn(
            "flex flex-col items-center p-4 rounded-xl border-2 transition-all duration-200",
            "hover:border-primary/50 hover:bg-primary/5",
            selectedMood === mood.id
              ? "border-primary bg-primary/10"
              : "border-border"
          )}
        >
          <span className="text-3xl mb-2">{mood.emoji}</span>
          <span className="font-medium text-sm">{mood.label}</span>
          <span className="text-xs text-muted-foreground mt-1">
            {mood.description}
          </span>
        </button>
      ))}
    </div>
  );
}

export { moodEmojis, moodDescriptions };
