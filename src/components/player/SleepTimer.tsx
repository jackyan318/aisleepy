"use client";

import { useState, useEffect } from "react";
import { useAudioStore } from "@/stores/useAudioStore";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Timer, Moon } from "lucide-react";

const timerOptions = [5, 10, 15, 30, 45, 60];

export function SleepTimer() {
  const { sleepTimerMinutes, sleepTimerRemaining, setSleepTimer } =
    useAudioStore();
  const [isOpen, setIsOpen] = useState(false);

  // Format remaining time
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleSelectTimer = (minutes: number) => {
    setSleepTimer(minutes);
    setIsOpen(false);
  };

  const handleCancelTimer = () => {
    setSleepTimer(null);
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon" className="relative">
          <Timer className="h-5 w-5" />
          {sleepTimerRemaining !== null && (
            <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center">
              {Math.ceil(sleepTimerRemaining / 60)}
            </span>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Moon className="h-5 w-5" />
            Sleep Timer
          </DialogTitle>
          <DialogDescription>
            Set a timer to automatically stop playback when you fall asleep
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Current timer display */}
          {sleepTimerRemaining !== null && (
            <div className="text-center p-4 bg-primary/10 rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">
                Time remaining
              </p>
              <p className="text-3xl font-bold text-primary">
                {formatTime(sleepTimerRemaining)}
              </p>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCancelTimer}
                className="mt-2"
              >
                Cancel Timer
              </Button>
            </div>
          )}

          {/* Timer options */}
          <div className="grid grid-cols-3 gap-2">
            {timerOptions.map((minutes) => (
              <Button
                key={minutes}
                variant={
                  sleepTimerMinutes === minutes ? "default" : "outline"
                }
                onClick={() => handleSelectTimer(minutes)}
                className="h-14"
              >
                {minutes} min
              </Button>
            ))}
          </div>

          {/* End of story option */}
          <Button
            variant="ghost"
            className="w-full"
            onClick={() => handleCancelTimer()}
          >
            Play until end of story
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Hook to handle sleep timer countdown
export function useSleepTimer() {
  const { sleepTimerRemaining, decrementSleepTimer, pause } = useAudioStore();

  useEffect(() => {
    if (sleepTimerRemaining === null) return;

    const interval = setInterval(() => {
      decrementSleepTimer();
    }, 1000);

    return () => clearInterval(interval);
  }, [sleepTimerRemaining, decrementSleepTimer]);
}
