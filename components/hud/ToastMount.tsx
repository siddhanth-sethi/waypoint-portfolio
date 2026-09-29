// ToastMount — mounts the toast viewport (and its animation code) only once a toast exists.
// React.lazy rather than next/dynamic: same code-split, without the loadable runtime (D-026).
"use client";

import { lazy, Suspense } from "react";
import { useUi } from "@/lib/store";

const ToastViewport = lazy(() => import("./Toast").then((mod) => ({ default: mod.ToastViewport })));

export function ToastMount() {
  const hasToast = useUi((s) => s.toasts.length > 0);
  return (
    <div role="status" aria-live="polite">
      {hasToast && (
        <Suspense fallback={null}>
          <ToastViewport />
        </Suspense>
      )}
    </div>
  );
}
