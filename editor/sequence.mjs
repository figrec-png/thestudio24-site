import { fps, clamp, lengthOf } from './engine.mjs';
// Score candidate beats with local attack energy. Always leave enough material for the remaining shots.
function attacks(audio, start) {
  const data = audio.getChannelData(0),
    sr = audio.sampleRate;
  function energy(frame) {
    const pos = Math.round((start + frame / fps) * sr),
      window = Math.round(sr * 0.065);
    let sum = 0;
    for (let i = pos; i < Math.min(data.length, pos + window); i += 4) if (i >= 0) sum += data[i] ** 2;
    return Math.sqrt(sum / window);
  }
  const memo = new Map();
  return (f) => {
    if (!memo.has(f)) memo.set(f, Math.min(1, 12 * Math.max(0, energy(f) - energy(f - 2))));
    return memo.get(f);
  };
}
export function assemble(project, assets, audio, { lead = 0, bpm = project.bpm, pace = 'story' } = {}) {
  if (!audio || audio.duration <= project.offset) throw Error('Add a soundtrack first.');
  if (!(bpm >= 40 && bpm <= 240)) throw Error('Check the tempo.');
  const end = Math.ceil((audio.duration - project.offset) * fps - 1e-5);
  const start = Math.round(lead * fps);
  const usage = new Map();
  const clips = project.clips
    .filter((c) => !c.skip)
    .map((c) => {
      const person = project.cast?.find((r) => r.seed === c.actor);
      if (!person || person.takes.includes(c.id)) return c;
      const eligible = person.takes.filter((id) => assets.has(id));
      if (!eligible.length) throw Error('Approve a reference for ' + person.name + '.');
      const index = usage.get(c.actor) || 0;
      usage.set(c.actor, index + 1);
      return { ...c, id: eligible[index % eligible.length], in: 0 };
    });
  if (!clips.length) throw Error('Include at least one shot.');
  if (start < 0 || start >= end) throw Error('Set the first beat inside the song.');
  const step = (fps * 60) / bpm,
    attack = attacks(audio, project.offset),
    result = [];
  const limit = (c) => (assets.get(c.id).still ? 60 * fps : assets.get(c.id).frames - c.in);
  const boundaries = [];
  for (let i = 0; i < clips.length; i++) {
    const pin = clips[i].pin;
    if (i === 0 || pin != null) {
      const frame = pin == null ? 0 : Math.round(pin * fps);
      if (
        (!i && frame !== 0) ||
        frame < 0 ||
        frame >= end ||
        !Number.isFinite(frame) ||
        (i && frame <= boundaries.at(-1).frame)
      )
        throw Error('Check pin order at shot ' + (i + 1) + '. The first shot must start at zero.');
      boundaries.push({ i, frame });
    }
  }
  boundaries.push({ i: clips.length, frame: end });
  for (let k = 1; k < boundaries.length; k++) {
    const { i, frame } = boundaries[k - 1],
      stop = boundaries[k].frame,
      len = stop - frame;
    const pool = clips.slice(i, boundaries[k].i);
    if (len < pool.length) throw Error('Too many shots between pins.');
    let seq = pool.slice(),
      avail = seq.reduce((n, c) => n + limit(c), 0);
    const spacing = step * ({ story: 8, flow: 4, fast: 2 }[pace] || 8);
    const desired = pace === 'story' ? seq.length : Math.max(seq.length, Math.round(len / spacing));
    let cursor = 0;
    while (avail < len || seq.length < desired) {
      if (seq.length > 2000) throw Error('Use longer footage or a shorter song.');
      const c = pool[cursor++ % pool.length];
      if (limit(c) < 1) throw Error('A source is too short.');
      seq.push({ ...c, pin: null });
      avail += limit(c);
    }
    let now = frame;
    for (let ix = 0; ix < seq.length; ix++) {
      const c = seq[ix],
        max = limit(c),
        left = seq.length - ix;
      avail -= max;
      const avg = (stop - now) / left,
        minimum = Math.max(1, Math.min(max, Math.floor(avg * 0.48)));
      const lo = Math.max(now + minimum, stop - avail),
        hi = Math.min(stop - (left - 1), now + max);
      let ideal = now + avg;
      if (hi < lo) throw Error('Not enough footage between pins.');
      let best = clamp(Math.round(ideal), lo, hi);
      if (left > 1) {
        let score = Infinity;
        for (let n = Math.ceil((lo - start - 0.49) / step); n <= (hi - start + 0.49) / step; n++) {
          const beat = Math.round(start + n * step);
          if (beat < lo || beat > hi) continue;
          const cost =
            Math.abs(beat - ideal) / Math.max(1, avg) -
            attack(beat) * 0.32 -
            (n % 4 === 0 ? 0.11 : n % 2 === 0 ? 0.055 : 0);
          if (cost < score) {
            score = cost;
            best = beat;
          }
        }
      } else best = stop;
      result.push({ ...c, frames: best - now, volume: 0 });
      now = best;
    }
  }
  if (lengthOf(result) !== end) throw Error('Could not fit the soundtrack.');
  return result;
}
