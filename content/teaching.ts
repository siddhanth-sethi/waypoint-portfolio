// teaching — Training Grounds (brief §10.06). Roles are real; the approach cards are the brief's draft
// (`[TEACHING_APPROACH]`); sessions and counters stay hidden until supplied.

export const teaching = {
  intro: "[TEACHING_INTRO]",
  roles: [
    { title: "Vice-President", org: "CODE, IIIT Agartala" },
    { title: "Design Team Lead", org: "Developers & Coders Club (DCC), NIT Agartala" },
  ],
  approach: [
    {
      title: "Intuition before syntax",
      body: "Start with why the idea works; the notation follows.",
    },
    { title: "Build it live", body: "Write the thing in front of the room, mistakes included." },
    {
      title: "Leave something reusable",
      body: "Every session ends with notes or code people can come back to.",
    },
  ],
  sessions: [] as { title: string; date: string; audience: string; href?: string }[],
  counters: { sessions: "[TEACHING_COUNT_SESSIONS]", students: "[TEACHING_COUNT_STUDENTS]" },
};
