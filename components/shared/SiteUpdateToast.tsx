"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Sparkles, X } from "lucide-react";

const storageKey = "surprise-site-updates-v1";
type Versions = Record<string, string>;

function readSeenVersions(): Versions | null {
  try {
    const stored = localStorage.getItem(storageKey);
    if (!stored) return null;
    const parsed = JSON.parse(stored);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function saveSeenVersions(versions: Versions) {
  try { localStorage.setItem(storageKey, JSON.stringify(versions)); } catch { /* Session memory still works. */ }
}

export default function SiteUpdateToast() {
  const [open, setOpen] = useState(false);
  const seen = useRef<Versions | null>(null);
  const pending = useRef<Versions | null>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    seen.current = readSeenVersions() ?? seen.current;
    let activeRequest: AbortController | undefined;

    async function check() {
      if (document.hidden || activeRequest) return;
      const controller = new AbortController();
      activeRequest = controller;

      try {
        const response = await fetch("/api/site-updates", { signal: controller.signal });
        if (!response.ok) return;
        const latest: Versions = await response.json();
        if (controller.signal.aborted) return;

        // A deletion can move the latest creation timestamp backward.
        // Keep the newest timestamp seen so it doesn't announce a deleted item.
        const previousVersions = readSeenVersions() ?? seen.current;
        const next: Versions = { ...previousVersions, ...pending.current };
        let changed = previousVersions === null;
        for (const [key, value] of Object.entries(latest)) {
          const previous = previousVersions?.[key];
          if (typeof value !== "string") continue;
          if ((key === "album" || key === "media") && value <= (next[key] ?? "")) continue;
          if (previous !== undefined && previous !== value) changed = true;
          next[key] = value;
        }

        if (changed || pending.current) {
          pending.current = next;
          setOpen(true);
        } else {
          seen.current = next;
          saveSeenVersions(next);
        }
      } catch {
        // A failed request can be retried on focus or at the next interval.
      } finally {
        activeRequest = undefined;
      }
    }

    void check();
    const timer = window.setInterval(check, 120_000);
    window.addEventListener("focus", check);
    document.addEventListener("visibilitychange", check);
    return () => {
      activeRequest?.abort();
      window.clearInterval(timer);
      window.removeEventListener("focus", check);
      document.removeEventListener("visibilitychange", check);
    };
  }, []);

  const dismiss = useCallback(() => {
    if (pending.current) {
      seen.current = pending.current;
      saveSeenVersions(pending.current);
      pending.current = null;
    }
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(dismiss, 5000);
    return () => window.clearTimeout(timer);
  }, [open, dismiss]);

  return (
    <div className="pointer-events-none fixed inset-x-3 top-[9.75rem] z-40 flex justify-center sm:top-24">
      <div role="status">
        <AnimatePresence>
          {open && (
            <motion.div exit={{ opacity: 0 }} transition={{ duration: reduceMotion ? 0 : 0.18 }} className="pointer-events-auto flex max-w-sm items-center gap-3 rounded-2xl border border-rose-200 bg-[#fff9fc] p-2.5 pl-3 text-[#4a2036] shadow-[0_8px_30px_#4a203633]">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-rose-100 text-[#a83c66]">
                <Sparkles aria-hidden="true" className="size-4" />
              </span>
              <p className="flex-1 text-sm font-medium">Something new was added. Try to find it!</p>
              <button type="button" aria-label="Dismiss update" onClick={dismiss}
                className="grid size-11 shrink-0 place-items-center rounded-full text-[#a83c66] hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-rose-500">
                <X aria-hidden="true" className="size-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
