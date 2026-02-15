"use client";

import { useState } from "react";

interface StoryDisplayProps {
  content: string;
  isPlaying: boolean;
}

export function StoryDisplay({ content, isPlaying }: StoryDisplayProps) {
  const [fontSize, setFontSize] = useState(16);

  return (
    <div className="relative">
      {/* Font size controls */}
      <div className="absolute top-0 right-0 flex gap-2">
        <button
          onClick={() => setFontSize((s) => Math.max(12, s - 2))}
          className="p-2 text-muted-foreground hover:text-foreground transition-colors"
        >
          A-
        </button>
        <button
          onClick={() => setFontSize((s) => Math.min(24, s + 2))}
          className="p-2 text-muted-foreground hover:text-foreground transition-colors"
        >
          A+
        </button>
      </div>

      {/* Story content */}
      <div
        className="prose prose-invert max-w-none"
        style={{ fontSize: `${fontSize}px` }}
      >
        {content.split("\n\n").map((paragraph, index) => (
          <p
            key={index}
            className={`mb-4 leading-relaxed ${
              isPlaying ? "text-foreground" : "text-muted-foreground"
            }`}
          >
            {paragraph}
          </p>
        ))}
      </div>
    </div>
  );
}
