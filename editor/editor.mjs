import { projectPicker, readFilm } from './project-picker.mjs';
import { activate, readProject, saveProject } from './projects.mjs';
import { bundle } from './bundle.mjs';
import { studio } from './studio.mjs';
import { caption } from './lyrics.mjs';
import { icon } from './icons.mjs';
import { setupHub, star, plug } from './hub.mjs?v=studio4';
import {
  fps,
  clamp,
  lengthOf,
  atFrame,
  split,
  retime,
  tempo,
  clock,
  dimensions,
  paint,
} from './engine.mjs';
import { schedule, soundTracks } from './audio.mjs';
import {
  newProject,
  newClip,
  demo,
  projectFiles,
  mediaFile,
  musicFile,
  fileIn,
  forgetExcept,
} from './media.mjs';
const $ = (id) => document.getElementById(id),
  monitor = $('monitor');
const desktop = false;
const phone = matchMedia('(max-width: 740px), (max-height: 590px) and (pointer: coarse)');
const pane = (name) => {
  $('workspace').dataset.mobilePane = name;
  for (const b of document.querySelectorAll('.mobileTabs button')) b.setAttribute('aria-pressed', String(b.dataset.pane === name));
};
const assets = new Map(),
  songs = new Map(),
  undo = [],
  redo = [];
let p = newProject(),
  selected = 0,
  head = 0,
  scale = 1,
  running = false,
  playing = null,
  context,
  stopAudio,
  transportStart,
  notice,
  saveQueue = Promise.resolve(),
  rev = 0,
  busy = false,
  saveFailed = false,
  saving = false,
  active = null;
const current = () => p.clips[selected],
  song = () => songs.get(p.sound),
  total = () => lengthOf(p.clips),
  startOf = (i) => lengthOf(p.clips.slice(0, i));
function toast(message) {
  $('toast').textContent = message;
  $('toast').hidden = false;
  clearTimeout(notice);
  notice = setTimeout(() => ($('toast').hidden = true), 4500);
}
window.onunhandledrejection = (e) => toast(e.reason?.message || 'Could not complete this action.');
function savedStatus() {
  const status = $('saved');
  status.classList.toggle('warning', saveFailed);
  status.textContent = saveFailed
    ? 'Unsaved · Open Projects'
    : saving
      ? 'Saving…'
      : active
        ? 'Saved in this browser'
        : 'Not saved yet';
  status.title = saveFailed
    ? 'Open Projects to retry or download a backup.'
    : active
      ? 'Version ' + active.revision + ' · ' + new Date(active.updated).toLocaleString()
      : '';
}
const coverOf = (project, media) =>
  media.get(project.clips[0]?.id ?? project.library[0])?.cover || null;
function save() {
  const n = ++rev,
    snapshot = structuredClone(p),
    cover = coverOf(snapshot, assets);
  saving = true;
  savedStatus();
  saveQueue = saveQueue
    .catch(() => {})
    .then(async () => {
      const result = await saveProject(snapshot, active, projectFiles, cover);
      active = result.row;
      if (result.conflict)
        toast('Another tab changed this project. Your edit was saved as a recovered copy.');
    });
  saveQueue.then(
    () => {
      if (n === rev) {
        saving = saveFailed = false;
        savedStatus();
      }
    },
    () => {
      if (n === rev) {
        saving = false;
        saveFailed = true;
        savedStatus();
        toast('Could not save locally. Open Projects to retry or save a file with media.');
      }
    },
  );
  return saveQueue;
}
async function leave(url) {
  pause();
  if (saveFailed) await save();
  else await saveQueue;
  location.href = url;
}
document.querySelector('header a.brand')?.addEventListener('click', (event) => {
  event.preventDefault();
  leave('/').catch(() => toast('Save your project before leaving. Open Projects to retry or download a copy.'));
});
const hub = setupHub({
  desktop,
  onOpen: pause,
  people: () => p.cast || [],
  getReference: (id) => assets.get(id),
  aspect: () => p.aspect,
  onAdd: desktop
    ? async (shots) => {
        const board = await fetch('/api/board').then((r) => r.json());
        if (board.length + shots.length > 40)
          throw Error('Your storyboard holds 40 shots. Save the list or make space.');
        sessionStorage.setItem('studio:add', JSON.stringify(shots));
        await leave('/#append');
      }
    : undefined,
});
$('desk').hidden = !desktop;
$('desk').onclick = () => leave('/');
$('direct').insertAdjacentHTML('afterbegin', star);
$('links').insertAdjacentHTML('afterbegin', plug);
$('direct').onclick = () => hub();
$('links').onclick = () => hub(true);
document.querySelectorAll('.memberLink').forEach(link=>{
  link.addEventListener('click',e=>{
    e.preventDefault();
    leave('/?member-editor').catch(()=>toast('Open Projects to retry saving before switching workspaces.'));
  });
});
function push() {
  pause();
  undo.push({ p: structuredClone(p), selected, head });
  if (undo.length > 40) undo.shift();
  redo.length = 0;
}
function historyStep(from, to) {
  if (!from.length) return;
  pause();
  to.push({ p, selected, head });
  ({ p, selected, head } = from.pop());
  draw();
  save();
}
$('undo').onclick = () => historyStep(undo, redo);
$('redo').onclick = () => historyStep(redo, undo);
function commit(fn, jump = false) {
  push();
  try {
    fn();
  } catch (e) {
    ({ p, selected, head } = undo.pop());
    draw();
    throw e;
  }
  if (jump) head = startOf(selected);
  draw();
  save();
}
let playAttempt = 0;
let audioClock = false;
const nowPlaying = () => audioClock ? context.currentTime : performance.now() / 1000;
function pause() {
  ++playAttempt;
  running = false;
  playing?.pause();
  playing = null;
  stopAudio?.();
  stopAudio = null;
  $('play').innerHTML = icon('play');
  $('play').ariaLabel = 'Play';
}
function player() {
  const pos = atFrame(p.clips, head);
  if (!pos) return paint(monitor, null);
  const { clip: c, local } = pos,
    a = assets.get(c.id),
    el = a.el;
  if (playing && playing !== el) {
    playing.pause();
    playing = null;
  }
  if (!a.still) {
    const time = (c.in + local) / fps;
    if (playing !== el || !running || Math.abs(el.currentTime - time) > 0.12) {
      if (Math.abs(el.currentTime - time) > 0.006) {
        el.onseeked = () => {
          if (!running && atFrame(p.clips, head)?.clip === c) {
            paint(monitor, el, c);
            caption(monitor, p, head);
          }
        };
        el.currentTime = time;
      }
    }
    if (running && playing !== el) {
      playing = el;
      el.play().catch(() => {});
    }
    if (el.readyState < 2) return;
  }
  paint(monitor, el, c);
  caption(monitor, p, head);
}
function point() {
  $('current').textContent = clock(head);
  const x = 5 + (head / Math.max(1, total())) * ($('timeline').clientWidth - 10);
  $('head').style.left = x + 'px';
  const sc = $('scroll');
  if (running && (x > sc.scrollLeft + sc.clientWidth - 8 || x < sc.scrollLeft))
    sc.scrollLeft = Math.max(0, x - 40);
  $('split').disabled = !atFrame(p.clips, head)?.local || head >= total();
  player();
}
function tick() {
  if (!running) return;
  let next = Math.floor((nowPlaying() - transportStart) * fps);
  if (next >= total()) {
    head = total();
    pause();
    point();
    return;
  }
  if (next !== head) {
    const idx = atFrame(p.clips, next)?.index;
    head = next;
    if (idx !== undefined && idx !== selected) {
      selected = idx;
      inspect();
      highlight();
    }
    point();
  }
  requestAnimationFrame(tick);
}
async function play() {
  if (running) { pause(); return; }
  if (!total() || busy) return;
  const attempt = ++playAttempt;
  if (head >= total()) head = 0;
  const tracks = soundTracks(p, assets, song()?.audio);
  audioClock = tracks.length > 0;
  try {
    if (audioClock) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) throw Error('Audio playback is not supported in this browser.');
      context ??= new Audio();
      await context.resume();
      if (attempt !== playAttempt || busy) return;
      stopAudio = schedule(context, tracks, head / fps);
    }
    if (attempt !== playAttempt || busy) return;
    running = true;
    transportStart = nowPlaying() - head / fps;
    $('play').innerHTML = icon('pause');
    $('play').ariaLabel = 'Pause';
    point();
    requestAnimationFrame(tick);
  } catch (error) {
    if (attempt === playAttempt) { pause(); toast(error.message || 'Could not start playback. Tap Play to retry.'); }
  }
}
$('play').onclick = monitor.onclick = play;
const preview = $('screen');
function expanded(on) {
  preview.classList.toggle('expanded', on);
  document.body.classList.toggle('preview-expanded', on);
  $('exitPreview').hidden = !on && document.fullscreenElement !== preview;
}
async function closePreview() {
  if (document.fullscreenElement === preview) await document.exitFullscreen().catch(() => {});
  expanded(false);
}
$('exitPreview').onclick = closePreview;
$('full').onclick = async () => {
  if (document.fullscreenElement === preview || preview.classList.contains('expanded')) return closePreview();
  if (preview.requestFullscreen && document.fullscreenEnabled) {
    try { await preview.requestFullscreen(); $('exitPreview').hidden = false; return; } catch {}
  }
  expanded(true);
};
document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement) expanded(false);
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
});
function tab(music) {
  $('clipPanel').hidden = music;
  $('soundPanel').hidden = !music;
  $('clipTab').classList.toggle('active', !music);
  $('soundTab').classList.toggle('active', music);
  $('inspector').scrollTop = 0;
  if ($('workspace').dataset.mobilePane !== 'media') pane(music ? 'music' : 'clip');
}
$('clipTab').onclick = () => tab(false);
$('soundTab').onclick = () => tab(true);
for (const b of document.querySelectorAll('.mobileTabs button')) b.onclick = () => {
  const name = b.dataset.pane;
  pane(name);
  if (name !== 'media') tab(name === 'music');
};
function select(i, pos = startOf(i)) {
  pause();
  selected = clamp(i, 0, Math.max(0, p.clips.length - 1));
  head = clamp(pos, 0, total());
  tab(false);
  inspect();
  highlight();
  point();
}
$('back').onclick = () => {
  const v = atFrame(p.clips, head);
  if (v) select(v.local > 5 ? v.index : Math.max(0, v.index - 1));
};
$('next').onclick = () => {
  const v = atFrame(p.clips, head);
  if (v && v.index < p.clips.length - 1) select(v.index + 1);
};
const span = () => Math.max(1, $('timeline').clientWidth - 10);
function frameAt(e) {
  return clamp(
    Math.round(((e.clientX - $('timeline').getBoundingClientRect().left - 5) * total()) / span()),
    0,
    total(),
  );
}
$('ruler').onpointerdown = (e) => {
  pause();
  $('ruler').setPointerCapture(e.pointerId);
  head = frameAt(e);
  point();
};
$('ruler').onpointermove = (e) => {
  if ($('ruler').hasPointerCapture(e.pointerId)) {
    head = frameAt(e);
    point();
  }
};
$('ruler').onpointerup = (e) => {
  const f = frameAt(e);
  select(atFrame(p.clips, f)?.index || 0, f);
};
function waveform() {
  const a = song(),
    canvas = $('waveform'),
    ctx = canvas.getContext('2d');
  $('trackLabel').textContent = a ? a.name + '   ·   ' + p.bpm + ' BPM' : '+ Add music';
  canvas.width = Math.min(9200, span() * 1.5);
  canvas.height = 90;
  canvas.style.width = '100%';
  if (!a) return;
  const data = a.audio.getChannelData(0),
    sr = a.audio.sampleRate,
    step = (sr * (total() / fps || a.audio.duration)) / canvas.width;
  ctx.fillStyle = '#53bd9f';
  const width = canvas.width;
  for (let x = 0; x < width; x += 3) {
    const t = Math.floor(p.offset * sr + x * step);
    if (t >= data.length) break;
    let peak = 0;
    for (let j = 0; j < step * 3 && t + j < data.length; j += Math.max(1, Math.floor(step / 36)))
      peak = Math.max(peak, Math.abs(data[t + j]));
    const h = clamp(peak * 50, 1, 43);
    ctx.fillRect(x, 45 - h, 2, 2 * h);
  }
}
$('wave').onclick = (e) => {
  if (!song()) return $('audioFile').click();
  pause();
  tab(true);
  if (phone.matches) pane('music');
  head = frameAt(e);
  point();
};
function highlight() {
  [...$('clips').children].forEach((node, i) => node.classList.toggle('chosen', selected === i));
  $('moveEarlier').disabled = !current() || selected === 0;
  $('moveLater').disabled = !current() || selected >= p.clips.length - 1;
}
function timeline() {
  $('timeline').style.width = scale * 100 + '%';
  const len = total() || fps * 8;
  let step = 1;
  while ((len / fps / step) * 74 > span()) step *= 2;
  const ruler = $('ruler');
  ruler.replaceChildren();
  ruler.style.setProperty('--tick', (span() * fps * step) / len / 4 + 'px');
  for (let t = 0; t < len / fps; t += step) {
    if (t && span() * (1 - (t * fps) / len) < 35) break;
    const s = document.createElement('span');
    s.style.left = ((t * fps) / len) * 100 + '%';
    s.textContent = clock(t * fps).slice(0, 5);
    ruler.append(s);
  }
  $('clips').replaceChildren();
  p.clips.forEach((c, i) => {
    const a = assets.get(c.id),
      b = document.createElement('button'),
      s = document.createElement('span');
    b.style.width = (c.frames / len) * 100 + '%';
    b.style.backgroundImage = 'url("' + a.thumb + '")';
    const roles = (p.cast || []).filter((r) => r.takes.includes(c.id)).map((r) => r.name);
    if (roles.length) b.classList.add('marked');
    b.title =
      (roles.length ? roles.join(', ') + ' · ' : '') +
      a.name +
      ' · ' +
      clock(c.frames) +
      ' · Drag to reorder';
    s.textContent =
      String(i + 1).padStart(2, '0') + '  ' + (roles.length ? roles.join(' / ') : a.name);
    b.append(s);
    b.draggable = true;
    b.onclick = (e) => {
      select(i, e.detail ? clamp(frameAt(e), startOf(i), startOf(i) + c.frames - 1) : startOf(i));
      if (phone.matches) pane('clip');
    };
    b.ondragstart = (e) => {
      pause();
      e.dataTransfer.setData('text/clip', String(i));
      e.dataTransfer.effectAllowed = 'move';
    };
    b.ondragover = (e) => {
      if (e.dataTransfer.types.includes('text/clip')) {
        e.preventDefault();
        b.classList.add('over');
      }
    };
    b.ondragleave = () => b.classList.remove('over');
    b.ondrop = (e) => {
      b.classList.remove('over');
      const data = e.dataTransfer.getData('text/clip');
      if (!data) return;
      e.preventDefault();
      const from = +data;
      if (!Number.isInteger(from) || !p.clips[from] || from === i) return;
      commit(() => {
        p.clips.splice(i, 0, p.clips.splice(from, 1)[0]);
        selected = i;
      }, true);
    };
    $('clips').append(b);
  });
  highlight();
  waveform();
  point();
}
new ResizeObserver(() => {
  if (!busy) timeline();
}).observe($('scroll'));
$('plus').onclick = () => {
  scale = Math.min(16, scale * 2);
  timeline();
};
$('minus').onclick = () => {
  scale = Math.max(1, scale / 2);
  timeline();
};
$('fit').onclick = () => {
  scale = 1;
  timeline();
};
function moveClip(delta) {
  const to = selected + delta;
  if (!current() || to < 0 || to >= p.clips.length) return;
  commit(() => { p.clips.splice(to, 0, p.clips.splice(selected, 1)[0]); selected = to; }, true);
}
$('moveEarlier').onclick = () => moveClip(-1);
$('moveLater').onclick = () => moveClip(1);
function inspect() {
  const c = current(),
    a = assets.get(c?.id);
  $('clipName').textContent = a?.name || 'Choose a clip';
  $('details').disabled = !c;
  if (c) {
    $('trim').disabled = a.still;
    $('trim').max = (a.frames - 1) / fps;
    $('trim').value = +(c.in / fps).toFixed(3);
    $('len').max = a.still ? 60 : (a.frames - c.in) / fps;
    $('len').value = +(c.frames / fps).toFixed(3);
    $('caption').value = c.text;
    $('positionLabel').hidden = !c.text;
    $('position').value = c.align;
    $('look').value = c.grade;
    for (const k of ['zoom', 'pan', 'tilt']) $(k).value = c[k];
    $('zoomValue').textContent = c.zoom + '%';
    const ratio = monitor.width / monitor.height;
    $('panLabel').hidden = c.zoom === 100 && a.w / a.h <= ratio;
    $('tiltLabel').hidden = c.zoom === 100 && a.w / a.h >= ratio;
    $('clipVolumeLabel').hidden = !a.audio;
    $('clipVolume').value = c.volume;
    $('clipVolumeValue').textContent = c.volume + '%';
  }
  const track = song();
  $('musicName').textContent = track?.name || 'No music selected';
  $('musicFields').hidden = !track;
  if (track) {
    for (const k of ['volume', 'offset', 'bpm', 'beats']) $(k).value = p[k];
    $('offset').max = Math.max(0, track.audio.duration - 0.1);
    $('volumeValue').textContent = p.volume + '%';
    const diff = track.audio.duration - p.offset - total() / fps;
    $('musicInfo').textContent =
      (diff < -0.04 ? 'Music ends ' + (-diff).toFixed(1) + 's before the last frame. ' : '') +
      'Cut to beat adjusts clip lengths. Music stays at its original speed.';
  }
}
function draw() {
  head = clamp(head, 0, total());
  $('name').value = p.name;
  $('undo').disabled = !undo.length;
  $('redo').disabled = !redo.length;
  $('duplicate').disabled =
    $('remove').disabled =
    $('export').disabled =
    $('play').disabled =
      !total();
  $('empty').hidden = !!total();
  $('fresh').hidden = false;
  $('dropHint').hidden = p.library.length > 0;
  $('quickDemo').hidden = p.library.length > 0 || !!song();
  $('ratio').value = p.aspect;
  [monitor.width, monitor.height] = dimensions(p.aspect, phone.matches ? 540 : 720);
  $('duration').textContent = clock(total());
  $('total').textContent = p.library.length;
  $('stats').textContent = p.clips.length + ' clips   /   24 fps';
  $('assets').replaceChildren();
  for (const id of p.library) {
    const a = assets.get(id),
      b = document.createElement('button');
    b.className = 'thumb';
    b.title = 'Add ' + a.name;
    b.innerHTML = '<span><img alt=""><em></em><b>+</b></span><small></small>';
    b.querySelector('img').src = a.thumb;
    b.querySelector('em').textContent = a.still ? 'Still' : clock(a.frames).slice(0, 5);
    b.querySelector('small').textContent = a.name;
    b.onclick = () => {
      tab(false);
      commit(() => {
        selected = p.clips.length;
        p.clips.push(newClip(a));
      }, true);
    };
    $('assets').append(b);
  }
  $('song').lastChild.textContent = song() ? 'Replace music' : 'Add soundtrack';
  inspect();
  timeline();
}
$('split').onclick = () => {
  commit(() => (selected = split(p.clips, head)));
  tab(false);
};
$('duplicate').onclick = () =>
  commit(() => {
    p.clips.splice(selected + 1, 0, { ...current(), pin: null });
    selected++;
  }, true);
$('remove').onclick = () =>
  commit(() => {
    p.clips.splice(selected, 1);
    selected = Math.max(0, Math.min(selected, p.clips.length - 1));
  }, true);
$('ratio').onchange = () => commit(() => (p.aspect = $('ratio').value));
$('reset').onclick = () =>
  commit(() => (p.clips[selected] = newClip(assets.get(current().id))), true);
$('name').onchange = () => commit(() => (p.name = $('name').value.trim() || 'Untitled film'));
$('trim').onchange = () =>
  commit(() => {
    const c = current(),
      a = assets.get(c.id);
    c.in = clamp(Math.round(+$('trim').value * fps), 0, a.frames - 1);
    c.frames = Math.min(c.frames, a.frames - c.in);
  }, true);
$('len').onchange = () =>
  commit(() => {
    const c = current(),
      a = assets.get(c.id);
    c.frames = clamp(Math.round(+$('len').value * fps), 1, a.still ? 60 * fps : a.frames - c.in);
  }, true);
for (const [id, key] of [
  ['look', 'grade'],
  ['position', 'align'],
  ['zoom', 'zoom'],
  ['pan', 'pan'],
  ['tilt', 'tilt'],
  ['clipVolume', 'volume'],
  ['caption', 'text'],
]) {
  const el = $(id);
  if (el.type === 'range' || id === 'caption')
    el.oninput = () => {
      pause();
      if (atFrame(p.clips, head)?.index !== selected) head = startOf(selected);
      paint(monitor, assets.get(current().id).el, {
        ...current(),
        [key]: id === 'caption' ? el.value : +el.value,
      });
      if ($(id + 'Value')) $(id + 'Value').textContent = el.value + '%';
    };
  el.onchange = () =>
    commit(() => {
      current()[key] = el.type === 'range' ? +el.value : el.value;
      if (atFrame(p.clips, head)?.index !== selected) head = startOf(selected);
    });
}
for (const id of ['offset', 'volume', 'bpm', 'beats'])
  $(id).onchange = () =>
    commit(() => {
      const el = $(id),
        oldOffsetChange = clamp(+el.value, +el.min, +el.max) - p.offset;
      p[id] = id === 'beats' ? +el.value : clamp(+el.value, +el.min, +el.max);
      if (id === 'bpm') p.phase = 0;
      if (id === 'offset') {
        const period = 60 / p.bpm;
        p.phase = (p.phase - oldOffsetChange) % period;
        if (Math.abs(p.phase) > period / 2) p.phase -= Math.sign(p.phase) * period;
      }
    });
$('removeMusic').onclick = () =>
  commit(() => {
    p.sound = null;
    p.lyrics = [];
    p.script = '';
    p.lead = null;
    p.delay = 0;
    p.offset = 0;
  });
$('cutBeat').onclick = $('sync').onclick = () => {
  tab(true);
  if (phone.matches) pane('music');
  if (!song()) return $('audioFile').click();
  if (!total()) return toast('Add a clip first.');
  commit(() => {
    p.clips = retime(p.clips, assets, p.bpm, p.beats, p.phase);
    head = 0;
    selected = 0;
  });
  toast('Cuts aligned to ' + p.bpm + ' BPM · up to ' + p.beats + ' beats per clip');
};
function releaseAssets(media, keep) {
  for (const a of media.values()) {
    if (keep.get(a.id) === a) continue;
    if (!a.still) { a.el.pause(); a.el.removeAttribute('src'); a.el.load(); }
    URL.revokeObjectURL(a.url);
    URL.revokeObjectURL(a.thumb);
  }
}
// Decode and commit before letting go of the open edit or its undo stack.
async function load(pending, row = null, persist = false) {
  if (pending.sound === 'score') pending = { ...pending, sound: null };
  const staged = new Map();
  let music;
  try {
    const batchSize = phone.matches ? 2 : 4;
    for (let i = 0; i < pending.library.length; i += batchSize) {
      $('saved').textContent =
        'Opening ' + Math.min(i + batchSize, pending.library.length) + ' / ' + pending.library.length;
      if ($('projectDialog').open) picker.progress($('saved').textContent + ' media files…');
      const batch = await Promise.allSettled(
        pending.library
          .slice(i, i + batchSize)
          .map(async (id) => staged.set(id, assets.get(id) || (await mediaFile(id)))),
      );
      const failure = batch.find((r) => r.status === 'rejected');
      if (failure) throw failure.reason;
    }
    for (const c of pending.clips) {
      const a = staged.get(c.id);
      if (!a || (!a.still && c.in + c.frames > a.frames + 1))
        throw Error('Check the media length for this project.');
    }
    if ($('projectDialog').open) picker.progress('Preparing ' + pending.name + '…');
    music = songs.get(pending.sound) || (await musicFile(pending.sound));
    const cover = coverOf(pending, staged);
    if (row) await activate(row, cover);
    else if (persist) row = (await saveProject(pending, null, projectFiles, cover)).row;
  } catch (error) {
    releaseAssets(staged, assets);
    forgetExcept(new Set([...assets.keys(), ...songs.keys()]));
    savedStatus();
    throw error;
  }
  releaseAssets(assets, staged);
  assets.clear();
  songs.clear();
  for (const [id, a] of staged) assets.set(id, a);
  if (music) songs.set(pending.sound, music);
  forgetExcept(new Set([...pending.library, pending.sound]));
  p = pending;
  active = row;
  head = selected = 0;
  undo.length = redo.length = 0;
  scale = 1;
  $('scroll').scrollLeft = 0;
  draw();
  tab(false);
  savedStatus();
}
function lock(yes) {
  busy = yes;
  $('workspace').inert = yes;
  document.querySelector('header').inert = yes;
}
async function importFiles(items) {
  if (!items.length || busy) return;
  pause();
  lock(true);
  $('saved').textContent = 'Importing…';
  const loaded = [],
    errors = [];
  let music = null,
    detected = null;
  try {
    for (const blob of items) {
      try {
        const id = fileIn(blob, blob.name);
        if (
          blob.type.startsWith('audio/') ||
          /\.(wav|aiff|aif|flac|mp3|m4a|ogg)$/i.test(blob.name)
        ) {
          if (music) {
            errors.push('One soundtrack at a time.');
            continue;
          }
          const a = await musicFile(id);
          songs.set(id, a);
          music = id;
          detected = tempo(a.audio.getChannelData(0), a.audio.sampleRate);
        } else {
          const a = await mediaFile(id);
          assets.set(id, a);
          loaded.push(a);
        }
      } catch (e) {
        errors.push(e.message);
      }
    }
    if (loaded.length || music) {
      commit(() => {
        if (loaded.length) selected = p.clips.length;
        for (const a of loaded) {
          p.library.push(a.id);
          p.clips.push(newClip(a));
        }
        if (music) {
          p.sound = music;
          p.lyrics = [];
          p.script = '';
          p.lead = null;
          p.delay = 0;
          p.phase = detected?.phase || 0;
          p.bpm = detected?.bpm || 120;
          p.offset = 0;
        }
      }, !!loaded.length);
      tab(!!music);
      if (music)
        toast(
          detected
            ? 'Estimated ' + detected.bpm + ' BPM. Adjust the tempo before cutting if needed.'
            : 'Set the tempo manually before cutting.',
        );
      else if (loaded.some((a) => !a.still && !a.audio))
        toast('No playable audio detected on one or more clips. You can add music.');
    } else $('saved').textContent = 'Import failed';
    if (errors.length) toast(errors.join(' '));
  } finally {
    lock(false);
  }
}
$('import').onclick = $('empty').onclick = $('drop').onclick = () => $('files').click();
$('song').onclick = $('replaceMusic').onclick = () => $('audioFile').click();
for (const id of ['files', 'audioFile'])
  $(id).onchange = (e) => {
    const list = Array.from(e.target.files);
    e.target.value = '';
    importFiles(list);
  };
document.ondragover = (e) => {
  if (e.dataTransfer.types.includes('Files')) {
    e.preventDefault();
    document.body.classList.add('dragging');
  }
};
document.ondragleave = (e) => {
  if (!e.relatedTarget) document.body.classList.remove('dragging');
};
document.ondrop = (e) => {
  e.preventDefault();
  document.body.classList.remove('dragging');
  if (!document.querySelector('dialog[open]')) importFiles(Array.from(e.dataTransfer.files));
};
function rename() {
  $('name').focus();
  $('name').select();
}
const picker = projectPicker({
  desktop,
  pause,
  current: () => active,
  ready: () => saveQueue,
  retry: save,
  rename,
  switchTo: async (project, row) => {
    pause();
    lock(true);
    try {
      await saveQueue.catch(() => {
        throw Error('Retry the current save before switching projects.');
      });
      await load(project, row, true);
    } finally {
      lock(false);
    }
  },
  backup: () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(bundle(p, assets, song()));
    a.download = p.name + '.studio24';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  },
});
$('fresh').onclick = () => picker.show(true);
$('quickDemo').onclick = async () => { await picker.show(); if ($('projectDialog').open) $('demo').click(); };
const dialog = $('output');
let controller;
$('export').onclick = () => {
  pause();
  $('info').textContent = p.name + ' · ' + clock(total()) + ' · 24 fps';
  if (phone.matches) $('size').value = '720';
  $('result').textContent = phone.matches ? '720p is recommended on phones. Larger files may take longer or run out of memory.' : 'Encoded on this device. MP4 when supported, otherwise WebM.';
  $('download').hidden = $('progress').hidden = true;
  dialog.showModal();
};
$('closeOutput').onclick = () => dialog.close();
dialog.oncancel = (e) => {
  if (controller) e.preventDefault();
};
$('cancel').onclick = () => controller?.abort();
$('render').onclick = async () => {
  if (controller) return;
  controller = new AbortController();
  $('progress').value = 0;
  $('progress').hidden = $('cancel').hidden = false;
  $('closeOutput').disabled = $('size').disabled = $('render').hidden = $('download').hidden = true;
  $('result').textContent = 'Preparing video…';
  try {
    const { encode } = await import('./export.mjs');
    const { blob, ext } = await encode(
      p,
      assets,
      song()?.audio,
      +$('size').value,
      controller.signal,
      (fraction, format) => {
        $('progress').value = fraction;
        $('result').textContent =
          format.toUpperCase() + ' · ' + Math.round(fraction * 100) + '% complete';
      },
    );
    const a = $('download');
    if (a.href) URL.revokeObjectURL(a.href);
    a.href = URL.createObjectURL(blob);
    a.download =
      p.name
        .replace(/[^\p{L}\p{N} _-]/gu, '')
        .trim()
        .slice(0, 80) +
      '.' +
      ext;
    a.hidden = false;
    if (!phone.matches) a.click();
    else a.textContent = 'Save video';
    $('result').textContent =
      'Ready · ' + ext.toUpperCase() + ' · ' + (blob.size / 1e6).toFixed(1) + ' MB';
  } catch (e) {
    $('result').textContent = controller.signal.aborted ? 'Export canceled.' : e.message;
  } finally {
    controller = null;
    $('closeOutput').disabled = $('size').disabled = $('render').hidden = false;
    $('cancel').hidden = true;
  }
};
document.onkeydown = (e) => {
  if (e.key === 'Escape' && preview.classList.contains('expanded')) { closePreview(); return; }
  if (busy || document.querySelector('dialog[open]') || e.target.matches('input,textarea,select'))
    return;
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
    e.preventDefault();
    $(e.shiftKey ? 'redo' : 'undo').click();
    return;
  }
  if (e.metaKey || e.altKey || e.ctrlKey) return;
  if (e.code === 'Space') {
    e.preventDefault();
    play();
  }
  if (e.key.toLowerCase() === 's') $('split').click();
  if (e.key === 'Delete' || e.key === 'Backspace') $('remove').click();
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    const h = clamp(head + (e.key === 'ArrowLeft' ? -1 : 1), 0, total());
    select(atFrame(p.clips, h)?.index || 0, h);
  }
};
window.addEventListener('beforeunload', (e) => {
  const typing =
    ($('name') === document.activeElement && $('name').value !== p.name) ||
    ($('caption') === document.activeElement && $('caption').value !== current()?.text);
  if (saveFailed || controller || saving || typing) {
    e.preventDefault();
    e.returnValue = true;
  }
});
window.addEventListener('hashchange', () => {
  if (!busy && location.hash === '#projects' && !document.querySelector('dialog[open]')) {
    history.replaceState(null, '', location.pathname);
    picker.show();
  }
});
window.addEventListener('studio-storage-blocked', () => {
  $('saved').textContent = 'Close old Studio tabs';
  toast(
    'Save and close other Studio 24 tabs to finish upgrading your drafts. This tab will continue automatically.',
  );
});
async function init() {
  lock(true);
  const params = new URLSearchParams(location.search);
  const projectId = desktop && params.get('project');
  const take = desktop && params.get('take');
  const validTake = /^[a-f0-9-]{36}$/.test(take);
  const projects = location.hash === '#projects';
  let problem = '';
  try {
    const saved = await readProject();
    if (projectId && /^[a-f0-9-]{36}$/.test(projectId)) {
      try {
        await load(await readFilm(projectId), null, true);
        return;
      } catch (error) {
        problem = 'Could not import this film. ' + error.message;
      }
    }
    if (saved) await load(saved.project, saved.row);
    else await load(validTake || phone.matches || navigator.connection?.saveData ? newProject() : demo());
    if (validTake) {
      const res = await fetch('/files/' + take + '.mp4');
      if (!res.ok) throw Error('Take unavailable.');
      const file = new File([await res.blob()], 'Take ' + take.slice(0, 6) + '.mp4', {
        type: 'video/mp4',
      });
      lock(false);
      await importFiles([file]);
    }
  } catch (e) {
    problem =
      'Could not open the edit. ' + e.message + ' Try another project or an earlier version.';
    draw();
    savedStatus();
  } finally {
    lock(false);
    if (projects || validTake || projectId) history.replaceState(null, '', location.pathname);
  }
  if (projects || problem) await picker.show(false, problem);
}
studio({
  project: () => p,
  assets,
  music: song,
  stop: pause,
  desktop,
  toast,
  change: (draft, built) =>
    commit(() => {
      p = draft;
      if (built) {
        head = 0;
        selected = 0;
        scale = 1;
        tab(false);
      }
    }),
});
init();
