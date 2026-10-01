// overlays — copy for the motion layer: Map, Settings, command palette, hints (brief §9.2, §9.5, §9.6).
// Kept separate from the section content so the lazy chunk pulls in only these strings.

export const overlays = {
  close: "Close",
  closeKey: "Esc",
  boot: {
    steps: [
      { id: "type", label: "loading type" },
      { id: "interface", label: "loading interface" },
      { id: "ranked", label: "syncing ranked data" },
      { id: "motion", label: "arming motion layer" },
    ],
    skip: "Press any key to skip",
  },
  controlsHint: {
    title: "Controls",
    description: "M map · ⌘K search · R resume · Esc settings",
  },
  map: {
    title: "Waypoint map",
    explored: "Explored",
    footer: "Choose a waypoint to fast travel",
    footerKey: "M to toggle",
    visited: "visited",
    here: "you are here",
  },
  settings: {
    title: "Settings",
    tabs: { display: "Display", motion: "Motion", progress: "Progress" },
    graphics: {
      legend: "Graphics",
      options: {
        auto: "Auto",
        ultra: "Ultra",
        high: "High",
        medium: "Medium",
        low: "Low",
        off: "Off",
      },
      note: "Auto picks a tier for your GPU and steps down if the frame rate drops. Off shows still images.",
      active: "Running",
      loading: "Loading",
      stills: "Still images",
    },
    theme: {
      legend: "Theme",
      night: "Night",
      day: "Day",
      realtime: "Real time",
      note: "Real time follows IST: day from 06:00 to 18:00.",
    },
    hud: {
      legend: "HUD opacity",
      note: "Dims the frame chrome. Content always stays at full contrast.",
    },
    recruiter: {
      legend: "Recruiter mode",
      action: "Switch to recruiter mode",
      note: "A one-page dossier with minimal motion.",
    },
    motion: {
      legend: "Motion",
      full: "Full",
      reduced: "Reduced",
      system: "Following your system setting.",
      saved: "Saved on this device.",
    },
    achievements: { legend: "Achievements", locked: "Locked", unlocked: "Unlocked" },
    explored: "Waypoints explored",
    reset: {
      action: "Reset progress",
      confirm: "Confirm reset",
      note: "Clears visited waypoints and achievements.",
      done: "Progress reset",
    },
  },
  palette: {
    title: "Command palette",
    placeholder: "Search waypoints, missions, actions…",
    empty: "No matches.",
    groups: { waypoint: "Waypoint", mission: "Mission", writing: "Writing", action: "Action" },
    goTo: "Go to",
    caseStudy: "case study",
    actions: {
      map: "Open waypoint map",
      settings: "Open settings",
      day: "Switch to day",
      night: "Switch to night",
      recruiter: "Recruiter mode",
      resume: "View resume as a page",
      commission: "Start a commission",
      copyEmail: "Copy email address",
    },
    copied: "Copied to clipboard",
    copyFailed: "Couldn't copy",
    footer: "↑↓ to move · Enter to open · Esc to close",
  },
} as const;
