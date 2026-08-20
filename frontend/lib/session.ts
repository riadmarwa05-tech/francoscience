"use client";

import { useSyncExternalStore } from "react";
import { clearSession, getStoredUser, persistSession } from "@/lib/auth";
import type { User } from "@/lib/types";

/**
 * Reactive session store built on useSyncExternalStore.
 * Keeps the UI in sync with the auth session without cascading renders.
 */
let userCache: User | null = null;
let initialized = false;
const listeners = new Set<() => void>();

function readUser(): User | null {
  if (typeof window === "undefined") return null;
  if (!initialized) {
    userCache = getStoredUser();
    initialized = true;
  }
  return userCache;
}

function subscribe(callback: () => void): () => void {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

function emit(): void {
  listeners.forEach((callback) => callback());
}

export function saveSession(token: string, user: User): void {
  persistSession(token, user);
  userCache = user;
  initialized = true;
  emit();
}

export function destroySession(): void {
  clearSession();
  userCache = null;
  emit();
}

export function useSessionUser(): User | null {
  return useSyncExternalStore(subscribe, readUser, () => null);
}