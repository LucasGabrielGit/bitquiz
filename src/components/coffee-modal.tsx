"use client";

import * as React from "react";
import { Coffee, Copy, Check, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface CoffeeModalProps {
  open: boolean;
  onClose: () => void;
}

export function CoffeeModal({ open, onClose }: CoffeeModalProps) {
  const [copied, setCopied] = React.useState(false);
  const pixKey = process.env.NEXT_PUBLIC_PIX_KEY ?? "apoie@bitquiz.dev";
  const coffeeUrl =
    process.env.NEXT_PUBLIC_COFFEE_URL ?? "https://buymeacoffee.com";

  async function handleCopyPix() {
    try {
      await navigator.clipboard.writeText(pixKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard unavailable
    }
  }

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent>
        <DialogHeader>
          <div className="mb-2 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#D9F99D]/25 bg-[#D9F99D]/10 text-[#D9F99D]">
            <Coffee className="h-5 w-5" />
          </div>
          <DialogTitle className="text-xl">☕ Pague-me um Café</DialogTitle>
          <DialogDescription>
            O BitQuiz é 100% gratuito e sem paywall — feito de dev para dev.
            Se os desafios te ajudaram em uma entrevista ou estudo, qualquer
            café mantém os servidores rodando!
          </DialogDescription>
        </DialogHeader>

        <div className="mt-5 rounded-xl border border-[#1F2937] bg-[#0B0F17] p-3.5">
          <p className="text-xs font-medium uppercase tracking-wider text-[#A1A1AA]">
            Chave Pix
          </p>
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <code className="truncate font-mono text-sm text-[#D9F99D]">
              {pixKey}
            </code>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={handleCopyPix}
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#D9F99D]" />
                  Chave Pix copiada!
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copiar Pix
                </>
              )}
            </Button>
          </div>
        </div>

        <DialogFooter className="sm:justify-between">
          <a
            href={coffeeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-[#D9F99D] px-4 text-sm font-semibold text-[#0B0F17] transition-colors hover:bg-[#BEF264]"
          >
            Apoiar via Link
            <ExternalLink className="h-4 w-4" />
          </a>
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            className="sm:w-auto"
          >
            Agora não
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
