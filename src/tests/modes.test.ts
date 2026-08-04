import { describe, it, expect } from 'vitest';
import { modes } from '../ui/modes';

describe('modes store', () => {
  it('notifies subscribers once per change and honors unsubscribe', () => {
    const seen: string[] = [];
    const off = modes.on((m) => seen.push(m));

    modes.set('track');
    modes.set('track'); // dedup — no second notification

    off();
    modes.set('vmax'); // after unsubscribe — not seen

    expect(seen).toEqual(['track']);
    expect(modes.current).toBe('vmax');
  });
});
