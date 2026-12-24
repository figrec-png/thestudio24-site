// Browser sessions stay in this tab. No access token is put in a URL or shared cache.
const endpoint =
  'https://script.google.com/macros/s/AKfycbwxalNVKc92_i6uMhYkaOdtOCoamvR-Bo0KGsnuMDmdbXjkPV8I4EiafYDlzW1ynYoi/exec';
const slot = 'studio24-membership';
async function api(path, body = {}) {
  const token = path === 'subscribe' ? null : sessionStorage.getItem(slot);
  if (!token && path === 'me') return { member: false, admin: false, preview: false };
  const res = await fetch(endpoint, {
    method: 'POST',
    mode: 'cors',
    credentials: 'omit',
    redirect: 'follow',
    headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
    body: JSON.stringify({ ...body, token, path }),
    referrerPolicy: 'no-referrer',
  });
  if (!res.ok) throw Error('Studio 24 is unavailable. Please try again.');
  const result = await res.json();
  if (result.error) throw Error(result.error);
  if (result.token) sessionStorage.setItem(slot, result.token);
  if (path === 'logout' || (path === 'me' && !result.member)) sessionStorage.removeItem(slot);
  return result;
}
async function openEditor() {
  const data = await api('editor');
  const buffer = Uint8Array.from(atob(data.package), (ch) => ch.charCodeAt(0));
  const plain = new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'));
  const { program, html, css } = await new Response(plain).json();
  window.studioMember = api;
  window.studioWorkspace = data.workspace;
  for (const v of document.querySelectorAll('video')) v.pause();
  document.querySelectorAll('link[rel=stylesheet]').forEach((link) => link.remove());
  const style = document.createElement('style');
  style.textContent = css;
  document.head.append(style);
  document.title = 'Studio 24 · Previous workspace';
  document.body.innerHTML = html;
  const script = program.replaceAll(
    '/lib/mediabunny.min.mjs',
    location.origin + '/lib/mediabunny.min.mjs',
  );
  const url = URL.createObjectURL(new Blob([script], { type: 'text/javascript' }));
  try {
    await import(url);
  } finally {
    URL.revokeObjectURL(url);
  }
}
async function startEditor() {
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) location.reload();
  });
  const title = document.querySelector('h1'),
    copy = document.querySelector('.copy p');
  title.textContent = 'Opening Studio…';
  copy.textContent = 'Checking administrator access.';
  document.querySelector('nav').hidden = true;
  document.querySelector('.deck').hidden = true;
  for (const sec of document.querySelectorAll('.features, .showcase, .trust, .guides, footer'))
    sec.hidden = true;
  const home = document.getElementById('request');
  home.textContent = 'Back home';
  home.href = '/';
  try {
    const status = await api('me');
    if (!status.admin) {
      location.replace('/?admin');
      return;
    }
    await openEditor();
  } catch {
    if (document.body.contains(title)) {
      title.textContent = 'Studio is unavailable';
      copy.textContent = 'Please return home and try again.';
    } else location.replace('/');
  }
}

// Lightweight 16-second 120 BPM procedural Afterglow score (synthesized only if Sound is toggled on).
function synthScore(ctx) {
  const sr = ctx.sampleRate || 44100;
  const buffer = ctx.createBuffer(2, 16 * sr, sr);
  const freq = (n) => 440 * Math.pow(2, (n - 69) / 12);
  const chords = [
    [38, 57, 60, 65, 69],
    [34, 53, 57, 62, 65],
    [41, 57, 60, 64, 69],
    [36, 55, 60, 62, 67],
  ];
  const tau = 2 * Math.PI;
  let seed = 324,
    prev = 0;
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < data.length; i++) {
      const t = i / sr,
        bar = t % 4,
        q = t % 0.5,
        k = Math.floor(t / 4),
        c = chords[k],
        hat = t % 0.25;
      const bass = freq(c[0]),
        det = ch ? 1.002 : 0.998;
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const noise = seed / 2147483648 - 1;
      let v = 0.5 * Math.sin(tau * (47 * q + 1.8 * (1 - Math.exp(-42 * q)))) * Math.exp(-12 * q);
      v += 0.21 * Math.sin(tau * bass * bar * 0.5) * Math.min(1, bar * 8, (4 - bar) * 5, q * 9);
      const fade = Math.min(1, bar * 1.8, (4 - bar) * 1.6);
      for (let j = 1; j <= 4; j++) {
        const p = tau * freq(c[j]) * bar;
        v += 0.036 * (Math.sin(p) + 0.7 * Math.sin(det * p)) * fade * (0.52 + q);
      }
      const note = tau * freq(c[[1, 2, 4, 3, 2, 4, 3, 2][Math.floor(bar * 4) % 8]]) * hat * det;
      v +=
        0.146 *
        (Math.sin(note) + 0.28 * Math.sin(note * 2)) *
        Math.exp(-14 * hat) *
        Math.min(hat * 140, 1) *
        (ch === Math.floor(t * 4) % 2 ? 1 : 0.59);
      v += (noise - prev) * Math.exp(-59 * hat) * (q >= 0.25 ? 0.048 : 0.018);
      prev = noise;
      if (t % 1 > 0.5) v += 0.102 * noise * Math.exp(-23 * q);
      data[i] = v * Math.min(1, t * 240, (16 - t) * 1.8);
    }
  }
  return buffer;
}

const params = new URLSearchParams(location.search);
if (location.protocol !== 'https:' && location.hostname !== '127.0.0.1' && location.hostname !== 'localhost') {
  location.replace('https://thestudio24.com/');
} else if (['editor', 'signin', 'member-editor'].some((name) => params.has(name))) {
  location.replace('/editor/');
} else if (params.has('saved')) {
  await startEditor();
} else {
  const el = (id) => document.getElementById(id);
  const video = [...document.querySelectorAll('.film video')];
  let scene = 0,
    playing = false,
    animation,
    cursor = 0,
    generation = 0,
    soundOn = false,
    audioCtx = null,
    scoreBuf = null,
    scoreSrc = null;

  function stopScore() {
    try {
      scoreSrc?.stop();
    } catch {}
    scoreSrc = null;
  }
  async function startScoreAt(seconds) {
    stopScore();
    if (!soundOn || !playing) return;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    audioCtx ??= new AudioCtor();
    if (audioCtx.state === 'suspended') await audioCtx.resume().catch(() => {});
    scoreBuf ??= synthScore(audioCtx);
    if (!soundOn || !playing) return;
    const src = audioCtx.createBufferSource();
    const gain = audioCtx.createGain();
    gain.gain.value = 0.72;
    src.buffer = scoreBuf;
    src.loop = true;
    src.connect(gain);
    gain.connect(audioCtx.destination);
    src.start(0, Math.max(0, seconds % 16));
    scoreSrc = src;
  }

  const frames = video.map((v, i) => {
    v.muted = true;
    const cell = document.createElement('div'),
      img = document.createElement('img');
    img.src = v.poster;
    img.alt = '';
    img.decoding = 'async';
    cell.append(img);
    if (v.dataset.label) {
      const tag = document.createElement('em');
      tag.textContent = v.dataset.label;
      cell.append(tag);
    }
    el('frames').append(cell);
    v.addEventListener('loadedmetadata', () => {
      if (i === scene) v.currentTime = (cursor % 96) / 24;
    });
    v.addEventListener('ended', () => {
      if (playing && i === scene) seek(((scene + 1) % 4) * 96, true);
    });
    v.addEventListener('error', () => {
      if (i === scene) play(false);
    });
    return cell;
  });
  function ensureVideo(v) {
    if (!v.getAttribute('src')) {
      v.preload = 'auto';
      v.src = v.dataset.src;
    }
  }
  function preloadNext() {
    ensureVideo(video[(scene + 1) % video.length]);
  }
  function paint(f) {
    cursor = Math.max(0, Math.min(383, f));
    const pad = (n) => String(n).padStart(2, '0');
    el('tc').textContent = '00:' + pad(Math.floor(cursor / 24)) + ':' + pad(cursor % 24);
    el('needle').style.left = (cursor / 384) * 100 + '%';
    el('scrub').value = cursor;
  }
  function tick() {
    const v = video[scene];
    if (v.readyState >= 2 && playing)
      paint(scene * 96 + Math.min(95, Math.floor(v.currentTime * 24)));
    if (playing) animation = requestAnimationFrame(tick);
  }
  function play(on) {
    const id = ++generation;
    playing = on;
    cancelAnimationFrame(animation);
    el('play').classList.toggle('playing', on);
    el('play').setAttribute('aria-label', on ? 'Pause demo reel' : 'Play demo reel');
    el('watch').textContent = on ? 'Pause demo Ⅱ' : 'Watch demo ▶';
    const current = video[scene];
    if (on) {
      ensureVideo(current);
      preloadNext();
      current.play().catch(() => {
        if (id === generation) play(false);
      });
      if (soundOn) startScoreAt(cursor / 24);
      tick();
    } else {
      current.pause();
      stopScore();
    }
  }
  function seek(f, load = false) {
    video[scene].pause();
    scene = Math.floor(f / 96);
    video.forEach((v, i) => {
      v.classList.toggle('current', i === scene);
      frames[i].classList.toggle('active', i === scene);
    });
    paint(f);
    const current = video[scene];
    if (load || playing) {
      ensureVideo(current);
      if (playing) preloadNext();
    }
    if (current.readyState >= 1) current.currentTime = (cursor % 96) / 24;
    if (playing) play(true);
  }
  el('play').onclick = () => play(!playing);
  el('soundToggle').onclick = () => {
    soundOn = !soundOn;
    el('soundToggle').setAttribute('aria-pressed', String(soundOn));
    el('soundToggle').textContent = soundOn ? 'Sound on' : 'Sound off';
    if (soundOn) {
      if (!playing) play(true);
      else startScoreAt(cursor / 24);
    } else {
      stopScore();
    }
  };
  el('scrub').oninput = (e) => {
    if (playing) play(false);
    seek(Number(e.target.value), true);
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) play(false);
  });
  seek(0);
  el('watch').onclick = () => {
    if (playing) play(false);
    else {
      if (cursor >= 383) seek(0);
      play(true);
    }
  };

  const modal = el('modal'),
    form = el('access'),
    fields = form.elements;
  let mode = '',
    ownerEmail = '',
    serial = 0,
    refreshTimer,
    latestSubscribers = [];
  const adminPage = params.has('admin') || params.has('requests');
  function view(next) {
    ++serial;
    clearTimeout(refreshTimer);
    mode = next;
    play(false);
    const verify = next === 'verify',
      dashboard = next === 'dashboard';
    const messages = {
      subscribe: [
        'Email updates',
        'Get occasional Studio 24 release notes. Optional — every editor tool works without signing up.',
        'Subscribe',
        'By subscribing, you agree to receive Studio 24 release notes. We use your email only for these updates.',
      ],
      done: ['Thanks for signing up', 'You’re on the Studio 24 updates list.'],
      login: [
        'Administrator sign in',
        'Enter the administrator email to manage the private signup list.',
        'Email me a code',
        'Only the administrator can receive a sign-in code.',
      ],
      verify: [
        'Check your email',
        'Enter the code sent to the administrator mailbox.',
        'Verify and sign in',
        'The code expires in 10 minutes.',
      ],
      dashboard: [
        'Email signups',
        'Only people who asked for updates appear here. Email addresses are unverified.',
      ],
    };
    const [title, intro, submit, fine] = messages[next];
    el('title').textContent = title;
    el('intro').textContent = intro;
    el('submit').textContent = submit || '';
    el('fine').textContent = fine || '';
    el('feedback').textContent = '';
    form.hidden = !submit;
    el('submit').disabled = false;
    el('people').hidden = !dashboard;
    el('start').hidden = next !== 'done';
    el('emailField').hidden = fields.email.disabled = verify;
    el('codeField').hidden = fields.code.disabled = !verify;
    fields.code.value = '';
    el('switch').hidden = !verify;
    el('switch').textContent = 'Try another address or resend';
    if (!modal.open) modal.showModal();
    if (submit) (verify ? fields.code : fields.email).focus();
    else el('dismiss').focus();
  }
  function clearPrivatePanel() {
    latestSubscribers = [];
    el('requestRows').replaceChildren();
    el('oldRows').replaceChildren();
    el('previous').open = false;
    el('requestStatus').textContent = '';
  }
  modal.addEventListener('close', () => {
    ++serial;
    clearTimeout(refreshTimer);
    mode = '';
    ownerEmail = '';
    form.reset();
    clearPrivatePanel();
  });
  el('dismiss').onclick = () => modal.close();
  el('switch').onclick = () => view('login');
  el('updates').onclick = () => {
    form.reset();
    view('subscribe');
  };
  function account(on) {
    el('manage').hidden = el('logout').hidden = !on;
    el('watch').hidden = el('updates').hidden = on;
  }
  async function logout() {
    clearPrivatePanel();
    account(false);
    modal.close();
    try {
      await api('logout');
    } finally {
      sessionStorage.removeItem(slot);
      location.replace('/');
    }
  }
  el('logout').onclick = el('endSession').onclick = logout;
  el('exportCsv').onclick = () => {
    const csv = [
      'email,created,source',
      ...latestSubscribers.map(
        (s) =>
          '"' +
          String(s.email || '').replaceAll('"', '""') +
          '","' +
          new Date(s.created).toISOString() +
          '","' +
          String(s.source || '').replaceAll('"', '""') +
          '"',
      ),
    ].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'studio24-subscribers.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 15000);
  };
  form.onsubmit = async (event) => {
    event.preventDefault();
    const action = mode,
      id = serial;
    if (!['subscribe', 'verify', 'login'].includes(action) || el('submit').disabled) return;
    const payload =
      action === 'verify'
        ? { email: ownerEmail, code: fields.code.value.trim() }
        : { email: fields.email.value.trim() };
    if (action === 'subscribe')
      Object.assign(payload, { consent: true, company: fields.company.value });
    el('submit').disabled = true;
    el('feedback').textContent =
      action === 'subscribe'
        ? 'Signing up…'
        : action === 'login'
          ? 'Requesting code…'
          : 'Checking code…';
    try {
      const result = await api(action, payload);
      if (id !== serial || !modal.open) return;
      if (action === 'subscribe') {
        form.reset();
        view('done');
      } else if (action === 'login') {
        ownerEmail = payload.email;
        view('verify');
      } else if (result.admin) {
        form.reset();
        ownerEmail = '';
        account(true);
        manage();
      } else throw Error('Administrator access required.');
    } catch (error) {
      if (id === serial) el('feedback').textContent = error.message;
    } finally {
      if (id === serial) el('submit').disabled = false;
    }
  };
  function rows(target, entries, legacy = false) {
    el(target).replaceChildren(
      ...entries
        .sort((a, b) => b.created - a.created)
        .map((item) => {
          const section = document.createElement('section'),
            email = document.createElement('strong'),
            info = document.createElement('p');
          email.textContent = item.email;
          info.textContent =
            (legacy ? item.state + ' · ' : '') + new Date(item.created).toLocaleString();
          section.append(email, info);
          return section;
        }),
    );
  }
  async function refresh() {
    if (mode !== 'dashboard' || !modal.open || el('refresh').disabled) return;
    const id = serial;
    clearTimeout(refreshTimer);
    el('refresh').disabled = true;
    try {
      const { subscribers = [], people = [] } = await api('people');
      if (id !== serial) return;
      latestSubscribers = subscribers.slice().sort((a, b) => b.created - a.created);
      rows('requestRows', subscribers);
      rows('oldRows', people, true);
      el('requestStatus').textContent =
        subscribers.length === 1 ? '1 signup' : subscribers.length + ' signups';
      el('exportCsv').disabled = !subscribers.length;
      el('feedback').textContent = '';
    } catch (e) {
      if (id !== serial) return;
      clearPrivatePanel();
      if (/administrator sign-in required/i.test(e.message)) {
        sessionStorage.removeItem(slot);
        account(false);
        view('login');
      } else el('feedback').textContent = 'Unable to load the list. Try Refresh.';
    } finally {
      if (id === serial) {
        el('refresh').disabled = false;
        refreshTimer = setTimeout(() => {
          if (!document.hidden) refresh();
        }, 30000);
      }
    }
  }
  function manage() {
    clearPrivatePanel();
    view('dashboard');
    el('requestStatus').textContent = 'Loading signups…';
    el('refresh').disabled = false;
    refresh();
  }
  el('manage').onclick = manage;
  el('refresh').onclick = refresh;
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refresh();
  });
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) location.reload();
  });
  window.addEventListener('pagehide', clearPrivatePanel);
  if (adminPage || sessionStorage.getItem(slot)) {
    try {
      const me = await api('me');
      account(me.admin);
      if (adminPage) me.admin ? manage() : view('login');
    } catch {
      if (adminPage) {
        view('login');
        el('feedback').textContent = 'Could not check this session. Try again.';
      }
    }
  }
  if (params.has('updates') && !adminPage) view('subscribe');
}
