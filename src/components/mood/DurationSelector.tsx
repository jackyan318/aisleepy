"use client";

import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";

interface DurationSelectorProps {
  duration: number;
  onDurationChange: (duration: number) => void;
}

const durationMarks = [5, 10, 15, 20, 30];

export function DurationSelector({ duration, onDurationChange }: DurationSelectorProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="text-base">Story Duration</Label>
        <span className="text-2xl font-bold text-primary">{duration} min</span>
      </div>
      <Slider
        value={[duration]}
        onValueChange={(value) => onDurationChange(value[0])}
        min={5}
        max={30}
        step={5}
        className="w-full"
      />
      <div className="flex justify-between text-xs text-muted-foreground">
        {durationMarks.map((mark) => (
          <span
            key={mark}
            className={duration === mark ? "text-primary font-medium" : ""}
          >
            {mark}m
          </span>
        ))}
      </div>
    </div>
  );
}
