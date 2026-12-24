import { fps, clock, lengthOf } from './engine.mjs';
import { assemble } from './sequence.mjs';
import { align, timedLines, listen, srt } from './lyrics.mjs';
const $ = (id) => document.getElementById(id);
const fmt = (sec) => clock(Math.round(sec * fps));
const download = (blob, name) => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
};
export function studio({ project, assets, music, stop, change, desktop, toast }) {
  const dlg = document.createElement('dialog');
  dlg.id = 'maker';
  dlg.setAttribute('aria-label', 'Music video studio');
  dlg.innerHTML = `
 <div class="mheader"><div><small>STUDIO 24</small><h2>Music video</h2></div><button class="ghost" id="dismiss" aria-label="Close">✕</button></div>
 <div class="mnav"><button id="makePage">Sequence</button><button id="castPage">Characters</button><button id="syncPage">Lyrics</button></div>
 <section id="formBody">
 <div id="makeView">
 <div id="montage"></div>
 <div class="minfo" id="overview"></div>
 <div class="fields"><label>Tempo · BPM<input id="tempo" type="number" min="40" max="240" step="0.1"></label><label>First beat · sec<input id="lead" type="number" min="0" step="0.001"></label><label>Cut pace<select id="pace"><option value="story">Story order</option><option value="flow">4 beats</option><option value="fast">2 beats</option></select></label></div>
 <p>Follow timeline order and fit the full song. Cuts favor strong beats. Short sequences repeat to fill the track. Clip audio is muted. Undo restores your edit.</p>
 <details id="cueList"><summary>Pin shot times and assign characters</summary><p>Enter seconds from the start of the edit. Leave other times blank for automatic cuts. Skip a take by clearing its check. Assigning a character replaces an unapproved take with one from their approved list.</p><div id="cueRows"></div></details>
 </div>
 <div id="castView" hidden>
 <p>Choose a reference frame and describe the details to keep. Mark each take that belongs to this character. AI Director can reuse the look, seed and opening frame.</p>
 <div class="mline"><select aria-label="Character" id="roles"></select><button id="newRole">＋ New character</button></div>
 <div id="roleEditor">
 <div class="portrait"><img id="hero" alt="Character reference"><div><label>Name<input id="roleName" maxlength="50" placeholder="The pilot"></label><label>Reference take<select id="reference"></select></label></div></div>
 <label>Consistent details<textarea id="traits" rows="3" maxlength="650" placeholder="Hair, clothing, silhouette, color palette and signature props"></textarea></label>
 <div class="minfo" id="castCount"></div>
 <div id="casting"></div>
 <button id="forgetRole" class="ghost">Remove character</button>
 </div></div>
 <div id="syncView" hidden>
 <p id="speechNote"></p>
 <label>Lyrics or dialogue<textarea id="script" rows="5" maxlength="15000" placeholder="One line per phrase. Leave blank to transcribe, or paste timed lines such as [00:03.40] Welcome to my studio."></textarea></label>
 <div class="fields"><label>On screen<select id="subStyle"><option value="follow">Follow words</option><option value="plain">Clean lines</option><option value="off">Hidden</option></select></label>
 <label>Shift · sec<input id="delay" type="number" min="-60" max="60" step="0.05"></label></div>
 <div class="mline"><button id="scan">Sync lyrics</button><button id="subtitle">Save SRT</button><button id="clearLines" class="ghost">Clear</button></div>
 <div id="phrases"></div>
 </div></section>
 <div class="mfoot"><span id="makerStatus" role="status"></span><button id="saveSetup">Save</button><button id="createCut" class="primary">Make music video</button></div>`;
  document.body.append(dlg);
  let working = false,
    draft,
    track,
    enabled = false,
    castIndex = -1,
    which = 'make',
    pending;
  const say = (s) => ($('makerStatus').textContent = s);
  function lock(yes) {
    working = yes;
    for (const el of dlg.children) el.inert = yes;
  }
  dlg.oncancel = (e) => {
    if (working) e.preventDefault();
  };
  $('dismiss').onclick = () => dlg.close();
  function page(name) {
    if (name === 'make') pins();
    for (const tab of ['make', 'cast', 'sync']) {
      $(tab + 'View').hidden = name !== tab;
      $(tab + 'Page').classList.toggle('chosen', tab === name);
    }
    $('createCut').hidden = name !== 'make';
    $('saveSetup').textContent = name === 'make' ? 'Save settings' : 'Save & close';
    $('formBody').scrollTop = 0;
    which = name;
    say(
      name === 'cast'
        ? 'Cast choices stay with this project.'
        : name === 'sync'
          ? 'Review timing before export.'
          : 'No GPU required.',
    );
  }
  for (const tab of ['make', 'cast', 'sync']) $(tab + 'Page').onclick = () => page(tab);
  function preview() {
    const shots = draft.clips.filter((c) => !c.skip);
    $('montage').replaceChildren();
    const count = Math.min(shots.length, 5);
    for (let i = 0; i < count; i++) {
      const img = new Image();
      img.src = assets.get(
        shots[Math.round((i * (shots.length - 1)) / Math.max(1, count - 1))].id,
      ).thumb;
      img.alt = '';
      $('montage').append(img);
    }
    $('overview').textContent =
      (track
        ? track.name + '  ·  ' + fmt(track.audio.duration - draft.offset)
        : 'Add a soundtrack in Media') +
      '  /  ' +
      shots.length +
      ' shots  /  ' +
      draft.cast.length +
      ' characters';
    $('createCut').disabled = !shots.length || !track;
  }
  function pins() {
    $('cueRows').replaceChildren();
    draft.clips.forEach((c, i) => {
      const a = assets.get(c.id),
        line = document.createElement('div');
      line.className = 'mline mshot';
      line.innerHTML =
        '<input type="checkbox" aria-label="Include shot"><img alt=""><span></span><input type="number" min="0" step="0.001" placeholder="Auto" aria-label="Pin time">';
      const [use, time] = line.querySelectorAll('input');
      use.checked = !c.skip;
      time.value = c.pin ?? '';
      time.disabled = !!c.skip;
      line.querySelector('span').textContent = i + 1 + ' · ' + a.name;
      line.querySelector('img').src = a.thumb;
      time.oninput = () => (c.pin = time.value === '' ? null : Number(time.value));
      use.onchange = () => {
        c.skip = !use.checked;
        time.disabled = c.skip;
        preview();
      };
      if (draft.cast.length) {
        const choice = document.createElement('select');
        choice.ariaLabel = 'Character for shot ' + (i + 1);
        choice.append(
          new Option('Keep take', ''),
          ...draft.cast.map((r) => new Option(r.name, r.seed)),
        );
        choice.value = c.actor ?? '';
        choice.onchange = () => (c.actor = choice.value === '' ? null : Number(choice.value));
        line.insertBefore(choice, time);
      }
      $('cueRows').append(line);
    });
  }
  function role() {
    const person = draft.cast[castIndex];
    $('roleEditor').hidden = !person;
    $('roles').hidden = !draft.cast.length;
    $('roles').replaceChildren(
      ...draft.cast.map((r, i) => new Option(r.name || 'New character', i)),
    );
    $('roles').value = castIndex;
    if (!person) return;
    $('roleName').value = person.name;
    $('traits').value = person.description;
    $('reference').replaceChildren(
      ...draft.library.map((id) => new Option(assets.get(id).name, id)),
    );
    $('reference').value = person.reference;
    $('hero').src = assets.get(person.reference).thumb;
    $('casting').replaceChildren();
    const count = () =>
      ($('castCount').textContent = person.takes.length + ' approved takes · Seed ' + person.seed);
    count();
    for (const id of draft.library) {
      const a = assets.get(id),
        b = document.createElement('button');
      b.className = 'castTake';
      b.title = a.name;
      b.innerHTML = '<img alt=""><span></span>';
      b.querySelector('img').src = a.thumb;
      b.querySelector('span').textContent = a.name;
      b.setAttribute('aria-pressed', person.takes.includes(id));
      b.onclick = () => {
        if (id === person.reference)
          return say('Choose another reference before removing this take.');
        if (person.takes.includes(id)) person.takes = person.takes.filter((t) => t !== id);
        else person.takes.push(id);
        b.setAttribute('aria-pressed', person.takes.includes(id));
        count();
      };
      $('casting').append(b);
    }
  }
  $('roles').onchange = () => {
    castIndex = +$('roles').value;
    role();
  };
  $('newRole').onclick = () => {
    if (!draft.library.length) return say('Import a video or photo first.');
    if (draft.cast.length >= 12) return say('This project supports twelve characters.');
    const reference = draft.library[0];
    draft.cast.push({
      name: '',
      description: '',
      seed: crypto.getRandomValues(new Uint32Array(1))[0],
      reference,
      takes: [reference],
    });
    castIndex = draft.cast.length - 1;
    role();
    preview();
    $('roleName').focus();
  };
  $('roleName').oninput = () => {
    draft.cast[castIndex].name = $('roleName').value;
    $('roles').selectedOptions[0].textContent = $('roleName').value;
  };
  $('traits').oninput = () => (draft.cast[castIndex].description = $('traits').value);
  $('reference').onchange = () => {
    const p = draft.cast[castIndex];
    if (p.takes.length === 1 && p.takes[0] === p.reference) p.takes = [];
    p.reference = $('reference').value;
    if (!p.takes.includes(p.reference)) p.takes.push(p.reference);
    role();
  };
  $('forgetRole').onclick = () => {
    draft.cast.splice(castIndex, 1);
    castIndex = draft.cast.length - 1;
    role();
    preview();
  };
  const options = () => {
    draft.lead = +$('lead').value;
    draft.bpm = +$('tempo').value;
    draft.pace = $('pace').value;
    draft.delay = +$('delay').value;
    draft.style = $('subStyle').value;
    if (!Number.isFinite(draft.delay) || Math.abs(draft.delay) > 60)
      throw Error('Check the subtitle shift.');
  };
  function phrases() {
    $('subtitle').disabled = $('clearLines').disabled = !draft.lyrics.length;
    $('phrases').replaceChildren();
    draft.lyrics.forEach((r, i) => {
      const line = document.createElement('div');
      line.className = 'mline phrase';
      line.innerHTML =
        '<input type="number" min="0" step="0.01" aria-label="Start seconds"><input aria-label="Line" maxlength="500"><input type="number" min="0" step="0.01" aria-label="End seconds"><button class="ghost" title="Remove line">✕</button>';
      const [start, txt, end] = line.querySelectorAll('input');
      start.value = r.a;
      end.value = r.b;
      txt.value = r.text;
      txt.oninput = () => {
        r.text = txt.value;
        delete r.words;
      };
      start.onchange = () => {
        r.a = +start.value;
        delete r.words;
      };
      end.onchange = () => {
        r.b = +end.value;
        delete r.words;
      };
      line.querySelector('button').onclick = () => {
        draft.lyrics.splice(i, 1);
        phrases();
      };
      $('phrases').append(line);
    });
  }
  async function scan() {
    if (!track) throw Error('Choose a soundtrack first.');
    const text = $('script').value.trim(),
      timed = text.startsWith('[');
    if (!timed && !enabled) throw Error('Use timed [mm:ss.xx] lines or the desktop speech engine.');
    say(timed ? 'Reading timings…' : 'Listening locally…');
    const rows = timed
      ? timedLines(text, track.audio.duration)
      : align(text, await listen(track.audio));
    if (!rows.length) {
      if (draft.lyrics.length) throw Error('No matching vocals. Existing captions kept.');
      say('No matching vocals. The soundtrack will play without captions.');
    } else say(rows.length + ' lines synced. Review the timing below.');
    draft.lyrics = rows;
    draft.script = text;
    pending = false;
    phrases();
  }
  $('scan').onclick = async () => {
    lock(true);
    try {
      await scan();
    } catch (e) {
      say(e.message);
    } finally {
      lock(false);
    }
  };
  $('clearLines').onclick = () => {
    draft.lyrics = [];
    draft.script = '';
    $('script').value = '';
    pending = false;
    phrases();
  };
  $('script').oninput = () => {
    pending = true;
  };
  $('subtitle').onclick = () => {
    try {
      options();
      validate();
      download(
        new Blob([srt(draft, track.audio.duration - draft.offset)], { type: 'text/plain' }),
        draft.name + '.srt',
      );
    } catch (e) {
      say(e.message);
    }
  };
  function validate() {
    if (draft.cast.some((c) => !c.name.trim() || !c.description.trim()))
      throw Error('Give each character a name and description.');
    if (
      draft.lyrics.some(
        (r, i) => !r.text.trim() || r.a < 0 || r.a >= r.b || (i && r.a < draft.lyrics[i - 1].b),
      )
    )
      throw Error('Check the caption times and remove overlaps.');
  }
  async function finish(build) {
    lock(true);
    try {
      options();
      if (pending) await scan();
      validate();
      if (build) {
        draft.clips = assemble(draft, assets, track.audio, {
          bpm: draft.bpm,
          lead: draft.lead,
          pace: draft.pace,
        });
        draft.volume = 100;
      }
      change(draft, build);
      dlg.close();
      toast(
        build
          ? 'Music video ready · ' +
              draft.clips.length +
              ' shots · ' +
              fmt(lengthOf(draft.clips) / fps)
          : 'Project settings saved.',
      );
    } catch (e) {
      say(e.message);
    } finally {
      lock(false);
    }
  }
  $('saveSetup').onclick = () => finish(false);
  $('createCut').onclick = () => finish(true);
  async function open(tab) {
    stop();
    draft = structuredClone(project());
    track = music();
    draft.cast ??= [];
    draft.lyrics ??= [];
    pending = false;
    $('lead').value = draft.lead ?? Math.max(0, draft.phase || 0);
    $('tempo').value = draft.bpm;
    $('pace').value = draft.pace || 'story';
    $('cueList').open = false;
    $('script').value = draft.script || '';
    $('delay').value = draft.delay || 0;
    $('subStyle').value = draft.style || 'follow';
    preview();
    castIndex = draft.cast.length - 1;
    role();
    phrases();
    page(tab);
    enabled = false;
    $('speechNote').textContent =
      'Timed lyrics work offline. Paste one [mm:ss.xx] line per phrase. Automatic English word timing is available in the desktop app.';
    dlg.showModal();
    if (desktop) {
      enabled = await fetch('/api/vocals')
        .then((r) => r.json())
        .then((v) => !!v.available)
        .catch(() => false);
      $('speechNote').textContent = enabled
        ? 'Local English vocal sync · Match supplied lines to recorded words, or leave blank for automatic transcription. Instrumentals can stay caption-free.'
        : 'Run Install vocal sync.command for local English transcription, or paste timed [mm:ss.xx] lines.';
    }
  }
  $('openMaker').onclick = () => open('make');
  $('castButton').onclick = () => open('cast');
  $('lyricButton').onclick = () => open('sync');
}
