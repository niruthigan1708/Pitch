import {
  copyFile,
  DocumentDirectoryPath,
  exists,
  mkdir,
  unlink,
} from '@dr.pogodin/react-native-fs';

/**
 * Diary photos live in the app's own document folder, not the picker's cache
 * (which the system may clear). Entries store the path relative to that
 * folder, because the absolute path can change between installs on iOS.
 */
const PHOTO_DIR = 'diary-photos';

function absolutePath(relative: string): string {
  return `${DocumentDirectoryPath}/${relative}`;
}

/** file:// URI for <Image>. */
export function photoUri(relative: string): string {
  return `file://${absolutePath(relative)}`;
}

function extensionOf(uri: string): string {
  const match = /\.(jpe?g|png|heic|webp)(?:\?|$)/i.exec(uri);
  return match ? match[1]!.toLowerCase() : 'jpg';
}

/** Copies a picked photo into app storage and returns its relative path. */
export async function savePhoto(sourceUri: string, name: string): Promise<string> {
  await mkdir(absolutePath(PHOTO_DIR));
  const relative = `${PHOTO_DIR}/${name}.${extensionOf(sourceUri)}`;
  // copyFile wants a plain path for files; content:// URIs are passed as-is.
  const source = sourceUri.startsWith('file://')
    ? decodeURIComponent(sourceUri.slice('file://'.length))
    : sourceUri;
  await copyFile(source, absolutePath(relative));
  return relative;
}

/** Deletes photos; a missing file is fine and never throws. */
export async function deletePhotos(relatives: readonly string[]): Promise<void> {
  await Promise.all(
    relatives.map(async relative => {
      try {
        const path = absolutePath(relative);
        if (await exists(path)) {
          await unlink(path);
        }
      } catch {
        // Best effort: a leftover file is harmless, a crash is not.
      }
    }),
  );
}
