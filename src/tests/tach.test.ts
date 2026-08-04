import { describe, it, expect } from 'vitest';
import { mphFor } from '../ui/tach';

describe('mphFor', () => {
  it('clamps and scales scroll progress to 0..216 mph', () => {
    expect(mphFor(0)).toBe(0);
    expect(mphFor(1)).toBe(216);
    expect(mphFor(0.5)).toBe(108);
    expect(mphFor(-0.2)).toBe(0);
    expect(mphFor(1.7)).toBe(216);
  });

  it('returns integers', () => {
    expect(Number.isInteger(mphFor(0.333))).toBe(true);
  });
});
