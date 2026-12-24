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
  document.querySelector('.features').hidden = true;
  document.querySelector('footer').hidden = true;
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

const params = new URLSearchParams(location.search);
if (location.protocol !== 'https:' && location.hostname !== '127.0.0.1') {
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
    generation = 0;
  const frames = video.map((v, i) => {
    v.muted = true;
    const cell = document.createElement('div'),
      img = document.createElement('img');
    img.src = v.poster;
    img.alt = '';
    img.decoding = 'async';
    cell.append(img);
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
    if (!v.getAttribute('src')) v.src = v.dataset.src;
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
      current.play().catch(() => {
        if (id === generation) play(false);
      });
      tick();
    } else current.pause();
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
    if (load || playing) ensureVideo(current);
    if (current.readyState >= 1) current.currentTime = (cursor % 96) / 24;
    if (playing) play(true);
  }
  el('play').onclick = () => play(!playing);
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
      seek(0);
      play(true);
    }
  };

  const modal = el('modal'),
    form = el('access'),
    fields = form.elements;
  let mode = '',
    ownerEmail = '',
    serial = 0,
    refreshTimer;
  const adminPage = params.has('admin') || params.has('requests');
  function view(next) {
    ++serial;
    clearTimeout(refreshTimer);
    mode = next;
    play(false);
    const login = next === 'login',
      verify = next === 'verify',
      dashboard = next === 'dashboard';
    const messages = {
      subscribe: [
        'Email updates',
        'Get occasional Studio 24 news and tips. Your email is optional. You can use every editor tool without signing up.',
        'Subscribe',
        'By subscribing, you agree to receive Studio 24 updates. We’ll use your email only for these messages.',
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
      rows('requestRows', subscribers);
      rows('oldRows', people, true);
      el('requestStatus').textContent =
        subscribers.length === 1 ? '1 signup' : subscribers.length + ' signups';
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
