"use client";

import * as React from "react";
import Link from "next/link";
import { Coffee, Trophy, PlusCircle } from "lucide-react";
import { CoffeeModal } from "@/components/coffee-modal";

export function Footer() {
  const [coffeeOpen, setCoffeeOpen] = React.useState(false);

  return (
    <>
      <footer className="mt-auto border-t border-[#1F2937]/80 bg-[#0B0F17]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-6 text-xs text-[#9CA3AF] sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/icon.svg"
              alt=""
              width={20}
              height={20}
              className="h-5 w-5 rounded-md object-contain"
            />
            <p>© BitQuiz — Aprender pode ser divertido.</p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5">
            <Link
              href="/ranking"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-[#F9FAFB]"
            >
              <Trophy className="h-3.5 w-3.5 text-[#9CA3AF]" />
              Ranking
            </Link>

            <Link
              href="/enviar"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-[#F9FAFB]"
            >
              <PlusCircle className="h-3.5 w-3.5 text-[#9CA3AF]" />
              Enviar Pegadinha
            </Link>

            <button
              type="button"
              onClick={() => setCoffeeOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#1F2937] bg-[#111827] px-3 py-1.5 font-medium text-[#F9FAFB] transition-colors hover:border-[#D9F99D]/40 hover:text-[#D9F99D] cursor-pointer"
            >
              <Coffee className="h-3.5 w-3.5 text-[#D9F99D]" />
              ☕ Pague-me um Café
            </button>
          </div>
        </div>
      </footer>

      <CoffeeModal open={coffeeOpen} onClose={() => setCoffeeOpen(false)} />
    </>
  );
}
