"use client";

import { Sparkles, Layers } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { GenerationWorkspace } from "@/components/workspace1/GenerationWorkspace";
import { KvExpansionWorkspace } from "@/components/workspace2/KvExpansionWorkspace";
import { ValidationBanner } from "@/components/gatekeeper/ValidationBanner";
import { SizeCalculatorModal } from "@/components/formats/SizeCalculatorModal";

export function AppShell() {
  const activeWorkspace = useAppStore((s) => s.activeWorkspace);
  const setActiveWorkspace = useAppStore((s) => s.setActiveWorkspace);
  const isCalculatorOpen = useAppStore((s) => s.isCalculatorOpen);
  const setCalculatorOpen = useAppStore((s) => s.setCalculatorOpen);

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar de navegação */}
      <aside className="w-16 lg:w-56 flex-shrink-0 bg-surface-raised border-r border-surface-border flex flex-col">
        <div className="p-4 border-b border-surface-border">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-yellow flex items-center justify-center font-bold text-black text-sm">
              99
            </div>
            <span className="hidden lg:block font-bold text-sm tracking-tight">
              Format Studio
            </span>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          <button
            onClick={() => setActiveWorkspace("generation")}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeWorkspace === "generation"
                ? "bg-brand-yellow/10 text-brand-yellow"
                : "text-surface-muted hover:text-white hover:bg-surface-overlay"
            }`}
          >
            <Sparkles className="w-4 h-4 flex-shrink-0" />
            <span className="hidden lg:block">Geração IA</span>
          </button>

          <button
            onClick={() => setActiveWorkspace("expansion")}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeWorkspace === "expansion"
                ? "bg-brand-yellow/10 text-brand-yellow"
                : "text-surface-muted hover:text-white hover:bg-surface-overlay"
            }`}
          >
            <Layers className="w-4 h-4 flex-shrink-0" />
            <span className="hidden lg:block">Desdobramento KV</span>
          </button>
        </nav>

        <div className="p-3 border-t border-surface-border">
          <p className="hidden lg:block text-[10px] text-surface-muted leading-relaxed">
            99Pay Brand Guidelines
            <br />
            Gatekeeper ativo
          </p>
        </div>
      </aside>

      {/* Conteúdo principal */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <ValidationBanner />
        {activeWorkspace === "generation" ? (
          <GenerationWorkspace />
        ) : (
          <KvExpansionWorkspace />
        )}
      </main>

      {isCalculatorOpen && (
        <SizeCalculatorModal onClose={() => setCalculatorOpen(false)} />
      )}
    </div>
  );
}
