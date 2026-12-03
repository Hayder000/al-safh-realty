'use client';

import { useCallback, useSyncExternalStore } from 'react';

const STORAGE_KEY = 'al_safh_saved_v1';
const CHANGE_EVENT = 'al-safh:saved-change';
const EMPTY_IDS: string[] = [];

let cachedRaw: string | null = null;
let cachedParsed: string[] = EMPTY_IDS;

function readSavedIds(): string[] {
  if (typeof window === 'undefined') return EMPTY_IDS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    if (!raw) {
      cachedRaw = null;
      cachedParsed = EMPTY_IDS;
      return EMPTY_IDS;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      cachedRaw = raw;
      cachedParsed = EMPTY_IDS;
      return EMPTY_IDS;
    }
    const normalized = parsed.filter((item): item is string => typeof item === 'string');
    cachedRaw = raw;
    cachedParsed = normalized;
    return normalized;
  } catch {
    return EMPTY_IDS;
  }
}

function writeSavedIds(ids: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    const unique = Array.from(new Set(ids));
    const serialized = JSON.stringify(unique);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedParsed = unique;
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // Ignore storage quota or private browsing errors gracefully.
  }
}

function subscribe(onStoreChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY) {
      onStoreChange();
    }
  };
  window.addEventListener(CHANGE_EVENT, onStoreChange);
  window.addEventListener('storage', handleStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onStoreChange);
    window.removeEventListener('storage', handleStorage);
  };
}

function getServerSnapshot(): string[] {
  return EMPTY_IDS;
}

export function useSavedListings() {
  const savedIds = useSyncExternalStore(subscribe, readSavedIds, getServerSnapshot);

  const isSaved = useCallback((id: string) => savedIds.includes(id), [savedIds]);

  const toggleSaved = useCallback((id: string) => {
    const current = readSavedIds();
    const next = current.includes(id)
      ? current.filter((existing) => existing !== id)
      : [...current, id];
    writeSavedIds(next);
  }, []);

  const removeSaved = useCallback((id: string) => {
    const current = readSavedIds();
    writeSavedIds(current.filter((existing) => existing !== id));
  }, []);

  const clearAll = useCallback(() => {
    writeSavedIds([]);
  }, []);

  return {
    savedIds,
    count: savedIds.length,
    isSaved,
    toggleSaved,
    removeSaved,
    clearAll,
  };
}
