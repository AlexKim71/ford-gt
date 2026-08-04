import type { DriveMode } from '../content';

export type { DriveMode };

type Listener = (m: DriveMode) => void;

const listeners = new Set<Listener>();
let current: DriveMode = 'comfort';

/** Page-wide drive-mode state. CSS and animated sections subscribe to this. */
export const modes = {
  get current(): DriveMode {
    return current;
  },
  set(m: DriveMode): void {
    if (m === current) return;
    current = m;
    for (const fn of listeners) fn(m);
  },
  on(fn: Listener): () => void {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
};
