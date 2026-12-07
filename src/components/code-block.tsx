"use client";

import * as React from "react";
import { Highlight, themes } from "prism-react-renderer";
import { cn } from "@/lib/utils";
import type { QuestionLanguage } from "@/db/schema";

interface CodeBlockProps {
  code: string;
  language: QuestionLanguage | "javascript";
  filename?: string;
  className?: string;
}

const LANGUAGE_LABELS: Record<CodeBlockProps["language"], string> = {
  typescript: "TS / JS",
  javascript: "JS",
  jsx: "REACT / JSX",
  css: "CSS / HTML",
  sql: "SQL",
  python: "PYTHON",
  java: "JAVA / C#",
  bash: "BASH / GIT / DOCKER",
  json: "JSON / HTTP",
};

/**
 * Maps our domain language enum to a Prism grammar bundled in prism-react-renderer.
 */
function resolvePrismLanguage(lang: CodeBlockProps["language"]): string {
  switch (lang) {
    case "jsx":
      return "tsx";
    case "java":
      return "cpp";
    case "bash":
      return "bash";
    default:
      return lang;
  }
}

export function CodeBlock({
  code,
  language,
  filename,
  className,
}: CodeBlockProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-[#1F2937] bg-[#090D16] shadow-lg",
        className
      )}
    >
      <div className="flex items-center justify-between border-b border-[#1F2937]/80 bg-[#0D1321] px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F56]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#27C93F]" />
        </div>
        <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#9CA3AF]">
          {filename ?? LANGUAGE_LABELS[language]}
        </span>
      </div>

      <Highlight
        theme={themes.nightOwl}
        code={code.trim()}
        language={resolvePrismLanguage(language)}
      >
        {({ style, tokens, getLineProps, getTokenProps }) => (
          <pre
            style={{ ...style, background: "transparent" }}
            className="overflow-x-auto p-4 font-mono text-sm leading-relaxed"
          >
            {tokens.map((line, i) => (
              <div key={i} {...getLineProps({ line })} className="table-row">
                <span className="table-cell select-none pr-4 text-right text-xs text-[#4B5563]">
                  {i + 1}
                </span>
                <span className="table-cell">
                  {line.map((token, key) => (
                    <span key={key} {...getTokenProps({ token })} />
                  ))}
                </span>
              </div>
            ))}
          </pre>
        )}
      </Highlight>
    </div>
  );
}
