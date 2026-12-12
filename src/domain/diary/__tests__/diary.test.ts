import {
  diaryEntrySchema,
  entriesForItem,
  formatEntryDate,
  initialDiaryState,
  newDiaryEntryId,
  photosToDeleteAfterSave,
  planFavouriteRemoval,
  rehydrateDiary,
  type DiaryEntry,
  type DiaryState,
} from '../diary';

function entry(overrides: Partial<DiaryEntry> & { id: string }): DiaryEntry {
  return {
    itemKey: 'player:1',
    text: 'Great innings',
    date: '2026-12-01',
    createdAt: 1,
    updatedAt: 1,
    ...overrides,
  };
}

function stateOf(...entries: DiaryEntry[]): DiaryState {
  return { byId: Object.fromEntries(entries.map(e => [e.id, e])) };
}

describe('diaryEntrySchema', () => {
  it('requires some text and trims it', () => {
    expect(diaryEntrySchema.safeParse({ text: '   ' }).success).toBe(false);
    const parsed = diaryEntrySchema.safeParse({ text: '  Six! \n' });
    expect(parsed.success && parsed.data.text).toBe('Six!');
  });

  it('limits the length', () => {
    expect(diaryEntrySchema.safeParse({ text: 'a'.repeat(2001) }).success).toBe(
      false,
    );
  });
});

describe('newDiaryEntryId', () => {
  it('is built from time and randomness', () => {
    expect(newDiaryEntryId(36, () => 0.5)).toBe('10-i');
    expect(newDiaryEntryId(1, () => 0.1)).not.toBe(
      newDiaryEntryId(1, () => 0.2),
    );
  });
});

describe('entriesForItem', () => {
  it('returns only that item, newest first', () => {
    const state = stateOf(
      entry({ id: 'a', createdAt: 1 }),
      entry({ id: 'b', createdAt: 3 }),
      entry({ id: 'c', itemKey: 'team:1', createdAt: 2 }),
    );
    expect(entriesForItem(state, 'player:1').map(e => e.id)).toEqual([
      'b',
      'a',
    ]);
  });
});

describe('planFavouriteRemoval (unfavourite cascade)', () => {
  const state = stateOf(
    entry({ id: 'a', photo: 'diary-photos/a.jpg' }),
    entry({ id: 'b' }),
    entry({ id: 'c', photo: 'diary-photos/c.jpg', createdAt: 5 }),
    // Same ID, different kind: must not be touched.
    entry({ id: 'd', itemKey: 'team:1', photo: 'diary-photos/d.jpg' }),
  );

  it('removes the entries and photos of that favourite only', () => {
    const plan = planFavouriteRemoval(state, 'player', '1');
    expect(plan.needsConfirmation).toBe(true);
    expect([...plan.entryIds].sort()).toEqual(['a', 'b', 'c']);
    expect([...plan.photos].sort()).toEqual([
      'diary-photos/a.jpg',
      'diary-photos/c.jpg',
    ]);
  });

  it('needs no confirmation when there are no entries', () => {
    expect(planFavouriteRemoval(state, 'ground', '1')).toEqual({
      entryIds: [],
      photos: [],
      needsConfirmation: false,
    });
  });
});

describe('photosToDeleteAfterSave', () => {
  it('deletes the old photo when replaced or removed', () => {
    expect(photosToDeleteAfterSave('old.jpg', 'new.jpg')).toEqual(['old.jpg']);
    expect(photosToDeleteAfterSave('old.jpg', undefined)).toEqual(['old.jpg']);
  });

  it('keeps a photo that is still used, and has nothing to do without one', () => {
    expect(photosToDeleteAfterSave('same.jpg', 'same.jpg')).toEqual([]);
    expect(photosToDeleteAfterSave(undefined, 'new.jpg')).toEqual([]);
  });
});

describe('entry dates', () => {
  it('sorts by the chosen day first, then by when it was written', () => {
    const state = stateOf(
      entry({ id: 'old-day', date: '2026-11-02', createdAt: 9 }),
      entry({ id: 'new-day', date: '2026-12-10', createdAt: 1 }),
      entry({ id: 'same-day-later', date: '2026-12-10', createdAt: 5 }),
    );
    expect(entriesForItem(state, 'player:1').map(e => e.id)).toEqual([
      'same-day-later',
      'new-day',
      'old-day',
    ]);
  });

  it('gives entries saved before dates existed the day they were written', () => {
    const written = new Date(2026, 11, 5, 18, 30).getTime();
    const old: Record<string, unknown> = {
      ...entry({ id: 'old', createdAt: written }),
    };
    delete old.date;
    const restored = rehydrateDiary({ byId: { old } });
    expect(restored.byId.old.date).toBe('2026-12-05');
  });

  it('replaces an invalid saved date', () => {
    const written = new Date(2026, 11, 5).getTime();
    const restored = rehydrateDiary({
      byId: {
        a: { ...entry({ id: 'a', createdAt: written }), date: '2026-02-30' },
      },
    });
    expect(restored.byId.a.date).toBe('2026-12-05');
  });
});

describe('rehydrateDiary', () => {
  it('restores valid entries unchanged', () => {
    const saved = stateOf(entry({ id: 'a', photo: 'diary-photos/a.jpg' }));
    expect(rehydrateDiary(JSON.parse(JSON.stringify(saved)))).toEqual(saved);
  });

  it('drops corrupt data and bad entries', () => {
    expect(rehydrateDiary(null)).toEqual(initialDiaryState);
    expect(rehydrateDiary({ byId: 'oops' })).toEqual(initialDiaryState);
    const restored = rehydrateDiary({
      byId: {
        good: entry({ id: 'good' }),
        badKey: { ...entry({ id: 'badKey' }), itemKey: 'coach:1' },
        noText: { ...entry({ id: 'noText' }), text: '  ' },
        junk: 5,
      },
    });
    expect(Object.keys(restored.byId)).toEqual(['good']);
  });
});

describe('formatEntryDate', () => {
  it('formats in local time', () => {
    const ms = new Date(2026, 11, 12, 9, 5).getTime();
    expect(formatEntryDate(ms)).toBe('12 Dec 2026, 09:05');
  });
});
