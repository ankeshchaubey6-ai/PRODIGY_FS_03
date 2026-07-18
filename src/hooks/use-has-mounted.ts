import { useEffect, useState } from "react";

/**
 * Returns true only after the component has mounted on the client.
 * Use this to gate rendering of values derived from persisted client
 * state (e.g. the Zustand cart store) so server-rendered markup matches
 * the initial client render and React doesn't throw a hydration warning.
 */
export function useHasMounted(): boolean {
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  return hasMounted;
}
