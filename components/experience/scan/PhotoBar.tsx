// PhotoBar — Photo Mode's controls (brief §9.10): time-of-day slider, depth-of-field focus (tiers with
// post-processing), capture to PNG with a small watermark, exit. The HUD is hidden; the world orbits.
"use client";

import { useState } from "react";
import { overlays } from "@/content/overlays";
import { requestCapture, setPhoto, setPhotoParams, usePhoto } from "@/lib/photo";
import { unlock } from "@/lib/progress";
import { actions } from "@/lib/store";

const t = overlays.photo;

async function watermark(url: string) {
  const img = new Image();
  img.src = url;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const g = c.getContext("2d")!;
  g.drawImage(img, 0, 0);
  const size = Math.max(12, Math.round(c.width / 110));
  g.font = `500 ${size}px ${getComputedStyle(document.documentElement).getPropertyValue("--font-geist-mono") || "monospace"}`;
  g.textAlign = "right";
  g.textBaseline = "bottom";
  g.fillStyle = "rgba(238, 242, 250, 0.72)";
  g.fillText(t.watermark.toUpperCase(), c.width - size * 2, c.height - size * 1.6);
  return c.toDataURL("image/png");
}

export default function PhotoBar() {
  const photo = usePhoto();
  const [busy, setBusy] = useState(false);
  const tier = typeof document !== "undefined" ? document.documentElement.dataset.tier : undefined;
  const canFocus = tier === "ultra" || tier === "high" || tier === "medium";
  const initialDay =
    typeof document !== "undefined" && document.documentElement.dataset.theme === "day" ? 100 : 0;

  const capture = async () => {
    setBusy(true);
    const raw = await requestCapture();
    if (raw) {
      const a = document.createElement("a");
      a.href = await watermark(raw);
      a.download = `waypoint-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.png`;
      a.click();
      unlock("photographer");
      actions.pushToast({ kind: "info", title: t.saved });
    }
    setBusy(false);
  };

  return (
    <div className="photo-bar chamfer" role="toolbar" aria-label={t.title}>
      <span aria-hidden="true" className="chamfer-bg glass overlay-glass" />
      <label className="type-label text-text-muted flex items-center gap-3">
        [ {t.time} ]
        <input
          type="range"
          min={0}
          max={100}
          defaultValue={initialDay}
          onChange={(e) => setPhotoParams({ day: Number(e.target.value) / 100 })}
          className="hud-range min-h-11 w-40 cursor-pointer"
        />
      </label>
      {canFocus && (
        <button
          type="button"
          aria-pressed={photo.focus}
          onClick={() => setPhotoParams({ focus: !photo.focus })}
          className={`type-label min-h-11 cursor-pointer ${photo.focus ? "text-accent" : "text-text-muted hover:text-text"}`}
        >
          [ {t.focus} ]
        </button>
      )}
      <button
        type="button"
        onClick={capture}
        disabled={busy}
        className="type-label text-text min-h-11 cursor-pointer disabled:opacity-50"
      >
        [ {t.capture} ]
      </button>
      <button
        type="button"
        onClick={() => setPhoto(false)}
        className="type-label text-text-muted hover:text-text min-h-11 cursor-pointer"
      >
        [ {t.exit} · Esc ]
      </button>
      <span className="type-label text-text-muted hidden xl:inline">{t.hint}</span>
    </div>
  );
}
