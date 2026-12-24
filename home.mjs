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
  home.onclick = () => location.assign('/');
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

if (location.protocol!=='https:' && location.hostname!=='127.0.0.1'){location.replace('https://thestudio24.com/');} else if (location.search==='?editor') {await startEditor();} else {
const el = (id) => document.getElementById(id);
const video = [...document.querySelectorAll('.film video')];
let scene = 0,
  playing = false,
  animation;
const frames = video.map((v, i) => {
  v.muted = true;
  const cell = document.createElement('div'),
    canvas = document.createElement('canvas');
  cell.append(canvas);
  el('frames').append(cell);
  const draw = () => {
    if (v.readyState < 2) return;
    const count = innerWidth <= 620 ? 1 : innerWidth < 1024 ? 2 : 3;
    canvas.width = count * 224;
    canvas.height = 126;
    for (let k = 0; k < count; k++) canvas.getContext('2d').drawImage(v, 224 * k, 0, 224, 126);
  };
  v.addEventListener('loadeddata', draw);
  v.preload = 'auto';
  draw();
  window.addEventListener('resize', draw);
  v.addEventListener('ended', () => {
    if (playing && i === scene) seek(((scene + 1) % 4) * 96);
  });
  return cell;
});
function paint(f) {
  const pad = (n) => String(n).padStart(2, '0');
  el('tc').textContent = '00:' + pad(Math.floor(f / 24)) + ':' + pad(f % 24);
  el('needle').style.left = (f / 384) * 100 + '%';
  el('scrub').value = f;
}
function tick() {
  const v = video[scene];
  paint(scene * 96 + Math.min(95, Math.floor(v.currentTime * 24)));
  if (playing) animation = requestAnimationFrame(tick);
}
function play(on) {
  playing = on;
  cancelAnimationFrame(animation);
  el('play').classList.toggle('playing', on);
  el('play').setAttribute('aria-label', on ? 'Pause demo reel' : 'Play demo reel');
  const current = video[scene];
  if (on)
    current.play().catch(() => {
      if (current === video[scene]) play(false);
    });
  else current.pause();
  tick();
}
function seek(f) {
  video[scene].pause();
  scene = Math.floor(f / 96);
  video.forEach((v, i) => {
    v.classList.toggle('current', i === scene);
    frames[i].classList.toggle('active', i === scene);
  });
  video[scene].currentTime = (f % 96) / 24;
  paint(f);
  if (playing) play(true);
}
el('play').onclick = () => play(!playing);
el('scrub').oninput = (e) => {
  if (playing) play(false);
  seek(Number(e.target.value));
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden) play(false);
});
seek(0);
const watch = el('watch');
watch.onclick = () => {
  if (playing) play(false);
  else {
    seek(0);
    play(true);
  }
};
for (const v of video) {
  v.addEventListener('playing', () => {
    watch.textContent = 'Pause demo Ⅱ';
  });
  v.addEventListener('pause', () => {
    if (!playing) watch.textContent = 'Watch demo ▶';
  });
}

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
      'Enter the email address on your invitation. We’ll send a one-time sign-in code.',
      'Email me a code',
      'Only approved members receive a sign-in code.',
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
      'Membership',
      requestForm
        ? 'Add an email from your private request sheet, then approve it to send an invitation.'
        : 'Approve a request to send an invitation. Revoking access ends active sessions.',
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
  el('switch').hidden = !label;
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
el('request').onclick = el('again').onclick = () =>
  me.member ? location.assign('/?editor') : view('request');
el('login').onclick = () => (me.member ? location.assign('/?editor') : view('login'));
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
      location.replace(data.admin ? '/?requests' : '/?editor');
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
async function manage() {
  view('manage');
  const list = el('people');
  list.replaceChildren();
  if (me.admin && requestForm) {
    const manual = document.createElement('form');
    manual.className = 'addRequest';
    const label = document.createElement('label'),
      email = document.createElement('input'),
      button = document.createElement('button');
    label.textContent = 'Applicant email';
    email.type = 'email';
    email.required = true;
    email.autocomplete = 'off';
    email.placeholder = 'friend@example.com';
    label.append(email);
    button.textContent = 'Add for review';
    button.type = 'submit';
    manual.append(label, button);
    manual.onsubmit = async (e) => {
      e.preventDefault();
      button.disabled = true;
      try {
        await api('request', { name: 'Email request', email: email.value.trim() });
        await manage();
      } catch (err) {
        el('feedback').textContent = err.message;
        button.disabled = false;
      }
    };
    list.append(manual);
  }
  el('feedback').textContent = 'Loading membership…';
  try {
    const { people } = await api('people');
    el('feedback').textContent = people.length
      ? ''
      : requestForm
        ? 'No email addresses added for review yet.'
        : 'No requests yet.';
    for (const p of people.sort(
      (a, b) => Number(b.state === 'pending') - Number(a.state === 'pending'),
    )) {
      const row = document.createElement('section'),
        name = document.createElement('strong'),
        info = document.createElement('p');
      name.textContent = p.name;
      info.textContent = p.email + ' · ' + p.state;
      row.append(name, info);
      list.append(row);
      function decision(text, state) {
        const button = document.createElement('button');
        button.textContent = text;
        row.append(button);
        button.onclick = async () => {
          if (!confirm(text + ' for ' + p.email + '?')) return;
          button.disabled = true;
          try {
            const result = await api('decision', { email: p.email, state });
            await manage();
            if (result.notice) el('feedback').textContent = result.notice;
          } catch (err) {
            el('feedback').textContent = err.message;
            button.disabled = false;
          }
        };
      }
      if (p.state === 'approved') decision('Revoke access', 'revoked');
      else {
        decision('Approve and email invitation', 'approved');
        if (p.state === 'pending') decision('Decline', 'declined');
      }
    }
  } catch (err) {
    el('feedback').textContent = err.message;
  }
}
el('manage').onclick = manage;
window.addEventListener('pageshow', (e) => {
  if (e.persisted) location.reload();
});
try {
  me = await api('me');
  if (me.preview) el('environment').textContent = 'Local preview · Email delivery off';
  if (me.member) {
    el('request').textContent = el('again').textContent = 'Open editor ↗';
    el('environment').textContent = 'Signed in · Projects stay on this device';
    el('manage').hidden = !me.admin;
    el('watch').hidden = true;
    el('login').hidden = true;
    el('logout').hidden = false;
    if (me.admin && location.search === '?requests') await manage();
  } else {
    if (requestForm) {
      for (const id of ['request', 'again']) {
        const button = el(id),
          link = document.createElement('a');
        link.id = id;
        link.className = button.className;
        link.href = requestForm;
        link.rel = 'noopener noreferrer';
        link.innerHTML = 'Request access <span aria-hidden="true">↗</span>';
        button.replaceWith(link);
      }
    }
    if (location.search === '?signin') view('login');
  }
} catch {
  el('environment').textContent = 'Membership service temporarily unavailable';
}

}
