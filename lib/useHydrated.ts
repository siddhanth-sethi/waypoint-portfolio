// useHydrated — false during SSR and the hydration pass, true afterwards. No setState-in-effect.
import { useSyncExternalStore } from "react";

const noop = () => () => {};

export function useHydrated(): boolean {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}
