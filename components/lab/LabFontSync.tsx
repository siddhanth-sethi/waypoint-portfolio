// LabFontSync — applies the display candidate last picked in /lab to other lab pages. Lab-only.
"use client";

import { useEffect } from "react";

export function LabFontSync() {
  useEffect(() => {
    try {
      const v = localStorage.getItem("lab:display");
      if (v) document.documentElement.dataset.display = v;
    } catch {}
    return () => {
      delete document.documentElement.dataset.display;
    };
  }, []);
  return null;
}
