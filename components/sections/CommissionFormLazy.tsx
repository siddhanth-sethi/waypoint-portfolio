// CommissionFormLazy — the form is server-rendered as usual, but its JS is a separate chunk that is not
// part of the initial bundle (below the fold; D-026). Before hydration it still posts as a plain <form>.
"use client";

import { lazy, Suspense, type ComponentProps } from "react";
import type { CommissionForm as Form } from "./CommissionForm";

const CommissionForm = lazy(() =>
  import("./CommissionForm").then((m) => ({ default: m.CommissionForm })),
);

export function CommissionFormLazy(props: ComponentProps<typeof Form>) {
  return (
    <Suspense fallback={null}>
      <CommissionForm {...props} />
    </Suspense>
  );
}
