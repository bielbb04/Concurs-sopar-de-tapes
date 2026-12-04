"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import type { ContestPhase } from "@/lib/constants";

interface QuickPhaseButtonProps {
  targetPhase: ContestPhase;
  label: string;
  className?: string;
}

export function QuickPhaseButton({
  targetPhase,
  label,
  className,
}: QuickPhaseButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    if (loading) return;
    setLoading(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phase: targetPhase }),
      });
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      className={
        className ??
        "inline-flex items-center gap-2 rounded-full bg-[#141210] px-7 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#F4B30C] transition-colors hover:bg-[#F4B30C] hover:text-[#141210] disabled:opacity-60"
      }
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      <span>{label}</span>
    </button>
  );
}
