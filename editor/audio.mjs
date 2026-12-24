import { fps, lengthOf } from './engine.mjs';
export function soundTracks(project, assets, music) {
  const tracks = [];
  if (music && project.volume)
    tracks.push({
      audio: music,
      start: 0,
      src: project.offset,
      len: lengthOf(project.clips) / fps,
      volume: project.volume,
    });
  let cursor = 0;
  for (const c of project.clips) {
    const a = assets.get(c.id);
    if (c.volume && a.audio)
      tracks.push({
        audio: a.audio,
        start: cursor / fps,
        src: c.in / fps,
        len: c.frames / fps,
        volume: c.volume,
      });
    cursor += c.frames;
  }
  return tracks;
}
export function schedule(ctx, tracks, from) {
  const list = [],
    now = ctx.currentTime;
  for (const { audio, start, src, len, volume } of tracks) {
    const skip = Math.max(0, from - start),
      duration = Math.min(len - skip, audio.duration - src - skip);
    if (duration <= 0) continue;
    const s = ctx.createBufferSource(),
      gain = ctx.createGain();
    gain.gain.value = volume / 100;
    s.buffer = audio;
    s.connect(gain);
    gain.connect(ctx.destination);
    s.start(now + Math.max(0, start - from), src + skip, duration);
    list.push(s);
  }
  return () => list.forEach((s) => s.stop());
}
export async function mix(tracks, frames) {
  if (!tracks.length) return null;
  const ctx = new OfflineAudioContext(2, Math.ceil((48000 * frames) / fps), 48000);
  schedule(ctx, tracks, 0);
  return ctx.startRendering();
}
