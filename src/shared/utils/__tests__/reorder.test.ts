import { dropIndex, previewIndex, shiftFor, type RowLayout } from '../reorder';

/** Eleven rows, 100px tall with an 8px gap, like the XI list. */
const rows: RowLayout[] = Array.from({ length: 11 }, (_, i) => ({
  y: i * 108,
  height: 100,
}));

describe('dropIndex', () => {
  it('stays put for small moves', () => {
    expect(dropIndex(rows, 1, 0)).toBe(1);
    expect(dropIndex(rows, 1, 40)).toBe(1);
    expect(dropIndex(rows, 1, -40)).toBe(1);
  });

  it('takes the next slot once its centre passes the neighbour centre', () => {
    expect(dropIndex(rows, 1, 109)).toBe(2);
    expect(dropIndex(rows, 1, -109)).toBe(0);
  });

  it('moves a long way in one drag, e.g. 2nd to 10th', () => {
    expect(dropIndex(rows, 1, 8 * 108 + 1)).toBe(9);
  });

  it('clamps to the ends of the list', () => {
    expect(dropIndex(rows, 1, 5000)).toBe(10);
    expect(dropIndex(rows, 5, -5000)).toBe(0);
  });

  it('handles rows of different heights', () => {
    const mixed: RowLayout[] = [
      { y: 0, height: 100 },
      { y: 108, height: 140 }, // taller captain row
      { y: 256, height: 100 },
    ];
    // Row 0's centre (50) must pass row 1's centre (178).
    expect(dropIndex(mixed, 0, 120)).toBe(0);
    expect(dropIndex(mixed, 0, 130)).toBe(1);
  });

  it('returns the start index for an unknown row', () => {
    expect(dropIndex([], 3, 500)).toBe(3);
  });
});

describe('previewIndex', () => {
  it('shows rows between sliding up when dragging down', () => {
    // Dragging row 1 to row 4: rows 2..4 become 1..3.
    expect(previewIndex(1, 1, 4)).toBe(4);
    expect(previewIndex(2, 1, 4)).toBe(1);
    expect(previewIndex(4, 1, 4)).toBe(3);
    expect(previewIndex(5, 1, 4)).toBe(5);
    expect(previewIndex(0, 1, 4)).toBe(0);
  });

  it('shows rows between sliding down when dragging up', () => {
    expect(previewIndex(4, 4, 1)).toBe(1);
    expect(previewIndex(1, 4, 1)).toBe(2);
    expect(previewIndex(3, 4, 1)).toBe(4);
    expect(previewIndex(0, 4, 1)).toBe(0);
  });
});

describe('shiftFor', () => {
  it('slides affected rows by one step and leaves others', () => {
    expect(shiftFor(2, 1, 4, 108)).toBe(-108);
    expect(shiftFor(5, 1, 4, 108)).toBe(0);
    expect(shiftFor(2, 4, 1, 108)).toBe(108);
  });

  it('never shifts the dragged row itself', () => {
    expect(shiftFor(1, 1, 4, 108)).toBe(0);
  });
});
