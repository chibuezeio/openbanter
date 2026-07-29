"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type LiveResource<T> = {
  data: T | null;
  error: string | null;
  /** True only until the first response for this url lands. */
  loading: boolean;
  updatedAt: number | null;
  refresh: () => Promise<void>;
};

type Snapshot<T> = {
  /** Which url produced this reading, so a url change can't show stale data. */
  url: string | null;
  data: T | null;
  error: string | null;
  updatedAt: number | null;
};

const EMPTY: Snapshot<never> = {
  url: null,
  data: null,
  error: null,
  updatedAt: null,
};

/**
 * Poll a JSON endpoint on an interval. Polling pauses while the tab is hidden
 * and catches up the moment it comes back, so a match centre left open in a
 * background tab stops calling the API until someone is actually watching.
 */
export function useLiveJson<T>(
  url: string | null,
  intervalMs = 15000
): LiveResource<T> {
  const [snapshot, setSnapshot] = useState<Snapshot<T>>(EMPTY);
  const mounted = useRef(true);

  const refresh = useCallback(async () => {
    if (!url) return;
    try {
      const res = await fetch(url, { cache: "no-store" });
      const body = await res.json();
      if (!mounted.current) return;
      if (!res.ok) throw new Error(body?.error || "Request failed");
      setSnapshot({ url, data: body as T, error: null, updatedAt: Date.now() });
    } catch (e) {
      if (!mounted.current) return;
      const message = e instanceof Error ? e.message : "Request failed";
      // Keep the last good reading on screen and just flag the failure.
      setSnapshot((prev) =>
        prev.url === url
          ? { ...prev, error: message }
          : { url, data: null, error: message, updatedAt: null }
      );
    }
  }, [url]);

  useEffect(() => {
    mounted.current = true;
    if (!url) return undefined;

    // Every setState in `refresh` runs after an await, so nothing is set
    // synchronously here — the lint rule just can't see through the async call.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();

    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") refresh();
    }, intervalMs);

    const onVisibility = () => {
      if (document.visibilityState === "visible") refresh();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      mounted.current = false;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [url, intervalMs, refresh]);

  const fresh = snapshot.url === url;

  return {
    data: fresh ? snapshot.data : null,
    error: fresh ? snapshot.error : null,
    loading: Boolean(url) && !fresh,
    updatedAt: fresh ? snapshot.updatedAt : null,
    refresh,
  };
}
