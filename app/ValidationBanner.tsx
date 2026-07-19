"use client";

import { AlertTriangle, X, ShieldCheck } from "lucide-react";
import { useAppStore } from "@/store/app-store";

export function ValidationBanner() {
  const issues = useAppStore((s) => s.validationIssues);
  const setValidationIssues = useAppStore((s) => s.setValidationIssues);

  if (issues.length === 0) return null;

  const errors = issues.filter((i) => i.severity === "error");
  const warnings = issues.filter((i) => i.severity === "warning");

  return (
    <div className="border-b border-red-500/30 bg-red-500/5 px-4 py-3">
      <div className="flex items-start gap-3 max-w-5xl">
        <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
        <div className="flex-1 space-y-1">
          <p className="text-sm font-semibold text-red-400 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" />
            Gatekeeper 99Pay — {errors.length} bloqueio(s)
            {warnings.length > 0 && `, ${warnings.length} aviso(s)`}
          </p>
          <ul className="space-y-0.5">
            {issues.map((issue) => (
              <li
                key={issue.id}
                className={`text-xs ${
                  issue.severity === "error" ? "text-red-300" : "text-yellow-300"
                }`}
              >
                {issue.field && (
                  <span className="font-mono text-[10px] opacity-60 mr-1">
                    [{issue.field}]
                  </span>
                )}
                {issue.message}
              </li>
            ))}
          </ul>
        </div>
        <button
          onClick={() => setValidationIssues([])}
          className="text-surface-muted hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
