"use client";
import { useSyncExternalStore } from "react";

const MIN = 60_000;
const subscribe = (cb: () => void) => {
  const t = setInterval(cb, MIN / 2);
  return () => clearInterval(t);
};
const snapshot = () => Math.floor(Date.now() / MIN) * MIN;

/** Current time in Ubud (UTC+8, no daylight saving). Null while server-rendering. */
export function useBaliNow() {
  const now = useSyncExternalStore<number | null>(subscribe, snapshot, () => null);
  if (now === null) return null;
  const d = new Date(now + 8 * 60 * MIN);
  return { iso: d.toISOString().slice(0, 10), day: d.getUTCDay(), hour: d.getUTCHours() + d.getUTCMinutes() / 60 };
}
