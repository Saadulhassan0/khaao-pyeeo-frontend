import { useEffect, useEffectEvent } from "react";

// Only read-only dashboard loaders opt in. Keep the form and its drafts mounted.
export function useInitialLoad(load, live = false) {
  const start = useEffectEvent((background) => background ? load(true) : load());
  useEffect(() => {
    let mounted = true, running = false, queued = false, timer;
    async function run(background) {
      if (!mounted) return;
      if (running || (background && document.hidden)) {
        queued = true;
        return;
      }
      queued = false;
      running = true;
      try {
        await start(background);
      } finally {
        running = false;
        if (mounted && queued && !document.hidden) refresh();
      }
    }
    function refresh() {
      clearTimeout(timer);
      timer = setTimeout(() => run(true), 250);
    }
    function visible() {
      if (!document.hidden) refresh();
    }
    queueMicrotask(() => run(false));
    let interval;
    if (live) {
      window.addEventListener("kp:update", refresh);
      window.addEventListener("online", refresh);
      document.addEventListener("visibilitychange", visible);
      interval = setInterval(visible, 90000);
    }
    return () => {
      mounted = false;
      clearTimeout(timer);
      clearInterval(interval);
      window.removeEventListener("kp:update", refresh);
      window.removeEventListener("online", refresh);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [live]);
}
