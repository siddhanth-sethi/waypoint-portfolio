import { describe, expect, it } from "vitest";
import {
  allow,
  create,
  dropSocket,
  REAL,
  setAbuse,
  setClickhouse,
  setPaused,
  setWorker,
  step,
  throughput,
  type State,
} from "./logport";

const run = (s: State, seconds: number) => {
  for (let i = 0; i < seconds * 20; i++) step(s, 0.05);
  return s;
};

describe("LogPort simulation mirrors LogPort's code", () => {
  it("normal traffic is never rate-limited, and logs flow end to end", () => {
    const s = run(create(120), 30);
    expect(s.totals.rejected).toBe(0);
    expect(s.totals.accepted).toBeGreaterThan(80);
    expect(s.totals.rows).toBeGreaterThan(2500);
    expect(s.queue).toBeLessThan(REAL.batchSize * 2); // the worker keeps up at 120 logs/s
    expect(throughput(s)).toBeGreaterThan(60);
  });

  it("the sliding window allows exactly 20 requests per key per 10s", () => {
    const s = create();
    let ok = 0;
    for (let i = 0; i < 25; i++) {
      s.t = i * 0.1;
      if (allow(s, "svc-a")) ok++;
    }
    expect(ok).toBe(REAL.batchLimit);
    expect(allow(s, "svc-b")).toBe(true); // limits are per key
    // Rejected requests were recorded too, so the key stays locked out until all of them slide out.
    s.t = 10.05;
    expect(allow(s, "svc-a")).toBe(false);
    s.t = 12.6;
    expect(allow(s, "svc-a")).toBe(true);
  });

  it("abusing one API key rejects only that key's requests", () => {
    const s = create(120);
    run(s, 5);
    setAbuse(s, "svc-c");
    const before = s.totals.rejected;
    run(s, 20);
    expect(s.totals.rejected - before).toBeGreaterThan(40);
    expect(s.rejectedBy["svc-c"]).toBe(s.totals.rejected);
    expect(s.rejectedBy["svc-a"] + s.rejectedBy["svc-b"]).toBe(0);
  });

  it("stopping the worker grows the queue; restarting drains it", () => {
    const s = run(create(120), 5);
    setWorker(s, false);
    run(s, 10);
    const grown = s.queue;
    expect(grown).toBeGreaterThan(1000);
    setWorker(s, true);
    run(s, 15);
    expect(s.queue).toBeLessThan(grown / 2);
  });

  it("a failing insert backs off 500 → 1000 → 2000ms, then dead-letters the batch", () => {
    const s = run(create(120), 3);
    setClickhouse(s, true);
    const seen: number[] = [];
    for (let i = 0; i < 400 && !s.totals.dlq; i++) {
      step(s, 0.05);
      const r = s.worker.retry;
      if (r && !seen[r.attempt - 1]) seen[r.attempt - 1] = Math.round((r.until - s.t) * 1000);
    }
    expect(seen).toEqual([500, 1000, 2000]);
    run(s, 1);
    expect(s.totals.dlq).toBeGreaterThanOrEqual(REAL.batchSize);
    const rows = s.totals.rows;
    setClickhouse(s, false);
    run(s, 6);
    expect(s.totals.rows).toBeGreaterThan(rows);
  });

  it("the dashboard socket reconnects after exactly 3s and misses what was published meanwhile", () => {
    const s = run(create(120), 3);
    dropSocket(s);
    const t0 = s.t;
    while (!s.ws.connected) step(s, 0.05);
    expect(s.t - t0).toBeCloseTo(REAL.reconnectMs / 1000, 1);
    expect(s.totals.lost).toBeGreaterThan(0);
  });

  it("pausing the stream buffers incoming logs; resuming shows them", () => {
    const s = run(create(120), 3);
    setPaused(s, true);
    const shown = s.dash.shown;
    run(s, 5);
    expect(s.dash.shown).toBe(shown);
    expect(s.dash.pending).toBeGreaterThan(0);
    setPaused(s, false);
    expect(s.dash.pending).toBe(0);
    expect(s.dash.shown).toBeGreaterThan(shown);
  });

  it("the 2s flush timer persists partial batches at low rates", () => {
    const s = run(create(30), 12);
    expect(s.totals.rows).toBeGreaterThan(0);
    expect(s.worker.buffer).toBeLessThan(REAL.batchSize);
  });

  it("is deterministic for a given seed", () => {
    const a = run(create(150, 3), 10);
    const b = run(create(150, 3), 10);
    expect(a.totals).toEqual(b.totals);
  });
});
