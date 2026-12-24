import { readFile } from './projects.mjs';
export { restore } from './projects.mjs';
import { fps } from './engine.mjs';
const names = ['Eclipse', 'Daybreak', 'Orbit', 'The gate'];
export const newProject = () => ({
  name: 'Untitled film',
  clips: [],
  library: [],
  aspect: 'wide',
  sound: null,
  volume: 85,
  bpm: 120,
  beats: 4,
  phase: 0,
  offset: 0,
});
export const newClip = (a) => ({
  id: a.id,
  frames: a.frames,
  in: 0,
  grade: 'clean',
  text: '',
  align: 'center',
  zoom: 100,
  pan: 50,
  tilt: 50,
  volume: 100,
});
export function demo() {
  const p = newProject();
  p.name = 'Afterglow';
  p.library = ['s0', 's2', 's3', 's1'];
  p.clips = p.library.map((id, i) => ({
    ...newClip({ id, frames: 96 }),
    text: i === 0 ? 'AFTERGLOW' : '',
    align: 'lower',
  }));
  return p;
}
const files = new Map();
export const fileIn = (blob, name) => {
  const id = crypto.randomUUID();
  files.set(id, { blob, name });
  return id;
};
export const projectFiles = files;
async function source(id) {
  if (!files.has(id)) {
    if (/^s[0-3]$/.test(id)) {
      const idx = id[1],
        res = await fetch('/reel/' + idx + '.mp4');
      if (!res.ok) throw Error('Demo footage unavailable.');
      files.set(id, { blob: await res.blob(), name: names[idx] });
    } else {
      const item = await readFile(id);
      if (!item) throw Error('Media missing from this browser.');
      files.set(id, item);
    }
  }
  return files.get(id);
}
async function decode(blob) {
  return new OfflineAudioContext(2, 1, 48000).decodeAudioData(await blob.arrayBuffer());
}
export async function musicFile(id) {
  if (!id) return null;
  if (id === 'score') return null;
  const { blob, name } = await source(id);
  return { name, blob, audio: await decode(blob) };
}
export async function mediaFile(id) {
  const { name, blob } = await source(id),
    still = blob.type.startsWith('image/');
  const el = document.createElement(still ? 'img' : 'video'),
    url = URL.createObjectURL(blob);
  let audio = null;
  try {
    if (still) {
      el.src = url;
      await el.decode();
    } else {
      el.muted = true;
      el.playsInline = true;
      el.preload = 'auto';
      await new Promise((r, j) => {
        const timer = setTimeout(() => j(Error('Timeout')), 25000);
        el.onloadeddata = () => {
          clearTimeout(timer);
          r();
        };
        el.onerror = () => {
          clearTimeout(timer);
          j(Error('Decode error'));
        };
        el.src = url;
      });
      if (!el.videoWidth || !isFinite(el.duration) || el.duration < 1 / fps)
        throw Error('Invalid duration');
      if (id.length > 2) audio = await decode(blob).catch(() => null);
    }
    const canvas = document.createElement('canvas');
    canvas.width = 240;
    canvas.height = 135;
    const w = el.naturalWidth || el.videoWidth,
      h = el.naturalHeight || el.videoHeight,
      scale = Math.max(240 / w, 135 / h);
    canvas
      .getContext('2d')
      .drawImage(el, (240 - w * scale) / 2, (135 - h * scale) / 2, w * scale, h * scale);
    const cover = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.83));
    const thumb = URL.createObjectURL(cover);
    return {
      id,
      blob,
      el,
      name,
      still,
      frames: still ? 96 : Math.floor(el.duration * fps + 1e-3),
      thumb,
      cover,
      audio,
      url,
      w,
      h,
    };
  } catch {
    URL.revokeObjectURL(url);
    throw Error('Could not open ' + name + '. Try an H.264 MP4, JPEG or PNG.');
  }
}
export function forgetExcept(ids) {
  for (const id of files.keys()) if (!ids.has(id)) files.delete(id);
}
