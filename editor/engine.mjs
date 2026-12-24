export const fps = 24;
export const clamp = (n, min, max) => Math.max(min, Math.min(n, max));
export const lengthOf = (clips) => clips.reduce((n, c) => n + c.frames, 0);
export function atFrame(clips, head) {
  let start = 0;
  for (let i = 0; i < clips.length; i++) {
    const c = clips[i];
    if (head < start + c.frames || i === clips.length - 1)
      return { clip: c, index: i, start, local: clamp(head - start, 0, c.frames - 1) };
    start += c.frames;
  }
}
export function split(clips, head) {
  const pos = atFrame(clips, head);
  if (!pos?.local || head >= lengthOf(clips))
    throw Error('Place the playhead inside a clip to split it.');
  const { clip, local, index } = pos;
  clips.splice(
    index,
    1,
    { ...clip, frames: local },
    { ...clip, pin: null, in: clip.in + local, frames: clip.frames - local },
  );
  return index + 1;
}
export function retime(clips, assets, bpm, beats, phase = 0) {
  if (!(bpm >= 40 && bpm <= 240 && beats >= 1 && beats <= 16))
    throw Error('Choose a tempo from 40 to 240 BPM.');
  const step = (60 * fps) / bpm;
  let cursor = 0;
  return clips.map((clip, i) => {
    const asset = assets.get(clip.id),
      limit = asset.still ? 60 * fps : asset.frames - clip.in;
    const ideal = phase * fps + (Math.round((cursor - phase * fps) / step) + beats) * step;
    const target = Math.min(
      ideal,
      phase * fps + Math.floor((cursor + limit - phase * fps + 1e-5) / step) * step,
    );
    const frames = clamp(Math.round(target) - cursor, 1, limit);
    if (target <= cursor + 0.5)
      throw Error('Clip ' + (i + 1) + ' has less than one beat left. Trim it or choose a faster tempo.');
    cursor += frames;
    return { ...clip, frames };
  });
}
// Evaluate each pulse over multiple bars so a single syncopated hit cannot set the tempo.
export function tempo(samples, rate) {
  const size = Math.min(18000, Math.floor((samples.length * 100) / rate));
  const env = new Float32Array(size);
  let bass = 0,
    previous = 0,
    old = 0,
    oldLow = 0,
    oldHi = 0;
  for (let i = 0; i < size; i++) {
    let sum = 0,
      low = 0,
      hi = 0;
    for (let j = Math.floor((i * rate) / 100); j < Math.floor(((i + 1) * rate) / 100); j++) {
      const x = samples[j];
      bass += (x - bass) * Math.min(1, 750 / rate);
      sum += x * x;
      low += bass * bass;
      hi += (x - previous) ** 2;
      previous = x;
    }
    sum = Math.sqrt(sum);
    low = Math.sqrt(low);
    hi = Math.sqrt(hi);
    env[i] = Math.max(0, sum - old) + 1.5 * Math.max(0, low - oldLow) + Math.max(0, hi - oldHi);
    old = sum;
    oldLow = low;
    oldHi = hi;
  }
  const mean = env.reduce((n, x) => n + x, 0) / size;
  if (size < 100 || !(mean > 1e-6)) return null;
  for (let i = 0; i < size; i++) env[i] = Math.min(8, env[i] / mean) - 1;
  const cache = new Map();
  function corr(k) {
    if (cache.has(k)) return cache.get(k);
    if (k > size * 0.7) return 0;
    let s = 0,
      d = 0;
    for (let i = k; i < size; i++) {
      s += env[i] * env[i - k];
      d += env[i] ** 2 + env[i - k] ** 2;
    }
    const value = (s * 2) / (d + 1e-6);
    cache.set(k, value);
    return value;
  }
  let best = 0,
    bpm = 0;
  for (let candidate = 70; candidate <= 180; candidate++) {
    const step = 6000 / candidate;
    let score = 0;
    for (const n of [1, 2, 3, 4, 6, 8, 12, 16]) {
      const k = step * n,
        lag = Math.floor(k);
      const value = corr(lag) * (1 - k + lag) + corr(lag + 1) * (k - lag);
      score += value * (n === 1 ? 2 : 1);
    }
    if (score > best) {
      best = score;
      bpm = candidate;
    }
  }
  if (best < 0.29) return null;
  const period = 6000 / bpm;
  let phase = 0,
    score = -Infinity;
  for (let k = 0; k < period; k++) {
    let sum = 0;
    for (let i = k; i < size - 0.5; i += period) sum += env[Math.round(i)];
    if (sum > score) {
      score = sum;
      phase = k;
    }
  }
  if (phase > period / 2) phase -= period;
  return { bpm, phase: phase / 100 };
}
export function clock(frame) {
  const p = (n) => String(Math.floor(n)).padStart(2, '0');
  return [frame / fps / 60, (frame / fps) % 60, frame % fps].map(p).join(':');
}
export function dimensions(aspect, size) {
  const wide = Math.round((size * 16) / 9);
  return aspect === 'wide' ? [wide, size] : aspect === 'tall' ? [size, wide] : [size, size];
}
export function paint(canvas, media, c) {
  const x = canvas.getContext('2d'),
    w = canvas.width,
    h = canvas.height;
  x.fillStyle = '#08090c';
  x.fillRect(0, 0, w, h);
  if (!media) return;
  const sw = media.videoWidth || media.naturalWidth || media.width,
    sh = media.videoHeight || media.naturalHeight || media.height;
  if (!sw || !sh) return;
  const scale = (Math.max(w / sw, h / sh) * c.zoom) / 100;
  x.save();
  x.filter =
    {
      cold: 'saturate(85%) hue-rotate(14deg) contrast(111%)',
      amber: 'sepia(28%) saturate(142%) contrast(107%)',
      mono: 'grayscale(100%) contrast(113%)',
    }[c.grade] || 'none';
  x.drawImage(
    media,
    ((w - sw * scale) * c.pan) / 100,
    ((h - sh * scale) * c.tilt) / 100,
    sw * scale,
    sh * scale,
  );
  x.restore();
  if (c.text.trim()) {
    const bottom = c.align === 'lower',
      size = Math.min(h * 0.11, w * 0.1);
    x.save();
    x.fillStyle = '#fff';
    x.textBaseline = 'middle';
    x.textAlign = bottom ? 'left' : 'center';
    x.shadowColor = 'rgba(0,0,0,.8)';
    x.shadowBlur = size * 0.16;
    x.shadowOffsetY = size * 0.04;
    x.font = '700 ' + size + 'px "Helvetica Neue",Arial,sans-serif';
    x.letterSpacing = size * 0.06 + 'px';
    const factor = Math.min(1, (w * 0.86) / x.measureText(c.text).width);
    x.translate(w * (bottom ? 0.072 : 0.5), h * (bottom ? 0.85 : 0.5));
    x.scale(factor, factor);
    x.fillText(c.text, 0, 0);
    x.restore();
  }
}
