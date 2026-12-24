import { fileIn } from './media.mjs';
const signature = 'Studio24';
export function bundle(project, assets, music, { backup = false } = {}) {
  const entries = [],
    payloads = [];
  const append = (id, name, blob) => {
    if (!blob) throw Error('Missing source file.');
    entries.push({ id, name, type: blob.type, size: blob.size });
    payloads.push(blob);
  };
  for (const id of project.library) {
    if (id.length === 2) continue;
    const a = assets.get(id);
    append(id, a.name, a.blob);
  }
  if (project.sound && project.sound !== 'score') append(project.sound, music.name, music.blob);
  const meta = new TextEncoder().encode(JSON.stringify({ version: 1, project, entries }));
  // JSON whitespace reserves room for later edits without moving the media
  // inside a copy-on-write clone. All standard .studio24 readers accept it.
  const padded = backup
    ? Math.min(8000000, Math.ceil((meta.length + 8192) / 65536) * 65536)
    : meta.length;
  if (meta.length > padded) throw Error('Project metadata is too large for a backup.');
  const padding = new Uint8Array(padded - meta.length).fill(32);
  const length = new Uint8Array(4);
  new DataView(length.buffer).setUint32(0, padded, true);
  return new Blob([signature, length, meta, padding, ...payloads], {
    type: 'application/octet-stream',
  });
}
export async function unpack(file) {
  const fail = () => {
    throw Error('Invalid or unsupported Studio 24 project.');
  };
  if (file.size < 12 || (await file.slice(0, 8).text()) !== signature) fail();
  let at = 12;
  const bytes = new DataView(await file.slice(8, 12).arrayBuffer()).getUint32(0, true);
  if (bytes > 8000000 || at + bytes > file.size) fail();
  const { version, project: p, entries } = JSON.parse(await file.slice(at, at + bytes).text());
  at += bytes;
  if (
    version !== 1 ||
    !Array.isArray(entries) ||
    entries.length > 500 ||
    !Array.isArray(p?.library) ||
    !Array.isArray(p.clips) ||
    p.clips.length > 2500 ||
    !['wide', 'tall', 'square'].includes(p.aspect) ||
    typeof p.name !== 'string'
  )
    fail();
  const remap = new Map(['s0', 's1', 's2', 's3', 'score', null].map((id) => [id, id]));
  for (const { id, name, type, size } of entries) {
    if (
      typeof name !== 'string' ||
      typeof type !== 'string' ||
      !Number.isSafeInteger(size) ||
      size <= 0 ||
      size > file.size - at ||
      remap.has(id) ||
      !/^[a-f0-9-]{36}$/.test(id)
    )
      fail();
    const fileId = fileIn(file.slice(at, at + size, type), name.slice(0, 255));
    remap.set(id, fileId);
    at += size;
  }
  if (at !== file.size) fail();
  const asset = (id) => {
    const v = remap.get(id);
    if (!v || v === 'score') fail();
    return v;
  };
  p.library = p.library.map(asset);
  p.sound = remap.get(p.sound);
  if (p.sound === undefined) fail();
  if (
    ![p.bpm, p.offset, p.volume, p.beats, p.phase].every(Number.isFinite) ||
    p.offset < 0 ||
    p.volume < 0 ||
    p.volume > 100
  )
    fail();
  for (const c of p.clips) {
    c.id = asset(c.id);
    if (
      !p.library.includes(c.id) ||
      !Number.isSafeInteger(c.frames) ||
      c.frames < 1 ||
      c.frames > 24 * 3600 ||
      !Number.isSafeInteger(c.in) ||
      c.in < 0 ||
      typeof c.text !== 'string' ||
      ![c.volume, c.zoom, c.pan, c.tilt].every(Number.isFinite) ||
      c.volume < 0 ||
      c.volume > 100 ||
      c.zoom < 100 ||
      c.zoom > 250
    )
      fail();
  }
  for (const profile of p.cast || []) {
    profile.reference = asset(profile.reference);
    profile.takes = profile.takes.map(asset);
    if (profile.takes.some((id) => !p.library.includes(id))) fail();
    if (
      !p.library.includes(profile.reference) ||
      typeof profile.name !== 'string' ||
      typeof profile.description !== 'string' ||
      !Number.isInteger(profile.seed) ||
      profile.seed < 0 ||
      profile.seed > 4294967295
    )
      fail();
  }
  for (const row of p.lyrics || [])
    if (typeof row.text !== 'string' || row.text.length > 1000 || !(row.b > row.a)) fail();
  return p;
}
