// Browser sessions stay in this tab. No access token is put in a URL or shared cache.
const endpoint = 'https://script.google.com/macros/s/AKfycbwxalNVKc92_i6uMhYkaOdtOCoamvR-Bo0KGsnuMDmdbXjkPV8I4EiafYDlzW1ynYoi/exec';
const slot = 'studio24-membership';
async function api(path, body = {}) {
  const token = sessionStorage.getItem(slot);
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
  if (!res.ok) throw Error('The membership service is unavailable. Please try again.');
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
  document.title = 'Studio 24 · Members';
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
  copy.textContent = 'Checking your membership.';
  document.querySelector('nav').hidden = true;
  document.querySelector('.deck').hidden = true;
  document.querySelector('.features').hidden = true;
  document.querySelector('footer').hidden = true;
  const home = document.getElementById('request');
  home.textContent = 'Back home';
  home.href = '/';
  try {
    const status = await api('me');
    if (!status.member) {
      location.replace('/?signin');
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

if (location.protocol!=='https:' && location.hostname!=='127.0.0.1'){location.replace('https://thestudio24.com/');} else if (location.search==='?editor') {location.replace('/editor/');} else if (location.search==='?member-editor') {await startEditor();} else {
const el = (id) => document.getElementById(id);
const video = [...document.querySelectorAll('.film video')];
let scene = 0, playing = false, animation, cursor = 0, generation = 0;
const frames = video.map((v, i) => {
  v.muted = true;
  const cell = document.createElement('div'), img = document.createElement('img');
  img.src = v.poster; img.alt = ''; img.decoding = 'async';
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
  if (v.readyState >= 2 && playing) paint(scene * 96 + Math.min(95, Math.floor(v.currentTime * 24)));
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
  else { seek(0); play(true); }
};

const modal = el('modal'),
  form = el('access'),
  fields = form.elements;
const requestForm = document.querySelector('meta[name=request-form]')?.content;
let mode = 'request',
  me = {};
function view(next) {
  if (next === 'request' && requestForm) {
    location.assign(requestForm);
    return;
  }
  mode = next;
  play(false);
  const request = next === 'request',
    login = next === 'login',
    verify = next === 'verify';
  const messages = {
    request: [
      'Request access',
      'Tell us who you are. We review each request and email you if you’re approved.',
      'Send request',
      'We only use your name and email to manage your Studio 24 membership.',
    ],
    login: [
      'Member sign in',
      'Sign in for the storyboard, OpenAI, Claude, Gemini and RunPod. Enter your approved email to receive a one-time code.',
      'Email me a code',
      'Members use their own keys. Providers may charge for generation or GPU time.',
    ],
    verify: [
      'Check your email',
      'If you’re an approved member, enter the code we sent to ' + fields.email.value + '.',
      'Verify and sign in',
      'Your code expires in 10 minutes. Wait one minute before asking for another.',
    ],
    sent: [
      'Request received',
      me.preview
        ? 'Local preview only. This request was saved on this Mac. No email was sent.'
        : 'Thanks for your interest in Studio 24. Watch your inbox for an invitation if your request is approved.',
    ],
    manage: [
      'Requests',
      'New requests appear automatically. Invitations may be blocked. If an approved member needs help, copy and share the sign-in link.',
    ],
  };
  const [heading, intro, label, fine] = messages[next];
  el('title').textContent = heading;
  el('intro').textContent = intro;
  el('submit').textContent = label || '';
  el('feedback').textContent = '';
  el('fine').textContent =
    (request && me.preview ? 'Local preview · Requests stay on this Mac. ' : '') + (fine || '');
  form.hidden = !label;
  el('people').hidden = next !== 'manage';
  for (const [name, show] of [
    ['name', request],
    ['code', verify],
    ['email', request || login],
  ]) {
    el(name + 'Field').hidden = !show;
    fields[name].disabled = !show;
  }
  fields.code.value = '';
  el('switch').hidden = !verify && !login;
  el('switch').textContent = login
    ? 'Request access instead'
    : verify
      ? 'Use another email or resend'
      : 'Already a member? Sign in';
  if (!modal.open) modal.showModal();
  if (label) fields[request ? 'name' : verify ? 'code' : 'email'].focus();
  else el('dismiss').focus();
}
el('dismiss').onclick = () => modal.close();
modal.addEventListener('close', () => form.reset());
el('switch').onclick = () => view(mode === 'login' ? 'request' : 'login');
// The public editor links are ordinary links and never require membership.
el('login').onclick = () => (me.member ? location.assign('/?member-editor') : view('login'));
el('logout').onclick = async () => {
  await api('logout', {});
  location.replace('/');
};
form.onsubmit = async (e) => {
  e.preventDefault();
  const action = mode;
  el('feedback').textContent = '';
  el('submit').disabled = true;
  el('submit').textContent =
    action === 'verify' ? 'Checking code…' : action === 'login' ? 'Requesting code…' : 'Saving…';
  try {
    const payload = { email: fields.email.value.trim() };
    if (action === 'request')
      Object.assign(payload, { name: fields.name.value.trim(), company: fields.company.value });
    if (action === 'verify') payload.code = fields.code.value;
    const data = await api(action, payload);
    if (action === 'verify') {
      location.replace(data.admin && location.search === '?requests' ? '/?requests' : '/?member-editor');
      return;
    }
    if (mode === action && modal.open) view(action === 'request' ? 'sent' : 'verify');
  } catch (err) {
    el('feedback').textContent = err.message;
  } finally {
    el('submit').disabled = false;
    if (mode === action)
      el('submit').textContent =
        action === 'verify'
          ? 'Verify and sign in'
          : action === 'login'
            ? 'Email me a code'
            : 'Send request';
  }
};
function manage() {
  if (!me.admin || modal.open) return;
  view('manage');
  const panel = el('people'),
    status = el('requestStatus'),
    rows = el('requestRows'),
    refresh = el('refresh'),
    manual = el('manual'),
    feedback = el('feedback');
  let previous = [],
    readId = 0,
    reading = false,
    saving = false,
    timer,
    closed = false;
  const active = () => !closed && modal.open && mode === 'manage';
  rows.replaceChildren();
  el('manualEntry').open = false;
  status.textContent = 'Checking requests…';
  refresh.disabled = false;
  manual.reset();
  manual.querySelector('button').disabled = false;

  function render(people) {
    const pending = people.filter(p => p.state === 'pending').length;
    const count = pending ? pending + ' pending' : 'No pending requests';
    if (status.textContent !== count) status.textContent = count;
    people.sort((a, b) => Number(b.state === 'pending') - Number(a.state === 'pending')
      || a.created - b.created || a.email.localeCompare(b.email));
    if (JSON.stringify(people) === JSON.stringify(previous)) return;
    previous = people;
    rows.replaceChildren();
    for (const p of people) {
      const row = document.createElement('section'),
        address = document.createElement('strong'),
        info = document.createElement('p');
      address.textContent = p.email;
      const name = p.name && p.name !== 'Email request' ? p.name + ' · ' : '';
      info.textContent = name + p.state[0].toUpperCase() + p.state.slice(1);
      row.append(address, info);
      function decision(text, state) {
        const button = document.createElement('button');
        button.textContent = text;
        if (state === 'approved') button.className = 'approve';
        button.onclick = () => {
          if (saving || !active()) return;
          if ((state !== 'approved' || p.state !== 'pending') && !confirm(text + ' for ' + p.email + '?')) return;
          const success = state === 'approved'
            ? (me.preview ? 'Approved in preview. No email sent.' : 'Approved ' + p.email + '. Invitation submitted. Delivery is unconfirmed.')
            : state === 'declined' ? 'Request declined.' : 'Access revoked.';
          save('decision', { email: p.email, state }, success);
        };
        row.append(button);
      }
      if (p.state === 'approved') {
        const copy = document.createElement('button');
        copy.type = 'button';
        copy.className = 'copySignIn';
        copy.textContent = 'Copy sign-in link';
        copy.onclick = async () => {
          // Share only the public entry point. Member identity and session stay private.
          const url = new URL('/?signin', location.origin).href;
          try {
            await navigator.clipboard.writeText(url);
            if (active()) copy.textContent = 'Link copied';
          } catch {
            if (active()) {
              const link = document.createElement('input');
              link.readOnly = true;
              link.value = url;
              link.setAttribute('aria-label', 'Sign-in link to copy');
              copy.replaceWith(link);
              link.focus();
              link.select();
            }
          }
        };
        row.append(copy);
        decision('Revoke access', 'revoked');
      } else {
        decision('Approve and email invitation', 'approved');
        if (p.state === 'pending') decision('Decline', 'declined');
      }
      rows.append(row);
    }
  }

  function schedule() {
    clearTimeout(timer);
    if (active() && !document.hidden) timer = setTimeout(check, 30000);
  }
  async function check() {
    if (!active() || saving || reading || document.hidden) return;
    clearTimeout(timer);
    const id = ++readId;
    reading = true;
    refresh.disabled = true;
    try {
      const { people } = await api('people');
      if (id === readId && active()) render(people);
    } catch (err) {
      if (!active() || id !== readId) return;
      if (/sign in with an approved address|owner access required/i.test(err.message)) {
        rows.replaceChildren();
        location.replace('/?signin');
        return;
      }
      status.textContent = 'Couldn’t refresh. Try again.';
    } finally {
      if (active() && id === readId) {
        reading = false;
        refresh.disabled = false;
        schedule();
      }
    }
  }
  async function save(path, payload, success) {
    if (saving || !active()) return;
    // A list fetch started before this decision must never replace its result.
    readId++;
    reading = false;
    saving = true;
    clearTimeout(timer);
    for (const button of panel.querySelectorAll('button')) button.disabled = true;
    feedback.textContent = payload.state === 'approved' ? 'Approving and sending…' : 'Saving…';
    try {
      const result = await api(path, payload);
      if (path === 'decision' && active()) {
        render(previous.map(p => p.email === payload.email ? { ...p, state: payload.state } : p));
      }
      if (!active()) return;
      feedback.textContent = result.notice || success;
      manual.reset();
      el('manualEntry').open = false;
    } catch (err) {
      if (active()) feedback.textContent = err.message;
    } finally {
      saving = false;
      if (active()) {
        for (const button of panel.querySelectorAll('button')) button.disabled = false;
        check();
      }
    }
  }
  manual.onsubmit = (e) => {
    e.preventDefault();
    save('request', { name: 'Email request', email: manual.elements.applicant.value.trim() },
      'List updated. Existing decisions stay in place.');
  };
  refresh.onclick = check;
  function visibility() {
    if (document.hidden) clearTimeout(timer);
    else check();
  }
  document.addEventListener('visibilitychange', visibility);
  modal.addEventListener('close', () => {
    closed = true;
    clearTimeout(timer);
    document.removeEventListener('visibilitychange', visibility);
    rows.replaceChildren();
    previous = [];
    manual.reset();
    feedback.textContent = '';
    refresh.onclick = manual.onsubmit = null;
  }, { once: true });
  check();
}
el('manage').onclick = manage;
window.addEventListener('pageshow', (e) => {
  if (e.persisted) location.reload();
});
// Keep the free route available. A signed-in tab opens the member workspace by default.
const signIn = location.search === '?signin';
const requests = location.search === '?requests';
if (signIn || requests || sessionStorage.getItem(slot)) {
  try {
    me = await api('me');
    if (me.member) {
      el('login').hidden = el('watch').hidden = true;
      el('manage').hidden = !me.admin;
      el('logout').hidden = false;
      el('environment').textContent = 'Signed in · Projects stay on this device';
      el('request').href = el('again').href = '/?member-editor';
      el('memberTools').textContent = 'Open free workspace ↗';
      el('memberTools').href = '/editor/';
      if (requests && me.admin) manage();
      else if (signIn || requests) location.replace('/?member-editor');
    } else if (signIn || requests) view('login');
  } catch {
    el('environment').textContent = 'Member access temporarily unavailable. The free editor is still open.';
  }
}
}
