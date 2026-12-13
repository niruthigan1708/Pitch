import { updatedAgo } from '../updatedAgo';

const MIN = 60 * 1000;
const NOW = 1_000_000_000_000;

describe('updatedAgo', () => {
  it.each([
    [0, 'Updated just now'],
    [-5 * MIN, 'Updated just now'],
    [59 * 1000, 'Updated just now'],
    [MIN, 'Updated 1 min ago'],
    [59 * MIN, 'Updated 59 min ago'],
    [60 * MIN, 'Updated 1 h ago'],
    [23 * 60 * MIN + 59 * MIN, 'Updated 23 h ago'],
    [24 * 60 * MIN, 'Updated 1 day ago'],
    [3 * 24 * 60 * MIN, 'Updated 3 days ago'],
  ])('%i ms old → %s', (age, label) => {
    expect(updatedAgo(NOW - age, NOW)).toBe(label);
  });
});
