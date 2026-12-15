"use client";
import { useSyncExternalStore } from "react";

/** The open menu chapter, shared by the shelf in the hero and the menu section. */
let slug = "breakfast";
const subs = new Set<() => void>();
export const openChapter = (s: string) => { slug = s; subs.forEach((f) => f()); };
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const useChapter = () => useSyncExternalStore(subscribe, () => slug, () => "breakfast");
