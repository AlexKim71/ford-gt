/** Animation-facing constants. Copy lives in index.html (semantic DOM is the source of truth). */
export const NUM = {
  vmax: 216,
  hp: 647,
  hpLate: 660,
  zeroSixty: 3.0,
  quarterMile: 10.8,
  units: 1350,
  yearFrom: 1966,
  yearTo: 2016,
} as const;

export type DriveMode = 'comfort' | 'track' | 'vmax';

export const MODE_NOTES: Record<DriveMode, string> = {
  comfort: 'Ride height 4.7″ · wing stowed · gulf calm',
  track: 'Dropped to 2.8″ · wing deployed · dampers solid',
  vmax: 'Wing stowed for drag · vents shut · one job: 216',
};
