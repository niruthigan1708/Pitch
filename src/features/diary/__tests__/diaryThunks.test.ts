import * as fs from '@dr.pogodin/react-native-fs';
import { createSlicePersister } from '../../../app/persistence';
import {
  PERSISTED_SLICE_REVIVERS,
  PERSISTED_SLICES,
  setupStore,
  type RootState,
} from '../../../app/store';
import type { KeyValueStorage } from '../../../shared/utils/storage';
import { addFavourite } from '../../favourites/favouritesSlice';
import {
  deleteDiaryEntry,
  removeFavouriteWithDiary,
  saveDiaryEntry,
} from '../diaryThunks';

// The in-memory fs mock from jest.setup.js keeps its files in __files.
const files = (fs as unknown as { __files: Set<string> }).__files;
const DOCS = fs.DocumentDirectoryPath;

const rahane = {
  id: '34170751',
  kind: 'player' as const,
  title: 'Ajinkya Rahane',
  subtitle: 'Batsman · India',
};

function memoryStorage(): KeyValueStorage {
  const data = new Map<string, string>();
  return {
    getString: key => data.get(key),
    set: (key, value) => {
      data.set(key, value);
    },
    remove: key => {
      data.delete(key);
    },
  };
}

function launch(storage: KeyValueStorage = memoryStorage()) {
  const persister = createSlicePersister<RootState>(
    storage,
    PERSISTED_SLICES,
    PERSISTED_SLICE_REVIVERS,
  );
  const store = setupStore(persister.load());
  const detach = persister.attach(store);
  return { store, detach, storage };
}

beforeEach(() => files.clear());

describe('diary thunks', () => {
  it('saves a new entry with its photo copied into app storage', async () => {
    const { store } = launch();
    store.dispatch(addFavourite(rahane));
    const entry = await store
      .dispatch(
        saveDiaryEntry({
          itemKey: 'player:34170751',
          text: '  Lovely cover drive  ',
          date: '2026-12-01',
          photoChange: { type: 'replace', sourceUri: 'file:///cache/pick.jpg' },
        }),
      )
      .unwrap();

    expect(entry.text).toBe('Lovely cover drive');
    expect(entry.photo).toMatch(/^diary-photos\/.+\.jpg$/);
    expect(files.has(`${DOCS}/${entry.photo}`)).toBe(true);
    expect(store.getState().diary.byId[entry.id]).toEqual(entry);
  });

  it('deletes the old photo when it is replaced, and again when removed', async () => {
    const { store } = launch();
    const first = await store
      .dispatch(
        saveDiaryEntry({
          itemKey: 'player:34170751',
          text: 'Day one',
          date: '2026-12-01',
          photoChange: { type: 'replace', sourceUri: 'file:///cache/1.jpg' },
        }),
      )
      .unwrap();
    const firstFile = `${DOCS}/${first.photo}`;

    // Keeping the photo while editing text leaves the file alone.
    const kept = await store
      .dispatch(
        saveDiaryEntry({
          itemKey: 'player:34170751',
          entryId: first.id,
          text: 'Day one, edited',
          date: '2026-12-01',
          photoChange: { type: 'keep' },
        }),
      )
      .unwrap();
    expect(kept.photo).toBe(first.photo);
    expect(files.has(firstFile)).toBe(true);
    expect(kept.createdAt).toBe(first.createdAt);

    const replaced = await store
      .dispatch(
        saveDiaryEntry({
          itemKey: 'player:34170751',
          entryId: first.id,
          text: 'Day one',
          date: '2026-12-01',
          photoChange: { type: 'replace', sourceUri: 'file:///cache/2.png' },
        }),
      )
      .unwrap();
    expect(files.has(firstFile)).toBe(false);
    expect(files.has(`${DOCS}/${replaced.photo}`)).toBe(true);

    const removed = await store
      .dispatch(
        saveDiaryEntry({
          itemKey: 'player:34170751',
          entryId: first.id,
          text: 'Day one',
          date: '2026-12-01',
          photoChange: { type: 'remove' },
        }),
      )
      .unwrap();
    expect(removed.photo).toBeUndefined();
    expect(files.size).toBe(0);
  });

  it('deletes an entry and its photo', async () => {
    const { store } = launch();
    const saved = await store
      .dispatch(
        saveDiaryEntry({
          itemKey: 'player:34170751',
          text: 'To delete',
          date: '2026-12-01',
          photoChange: { type: 'replace', sourceUri: 'file:///cache/x.jpg' },
        }),
      )
      .unwrap();
    await store.dispatch(deleteDiaryEntry(saved.id));
    expect(store.getState().diary.byId).toEqual({});
    expect(files.size).toBe(0);
  });

  it('unfavouriting removes that favourite, its entries and photos only', async () => {
    const { store } = launch();
    store.dispatch(addFavourite(rahane));
    store.dispatch(
      addFavourite({ id: '1', kind: 'team', title: 'Team', subtitle: '' }),
    );
    for (const sourceUri of ['file:///cache/a.jpg', 'file:///cache/b.jpg']) {
      await store.dispatch(
        saveDiaryEntry({
          itemKey: 'player:34170751',
          text: 'Entry',
          date: '2026-12-01',
          photoChange: { type: 'replace', sourceUri },
        }),
      );
    }
    const other = await store
      .dispatch(
        saveDiaryEntry({
          itemKey: 'team:1',
          text: 'Other item',
          date: '2026-12-01',
          photoChange: { type: 'replace', sourceUri: 'file:///cache/c.jpg' },
        }),
      )
      .unwrap();

    await store.dispatch(
      removeFavouriteWithDiary({ kind: 'player', id: '34170751' }),
    );

    const state = store.getState();
    expect(state.favourites.order).toEqual(['team:1']);
    expect(Object.keys(state.diary.byId)).toEqual([other.id]);
    expect([...files]).toEqual([`${DOCS}/${other.photo}`]);
  });

  it('diary entries survive a full restart', async () => {
    const first = launch();
    const saved = await first.store
      .dispatch(
        saveDiaryEntry({
          itemKey: 'player:34170751',
          text: 'Remember me',
          date: '2026-12-01',
          photoChange: { type: 'keep' },
        }),
      )
      .unwrap();
    first.detach();

    const second = launch(first.storage);
    expect(second.store.getState().diary.byId[saved.id]).toEqual(saved);
    second.detach();
  });

  it('refuses to edit an entry that no longer exists', async () => {
    const { store } = launch();
    const result = await store.dispatch(
      saveDiaryEntry({
        itemKey: 'player:34170751',
        entryId: 'gone',
        text: 'Edit',
        date: '2026-12-01',
        photoChange: { type: 'keep' },
      }),
    );
    expect(result.meta.requestStatus).toBe('rejected');
    expect(store.getState().diary.byId).toEqual({});
  });
});
