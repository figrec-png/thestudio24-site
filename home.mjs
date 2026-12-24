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
const demo = () => {
  window.scrollTo({top:0,behavior:'smooth'});
  if (playing) play(false);
  else { seek(0); play(true); }
};
watch.onclick = demo;
for (const v of video) {
  v.addEventListener('playing', () => { watch.textContent = 'Pause demo Ⅱ'; });
  v.addEventListener('pause', () => { if(!playing)watch.textContent = 'Watch demo ▶'; });
}
for (const id of ['request','again']) {
  const button = el(id);
  if (location.protocol === 'https:') {
    const link=document.createElement('a');
    link.id=id;
    link.className=button.className;
    link.href='https://docs.google.com/forms/d/e/1FAIpQLSdgdHWszZNxS0ZYqh53ENtwLiSZ64dax0iHFY9lQsHsKyh5DQ/viewform';
    link.rel='noopener noreferrer';
    link.innerHTML='Request access <span aria-hidden="true">↗</span>';
    button.replaceWith(link);
  } else button.onclick = demo;
}
