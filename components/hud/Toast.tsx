// Toast — chamfered glass toast, bottom-right; pale-gold sigil for achievements only (brief §9.7).
"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect } from "react";
import { easeArr } from "@/lib/motion";
import { useUi, type Toast as ToastT } from "@/lib/store";
import { MotionScope } from "@/components/providers/MotionScope";
import { AchievementSigil } from "./Sigils";

const LIFETIME = 3200;

function ToastItem({ toast }: { toast: ToastT }) {
  const dismiss = useUi((s) => s.dismissToast);
  useEffect(() => {
    const t = setTimeout(() => dismiss(toast.id), LIFETIME);
    return () => clearTimeout(t);
  }, [toast.id, dismiss]);

  return (
    <m.li
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12, transition: { duration: 0.2 } }}
      transition={{ duration: 0.5, ease: easeArr.out }}
      className="chamfer flex w-[min(20rem,calc(100vw-4rem))] items-start gap-3 p-4 [--cut:12px]"
    >
      <span aria-hidden="true" className="chamfer-bg glass" />
      {toast.kind === "achievement" && (
        <AchievementSigil className="text-gold mt-0.5 size-6 shrink-0" />
      )}
      <div className="min-w-0">
        <p className="type-label text-text">{toast.title}</p>
        {toast.description && (
          <p className="text-text-muted mt-1 text-sm leading-snug">{toast.description}</p>
        )}
      </div>
    </m.li>
  );
}

export function ToastViewport() {
  const toasts = useUi((s) => s.toasts);
  return (
    <MotionScope>
      <ol className="pointer-events-none fixed right-[calc(var(--frame-inset)+16px)] bottom-[calc(var(--frame-inset)+64px)] z-50 flex flex-col items-end gap-2 lg:bottom-[calc(var(--frame-inset)+56px)]">
        <AnimatePresence initial={false}>
          {toasts.map((t) => (
            <ToastItem key={t.id} toast={t} />
          ))}
        </AnimatePresence>
      </ol>
    </MotionScope>
  );
}
