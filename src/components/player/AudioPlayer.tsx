"use client";

import { useEffect, useRef, useState } from "react";
import { useAudioStore } from "@/stores/useAudioStore";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  SkipBack,
  SkipForward,
  Moon,
} from "lucide-react";

interface AudioPlayerProps {
  audioUrl?: string | null;
  storyContent: string;
  onEnded?: () => void;
}

export function AudioPlayer({ audioUrl, storyContent, onEnded }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const synthRef = useRef<SpeechSynthesisUtterance | null>(null);

  const {
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    play,
    pause,
    setCurrentTime,
    setDuration,
    setVolume,
    toggleMute,
  } = useAudioStore();

  const [isUsingTTS, setIsUsingTTS] = useState(!audioUrl);

  // Handle audio playback
  useEffect(() => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.play().catch(console.error);
    } else {
      audioRef.current.pause();
    }
  }, [isPlaying, audioUrl]);

  // Handle Web Speech API TTS
  useEffect(() => {
    if (!isUsingTTS || typeof window === "undefined") return;

    if (isPlaying) {
      if (!synthRef.current) {
        const utterance = new SpeechSynthesisUtterance(storyContent);
        utterance.rate = 0.85;
        utterance.pitch = 0.9;
        utterance.onend = () => {
          pause();
          onEnded?.();
        };
        synthRef.current = utterance;
      }
      window.speechSynthesis.speak(synthRef.current);
    } else {
      window.speechSynthesis.cancel();
    }

    return () => {
      window.speechSynthesis.cancel();
    };
  }, [isPlaying, isUsingTTS, storyContent, pause, onEnded]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleSeek = (value: number[]) => {
    if (audioRef.current) {
      audioRef.current.currentTime = value[0];
      setCurrentTime(value[0]);
    }
  };

  const handleVolumeChange = (value: number[]) => {
    const newVolume = value[0];
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : newVolume;
    }
  };

  const handleMuteToggle = () => {
    toggleMute();
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? volume : 0;
    }
  };

  const handleEnded = () => {
    pause();
    onEnded?.();
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const skipForward = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = Math.min(
        audioRef.current.currentTime + 15,
        duration
      );
    }
  };

  const skipBack = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = Math.max(
        audioRef.current.currentTime - 15,
        0
      );
    }
  };

  return (
    <div className="bg-card rounded-xl p-6 space-y-6">
      {/* Hidden audio element for real audio */}
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={handleEnded}
          onVolumeChange={() => {
            if (audioRef.current) {
              audioRef.current.volume = isMuted ? 0 : volume;
            }
          }}
        />
      )}

      {/* TTS indicator */}
      {isUsingTTS && (
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Moon className="h-4 w-4" />
          <span>Using text-to-speech</span>
        </div>
      )}

      {/* Progress bar (for real audio) */}
      {!isUsingTTS && (
        <div className="space-y-2">
          <Slider
            value={[currentTime]}
            max={duration || 100}
            step={0.1}
            onValueChange={handleSeek}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>
      )}

      {/* Playback controls */}
      <div className="flex items-center justify-center gap-4">
        {!isUsingTTS && (
          <Button
            variant="ghost"
            size="icon"
            onClick={skipBack}
            className="h-12 w-12"
          >
            <SkipBack className="h-5 w-5" />
          </Button>
        )}

        <Button
          variant="default"
          size="icon"
          onClick={() => (isPlaying ? pause() : play())}
          className="h-16 w-16 rounded-full"
        >
          {isPlaying ? (
            <Pause className="h-7 w-7" />
          ) : (
            <Play className="h-7 w-7 ml-1" />
          )}
        </Button>

        {!isUsingTTS && (
          <Button
            variant="ghost"
            size="icon"
            onClick={skipForward}
            className="h-12 w-12"
          >
            <SkipForward className="h-5 w-5" />
          </Button>
        )}
      </div>

      {/* Volume controls */}
      {!isUsingTTS && (
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleMuteToggle}
            className="h-10 w-10"
          >
            {isMuted ? (
              <VolumeX className="h-5 w-5" />
            ) : (
              <Volume2 className="h-5 w-5" />
            )}
          </Button>
          <Slider
            value={[isMuted ? 0 : volume]}
            max={1}
            step={0.01}
            onValueChange={handleVolumeChange}
            className="flex-1"
          />
        </div>
      )}
    </div>
  );
}
