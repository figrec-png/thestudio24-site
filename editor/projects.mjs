// Each edit contains only timeline data. A multi-entry index keeps a file alive
// while any project, archived project or earlier version still references it.
import { lengthOf } from './engine.mjs';

export const historyLimit = 12;
export function makeEdit(project, id = crypto.randomUUID(), revision = 1, updated = Date.now()) {
  const media = [...new Set([...project.library, project.sound].filter((v) => v?.length === 36))];
  return { id, revision, updated, project, media };
}
export function describe(edit, cover, recovered = false) {
  const { id, revision, updated, project } = edit;
  return {
    id,
    revision,
    updated,
    cover,
    recovered,
    archived: false,
    name: project.name,
    aspect: project.aspect,
    clips: project.clips.length,
    frames: lengthOf(project.clips),
  };
}
export function isCurrent(row, expected) {
  return !!row && row.id === expected?.id && row.revision === expected.revision && !row.archived;
}

// Derive labels from consecutive saves so older drafts need no annotations.
export function editLabel(edit, previous) {
  const p = edit.project,
    before = previous?.project;
  if (!before) return edit.revision === 1 ? 'First save' : 'Earliest saved edit';
  if (p.name !== before.name) return 'Renamed project';
  if (p.aspect !== before.aspect) return 'Changed format';
  if (p.sound !== before.sound) return p.sound ? 'Changed soundtrack' : 'Removed soundtrack';
  if (p.library.length !== before.library.length) return 'Changed media';
  if (p.clips.length !== before.clips.length) return 'Changed sequence';
  const clipIndex = p.clips.findIndex(
    (c, i) => JSON.stringify(c) !== JSON.stringify(before.clips[i]),
  );
  if (clipIndex >= 0) {
    const clip = p.clips[clipIndex],
      prior = before.clips[clipIndex];
    if (clip.id !== prior.id) return 'Changed sequence';
    const number = 'clip ' + (clipIndex + 1);
    if (clip.text !== prior.text) return 'Changed title on ' + number;
    if (clip.in !== prior.in || clip.frames !== prior.frames) return 'Trimmed ' + number;
    return 'Edited ' + number;
  }
  if (JSON.stringify(p.cast) !== JSON.stringify(before.cast)) return 'Changed characters';
  if (JSON.stringify(p.lyrics) !== JSON.stringify(before.lyrics)) return 'Changed captions';
  return 'Saved settings';
}

function result(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
let opening;
function database() {
  if (opening) return opening;
  opening = new Promise((resolve, reject) => {
    const request = indexedDB.open('studio24-cut', 2);
    request.onblocked = () => window.dispatchEvent(new Event('studio-storage-blocked'));
    request.onupgradeneeded = (e) => {
      const db = request.result;
      const files = e.oldVersion
        ? request.transaction.objectStore('studio')
        : db.createObjectStore('studio');
      const projects = db.createObjectStore('projects', { keyPath: 'id' });
      const edits = db.createObjectStore('edits', { keyPath: ['id', 'revision'] });
      edits.createIndex('media', 'media', { multiEntry: true });
      if (!e.oldVersion) return;
      // Move the v0.5 draft in the upgrade transaction. Leave its media in place.
      const draft = files.get('draft');
      draft.onsuccess = () => {
        if (!draft.result) return;
        const edit = makeEdit(draft.result);
        edits.add(edit);
        projects.add(describe(edit, null));
        files.put(edit.id, 'active');
        files.delete('draft');
      };
    };
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        db.close();
        opening = null;
      };
      resolve(db);
    };
    request.onerror = () => {
      opening = null;
      reject(request.error);
    };
  });
  return opening;
}

// Only await IndexedDB requests inside a transaction. Resolve after commit,
// so an aborted write never advances the editor's saved revision.
async function transaction(mode, action) {
  const db = await database();
  const tx = db.transaction(['studio', 'projects', 'edits'], mode);
  const done = new Promise((resolve, reject) => {
    tx.oncomplete = resolve;
    tx.onabort = () => reject(tx.error || Error('Local save was interrupted.'));
  });
  try {
    const value = await action(
      tx.objectStore('studio'),
      tx.objectStore('projects'),
      tx.objectStore('edits'),
    );
    await done;
    return value;
  } catch (error) {
    try {
      tx.abort();
    } catch {}
    await done.catch(() => {});
    throw error;
  }
}

export const readFile = (id) => transaction('readonly', (files) => result(files.get(id)));
export const listProjects = () => transaction('readonly', (_, rows) => result(rows.getAll()));
const range = (id) => IDBKeyRange.bound([id, 0], [id, Number.MAX_SAFE_INTEGER]);
export const versions = (id) =>
  transaction('readonly', async (_, rows, edits) =>
    (await result(edits.getAll(range(id)))).reverse(),
  );
export const readProject = (id) =>
  transaction('readonly', async (files, rows, edits) => {
    const key = id ?? (await result(files.get('active')));
    if (!key) return null;
    const row = await result(rows.get(key));
    if (!row || row.archived) return null;
    const edit = await result(edits.get([key, row.revision]));
    if (!edit) throw Error('This draft is unavailable. Try an earlier version.');
    return { row, project: edit.project };
  });
export const restore = async () => (await readProject())?.project;
const changed = () => Error('This project changed in another tab. Reopen Projects and try again.');
export function activate(row, cover) {
  return transaction('readwrite', async (files, rows) => {
    const current = await result(rows.get(row.id));
    if (!isCurrent(current, row)) throw changed();
    if (!current.cover && cover) rows.put({ ...current, cover });
    if (row.id !== (await result(files.get('active')))) files.put(row.id, 'active');
  });
}

async function release(files, edits, ids) {
  const index = edits.index('media');
  await Promise.all(
    [...ids].map(async (id) => {
      if (!(await result(index.count(id)))) files.delete(id);
    }),
  );
}
export function saveProject(project, expected, sources, cover) {
  return transaction('readwrite', async (files, rows, edits) => {
    const row = expected && (await result(rows.get(expected.id)));
    const conflict = !!expected && !isCurrent(row, expected);
    const edit =
      !expected || conflict ? makeEdit(project) : makeEdit(project, row.id, row.revision + 1);
    const summary = describe(edit, cover, conflict || row?.recovered);
    await Promise.all(
      edit.media.map(async (id) => {
        if (await result(files.getKey(id))) return;
        const file = sources.get(id);
        if (!file?.blob) throw Error('Missing source media. The last saved version is intact.');
        files.add(file, id);
      }),
    );
    edits.add(edit);
    rows.put(summary);
    files.put(edit.id, 'active');
    if (edit.revision > historyLimit + 1) {
      const key = [edit.id, edit.revision - historyLimit - 1];
      const expired = await result(edits.get(key));
      if (expired) {
        edits.delete(key);
        await release(files, edits, expired.media);
      }
    }
    return { row: summary, conflict };
  });
}

export function archiveProject(row, remove = false) {
  return transaction('readwrite', async (files, rows, edits) => {
    const current = await result(rows.get(row.id));
    if (!current || current.revision !== row.revision || current.archived !== row.archived)
      throw changed();
    if (row.id === (await result(files.get('active'))))
      throw Error('Open another project before archiving this one.');
    if (!remove) {
      rows.put({ ...current, archived: !current.archived });
      return;
    }
    if (!current.archived) throw Error('Archive this project first.');
    const all = await result(edits.getAll(range(row.id)));
    edits.delete(range(row.id));
    rows.delete(row.id);
    await release(files, edits, new Set(all.flatMap((edit) => edit.media)));
  });
}
