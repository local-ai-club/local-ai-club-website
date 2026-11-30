import { useSyncExternalStore } from "react";

const URL_CHANGE_EVENT = "local-ai:url-state";

function subscribeUrlSearch(onStoreChange: () => void): () => void {
  window.addEventListener("popstate", onStoreChange);
  window.addEventListener(URL_CHANGE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("popstate", onStoreChange);
    window.removeEventListener(URL_CHANGE_EVENT, onStoreChange);
  };
}

function getClientSearch(): string {
  return window.location.search;
}

function getServerSearch(): string {
  return "";
}

export function useUrlSearch(): URLSearchParams {
  const search = useSyncExternalStore(
    subscribeUrlSearch,
    getClientSearch,
    getServerSearch,
  );
  return new URLSearchParams(search);
}

export function replaceUrlParams(
  updates: Record<string, string | null | undefined>,
): void {
  if (typeof window === "undefined") return;

  const url = new URL(window.location.href);
  for (const [key, value] of Object.entries(updates)) {
    if (!value) {
      url.searchParams.delete(key);
    } else {
      url.searchParams.set(key, value);
    }
  }

  const nextHref = `${url.pathname}${url.search}${url.hash}`;
  const currentHref = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (nextHref !== currentHref) {
    window.history.replaceState(window.history.state, "", nextHref);
    window.dispatchEvent(new Event(URL_CHANGE_EVENT));
  }
}
