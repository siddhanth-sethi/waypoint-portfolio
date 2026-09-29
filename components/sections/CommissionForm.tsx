// CommissionForm — terminal-style inputs with a blinking block cursor (Eric Cole), in a glass panel.
// Progressive: it is a real <form> posting to a server action, so it works before hydration too.
"use client";

import { useActionState } from "react";
import { submitCommission } from "@/app/actions/commission";
import { ChamferButton } from "@/components/hud/ChamferButton";
import { ScrambleText } from "@/components/hud/ScrambleText";
import type { CommissionState } from "@/lib/commission";

type Props = {
  types: readonly string[];
  budgets: readonly string[];
  timelines: readonly string[];
  success: string;
};

const input =
  "caret-accent w-full border-0 border-b border-line-strong bg-transparent py-2.5 font-mono text-[15px] text-text outline-none placeholder:text-text-muted/70 focus:border-accent-3 aria-invalid:border-accent-2";

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="type-label text-text-muted block">
        {">"} {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="type-label text-accent-2 mt-1.5 flex gap-1.5">
          <span aria-hidden="true">◆</span>
          {error}
        </p>
      )}
    </div>
  );
}

export function CommissionForm({ types, budgets, timelines, success }: Props) {
  const [state, action, pending] = useActionState<CommissionState, FormData>(submitCommission, {
    status: "idle",
  });
  const err = state.status === "error" ? (state.fields ?? {}) : {};
  const aria = (k: string) =>
    err[k] ? { "aria-invalid": true, "aria-describedby": `c-${k}-error` } : {};

  if (state.status === "ok") {
    return (
      <div className="chamfer p-8 [--cut:16px]" role="status">
        <span aria-hidden="true" className="chamfer-bg glass" />
        <ScrambleText text={success} trigger="mount" as="p" className="type-label text-accent" />
        <p className="text-text-muted mt-3">Thanks. You&apos;ll hear back by email.</p>
      </div>
    );
  }

  return (
    <form
      action={action}
      className="chamfer grid gap-6 p-6 [--cut:16px] md:grid-cols-2 lg:p-8"
      noValidate
    >
      <span aria-hidden="true" className="chamfer-bg glass" />
      <Field id="c-name" label="Name" error={err.name}>
        <input
          id="c-name"
          name="name"
          autoComplete="name"
          required
          className={input}
          {...aria("name")}
        />
      </Field>
      <Field id="c-email" label="Email" error={err.email}>
        <input
          id="c-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className={input}
          {...aria("email")}
        />
      </Field>
      <Field id="c-type" label="Project type" error={err.type}>
        <select id="c-type" name="type" className={input} defaultValue={types[0]} {...aria("type")}>
          {types.map((t) => (
            <option key={t} className="bg-bg-elev">
              {t}
            </option>
          ))}
        </select>
      </Field>
      <div className="grid grid-cols-2 gap-6">
        <Field id="c-budget" label="Budget" error={err.budget}>
          <select
            id="c-budget"
            name="budget"
            className={input}
            defaultValue={budgets.at(-1)}
            {...aria("budget")}
          >
            {budgets.map((t) => (
              <option key={t} className="bg-bg-elev">
                {t}
              </option>
            ))}
          </select>
        </Field>
        <Field id="c-timeline" label="Timeline" error={err.timeline}>
          <select
            id="c-timeline"
            name="timeline"
            className={input}
            defaultValue={timelines.at(-1)}
            {...aria("timeline")}
          >
            {timelines.map((t) => (
              <option key={t} className="bg-bg-elev">
                {t}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <div className="md:col-span-2">
        <Field id="c-message" label="Message" error={err.message}>
          <textarea
            id="c-message"
            name="message"
            rows={4}
            required
            placeholder="What are you building, and what would a great outcome look like?"
            className={`${input} resize-y`}
            {...aria("message")}
          />
        </Field>
      </div>
      {/* Honeypot: off-screen, not focusable, ignored by assistive tech. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="c-company">Company</label>
        <input id="c-company" name="company" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="flex flex-wrap items-center gap-4 md:col-span-2">
        <ChamferButton
          type="submit"
          label={pending ? "Transmitting…" : "Send commission"}
          arrow="up-right"
        />
        {state.status === "error" && (
          <p role="alert" className="type-label text-accent-2 flex gap-1.5">
            <span aria-hidden="true">◆</span>
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}
