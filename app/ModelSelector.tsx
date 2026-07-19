"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, Sparkles } from "lucide-react";
import { AI_MODELS } from "@/lib/ai/generation-service";

interface ModelSelectorProps {
  selectedModel: string;
  onSelect: (modelId: string) => void;
}

export function ModelSelector({ selectedModel, onSelect }: ModelSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const current = AI_MODELS.find((m) => m.id === selectedModel) ?? AI_MODELS[0];

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-surface-overlay border border-surface-border hover:border-brand-yellow/40 transition-colors text-sm"
      >
        <Sparkles className="w-4 h-4 text-brand-yellow" />
        <span className="font-medium">{current.name}</span>
        <ChevronDown className={`w-3.5 h-3.5 text-surface-muted transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-1 w-80 surface-card shadow-2xl z-30 py-1">
          {AI_MODELS.map((model) => (
            <button
              key={model.id}
              onClick={() => {
                onSelect(model.id);
                setIsOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-surface-overlay transition-colors ${
                model.id === selectedModel ? "bg-brand-yellow/10" : ""
              }`}
            >
              <div className="w-8 h-8 rounded-lg bg-surface-overlay flex items-center justify-center text-xs font-bold text-brand-yellow">
                {model.provider.slice(0, 2)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold">{model.name}</span>
                  {model.isNew && (
                    <span className="px-1.5 py-0.5 rounded-pill text-[9px] font-bold bg-brand-yellow text-black">
                      NOVO
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="px-2 py-0.5 rounded-pill text-[10px] bg-surface-raised text-brand-yellow border border-brand-yellow/20">
                    🪙 {model.credits}
                  </span>
                  {model.capabilities.map((cap) => (
                    <span
                      key={cap}
                      className="px-2 py-0.5 rounded-pill text-[10px] bg-surface-overlay text-surface-muted"
                    >
                      {cap}
                    </span>
                  ))}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
