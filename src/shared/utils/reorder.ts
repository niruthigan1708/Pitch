/**
 * Pure maths for drag-to-reorder lists. Rows can have different heights, so
 * every decision uses the measured layout of each row.
 */

export interface RowLayout {
  /** Top of the row inside the list container. */
  y: number;
  height: number;
}

/**
 * Where the dragged row would land if dropped now. `offset` is how far it has
 * moved from its resting place (positive is down). The row takes a neighbour's
 * slot once its centre passes that neighbour's centre.
 */
export function dropIndex(
  layouts: readonly RowLayout[],
  from: number,
  offset: number,
): number {
  const dragged = layouts[from];
  if (!dragged) {
    return from;
  }
  const centre = dragged.y + dragged.height / 2 + offset;
  const middle = (row: RowLayout) => row.y + row.height / 2;

  let to = from;
  for (let i = from + 1; i < layouts.length; i++) {
    if (centre > middle(layouts[i])) {
      to = i;
    } else {
      break;
    }
  }
  if (to !== from) {
    return to;
  }
  for (let i = from - 1; i >= 0; i--) {
    if (centre < middle(layouts[i])) {
      to = i;
    } else {
      break;
    }
  }
  return to;
}

/**
 * The position a row would show while one row is dragged from `from` to `to`:
 * rows in between slide one place towards the gap the dragged row left.
 */
export function previewIndex(index: number, from: number, to: number): number {
  if (index === from) {
    return to;
  }
  if (from < to && index > from && index <= to) {
    return index - 1;
  }
  if (to < from && index >= to && index < from) {
    return index + 1;
  }
  return index;
}

/**
 * How far a non-dragged row slides, in pixels, to make room. `step` is the
 * dragged row's height plus the gap between rows.
 */
export function shiftFor(
  index: number,
  from: number,
  to: number,
  step: number,
): number {
  if (index === from) {
    return 0;
  }
  return (previewIndex(index, from, to) - index) * step;
}
