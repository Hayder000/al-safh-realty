'use client';

import { useCallback, useSyncExternalStore } from 'react';

const SEARCH_CHANGE_EVENT = 'al-safh:search-change';

function subscribe(onStoreChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('popstate', onStoreChange);
  window.addEventListener(SEARCH_CHANGE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener('popstate', onStoreChange);
    window.removeEventListener(SEARCH_CHANGE_EVENT, onStoreChange);
  };
}

function getSearchSnapshot(): string {
  if (typeof window === 'undefined') return '';
  return window.location.search;
}

function getServerSnapshot(): string {
  return '';
}

export function useClientQueryParam(key: string): [string, (nextValue: string | null) => void] {
  const search = useSyncExternalStore(subscribe, getSearchSnapshot, getServerSnapshot);
  const value = new URLSearchParams(search).get(key)?.trim() ?? '';

  const setParam = useCallback(
    (nextValue: string | null) => {
      if (typeof window === 'undefined') return;
      const params = new URLSearchParams(window.location.search);
      if (nextValue) {
        params.set(key, nextValue);
      } else {
        params.delete(key);
      }
      const query = params.toString();
      const nextUrl = query ? `${window.location.pathname}?${query}` : window.location.pathname;
      window.history.replaceState(null, '', nextUrl);
      window.dispatchEvent(new Event(SEARCH_CHANGE_EVENT));
    },
    [key],
  );

  return [value, setParam];
}
