import { useEffect, useEffectEvent } from "react";

// Skip the discarded Strict Mode mount before sending an initial request.
export function useInitialLoad(load) {
  const start = useEffectEvent(load);
  useEffect(() => {
    let mounted = true;
    queueMicrotask(() => {
      if (mounted) void start();
    });
    return () => {
      mounted = false;
    };
  }, []);
}
