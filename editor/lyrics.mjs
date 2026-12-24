import { fps, clamp } from './engine.mjs';
export async function listen(buffer) {
  if (!buffer || buffer.duration > 1200)
    throw Error('Choose a soundtrack up to 20 minutes for vocal sync.');
  const ctx = new OfflineAudioContext(1, Math.ceil(buffer.duration * 16000), 16000);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(ctx.destination);
  source.start(0);
  const mono = await ctx.startRendering();
  const response = await fetch('/api/vocals', {
    method: 'POST',
    headers: { 'X-Studio': '24', 'Content-Type': 'application/octet-stream' },
    body: mono.getChannelData(0),
  });
  const data = await response.json();
  if (!response.ok) throw Error(data.error);
  return data.words;
}
export function groupWords(words) {
  const rows = [];
  let line = [];
  const flush = () => {
    if (line.length)
      rows.push({ a: line[0].a, b: line.at(-1).b, text: line.map((w) => w.t).join(' '), words: line });
    line = [];
  };
  for (const w of words) {
    if (
      line.length &&
      (w.a - line.at(-1).b > 0.55 ||
        w.b - line[0].a > 4.4 ||
        line.length >= 7 ||
        line.map((x) => x.t).join(' ').length + w.t.length > 44)
    )
      flush();
    line.push(w);
    if (/[.!?]$/.test(w.t) || (/[,;]$/.test(w.t) && line.length >= 4)) flush();
  }
  flush();
  return rows;
}
const clean = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
// Match supplied words to the recording in order. An unmatched line stays off screen.
export function align(text, words) {
  const lines = text
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (!lines.length) return groupWords(words);
  const target = lines.flatMap((line, row) => line.split(/\s+/).map((t) => ({ t, row })));
  const n = target.length,
    m = words.length;
  if (n > 2500 || m > 5000) throw Error('Use a shorter lyrics file.');
  const trace = new Uint8Array((n + 1) * (m + 1));
  let prev = new Float32Array(m + 1);
  const source = words.map((w) => clean(w.t));
  for (let i = 1; i <= n; i++) {
    const cur = new Float32Array(m + 1),
      token = clean(target[i - 1].t);
    for (let j = 1; j <= m; j++) {
      const match = token && token === source[j - 1] ? prev[j - 1] + 1 : -1;
      const k = i * (m + 1) + j;
      if (match >= Math.max(prev[j], cur[j - 1])) {
        trace[k] = 1;
        cur[j] = match;
      } else if (prev[j] >= cur[j - 1]) {
        trace[k] = 2;
        cur[j] = prev[j];
      } else {
        trace[k] = 3;
        cur[j] = cur[j - 1];
      }
    }
    prev = cur;
  }
  let i = n,
    j = m;
  const pairs = lines.map(() => []);
  while (i && j) {
    const dir = trace[i * (m + 1) + j];
    if (dir === 1) {
      pairs[target[i - 1].row].unshift({ i: i - 1, j: j - 1 });
      i--;
      j--;
    } else if (dir === 2) i--;
    else j--;
  }
  let base = 0,
    last = -1;
  const rows = [];
  lines.forEach((line, row) => {
    const tokens = line.split(/\s+/),
      hits = pairs[row],
      offset = base;
    base += tokens.length;
    if (hits.length < Math.max(1, Math.ceil(tokens.length * 0.26))) return;
    const first = hits[0],
      end = hits.at(-1);
    let a = first.j,
      b = end.j;
    while (a > last + 1 && a > first.j - (first.i - offset) && words[a].a - words[a - 1].b < 0.36) a--;
    const next = pairs.slice(row + 1).find((x) => x.length)?.[0].j ?? m;
    while (b + 1 < next && b < end.j + base - end.i - 1 && words[b + 1].a - words[b].b < 0.36) b++;
    last = b;
    const mapped = tokens.map((t, k) => {
      const near = hits.find((h) => h.i === offset + k);
      const ix = near?.j ?? Math.round(a + ((b - a) * k) / Math.max(1, tokens.length - 1));
      return { ...words[ix], t };
    });
    rows.push({ a: words[a].a, b: words[b].b, text: line, words: mapped });
  });
  return rows;
}
export function timedLines(text, duration) {
  const rows = text
    .trim()
    .split(/\r?\n/)
    .filter((s) => s.trim())
    .map((s) => {
      const m = s.match(/^\s*\[(\d{1,3}):(\d{2}(?:\.\d+)?)\]\s*(.+)$/);
      if (!m || +m[2] >= 60) throw Error('Start each timed line with [mm:ss.xx].');
      return { a: +m[1] * 60 + +m[2], text: m[3].trim() };
    });
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    r.b = Math.min(r.a + 5, rows[i + 1]?.a ?? duration, duration);
    if (!(r.a < r.b)) throw Error('Check the order and length of your timed lines.');
  }
  return rows;
}
export function activeLine(project, frame) {
  if (!project.lyrics?.length || project.style === 'off') return;
  const t = frame / fps + project.offset - (project.delay || 0);
  const row = project.lyrics.find((line) => t >= line.a && t < line.b);
  if (row) return { row, t };
}
export function caption(canvas, project, frame) {
  const item = activeLine(project, frame);
  if (!item) return;
  const x = canvas.getContext('2d'),
    w = canvas.width,
    h = canvas.height;
  const { row, t } = item;
  x.save();
  const size = Math.min(h * 0.05, w * 0.06),
    max = w * 0.88;
  x.font = '650 ' + size + 'px "Helvetica Neue", Arial, sans-serif';
  x.textBaseline = 'middle';
  x.textAlign = 'left';
  const tokens = row.text.split(/\s+/),
    lines = [[]];
  let i = 0;
  for (const s of tokens) {
    const last = lines.at(-1);
    if (last.length && x.measureText([...last, s].join(' ')).width > max) lines.push([]);
    lines.at(-1).push(s);
  }
  const factor = Math.min(
    1,
    max / Math.max(...lines.map((l) => x.measureText(l.join(' ')).width)),
    (0.27 * h) / (size * lines.length * 1.2),
  );
  x.translate(w * 0.5, h * 0.875);
  x.scale(factor, factor);
  const widths = lines.map((l) => x.measureText(l.join(' ')).width),
    width = Math.max(...widths) + size * 0.88;
  x.fillStyle = 'rgba(5,8,11,.78)';
  x.beginPath();
  x.roundRect(
    -width / 2,
    -size * (0.76 + (lines.length - 1) * 1.21),
    width,
    size * (1.53 + (lines.length - 1) * 1.21),
    size * 0.23,
  );
  x.fill();
  lines.forEach((l, j) => {
    let left = -widths[j] / 2;
    for (const token of l) {
      const word = row.words?.[i++];
      x.fillStyle = project.style === 'follow' && word && t >= word.a && t < word.b ? '#ffab70' : '#fff';
      x.fillText(token, left, (j - lines.length + 1) * size * 1.21);
      left += x.measureText(token + ' ').width;
    }
  });
  x.restore();
}
export function srt(p, seconds) {
  const time = (t) => {
    const ms = Math.round(t * 1000);
    return new Date(ms).toISOString().slice(11, 23).replace('.', ',');
  };
  let i = 0;
  return (p.lyrics || [])
    .map((r) => {
      const pos = (t) => clamp(t - p.offset + (p.delay || 0), 0, seconds);
      const a = pos(r.a),
        b = pos(r.b);
      return b > a ? ++i + '\n' + time(a) + ' --> ' + time(b) + '\n' + r.text + '\n\n' : '';
    })
    .join('');
}
