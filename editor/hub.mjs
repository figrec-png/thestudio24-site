import { identity, lockIdentity, startFrame } from './cast.mjs';
import { restore, mediaFile } from './media.mjs';
import { direction, readPlan, services } from './plan.mjs';
const ids = Object.keys(services),
  names = { ...services, runpod: 'RunPod' };
const portals = {
  openai: 'https://platform.openai.com/api-keys',
  anthropic: 'https://platform.claude.com/settings/keys',
  google: 'https://aistudio.google.com/apikey',
  runpod: 'https://console.runpod.io/user/settings',
};
const chats = {
  openai: 'https://chatgpt.com/',
  anthropic: 'https://claude.ai/new',
  google: 'https://gemini.google.com/',
};
const svg = (path) =>
  '<svg aria-hidden="true" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="' +
  path +
  '"/></svg>';
export const star = svg('M10 3c0 6 2 9 8 9-6 0-8 3-8 9 0-6-2-9-8-9 6 0 8-3 8-9ZM19 2v6m-3-3h6');
export const plug = svg(
  'M9 14l-3-3-2 2a5 5 0 007 7l3-3-5-5m5-3 3-3 3 3-3 3m-5-5 3-3a5 5 0 017 7l-3 3-7-7M3 21l2-2',
);
const badge = { openai: 'O', anthropic: 'C', google: 'G', runpod: 'R' };
export function setupHub({
  desktop,
  onAdd,
  onOpen = () => {},
  aspect = () => 'wide',
  people,
  getReference,
}) {
  const dialog = document.createElement('dialog');
  dialog.id = 'studioHub';
  dialog.setAttribute('aria-label', 'AI Director and connections');
  document.body.append(dialog);
  dialog.innerHTML = `
   <div class="hubbar"><button id="directorPage">${star} AI Director</button><button id="linkPage">${plug} Connections</button><button id="closeHub" aria-label="Close">✕</button></div>
   <div class="hubbody">
   <div id="linksPane">
    <h2>Connections</h2>
    <p id="linkHelp">${desktop ? 'Keys entered here stay in memory until you disconnect or quit Studio 24. Each key goes only to its provider. Saved RunPod access stays on this Mac.' : '<a href="/?member-editor" class="memberLink">Sign in for direct connections ↗</a><br>Approved members can connect OpenAI, Claude, Gemini and RunPod, then plan and review shots in the storyboard.'}</p>
    <div id="providers"></div>
    <p>${desktop ? 'API use and GPU rentals may cost extra. Checking a connection never generates shots or rents a GPU.' : 'The free workspace supports copy and paste planning. To move your edit, save the project with media in Projects, then open that file in the member editor.'}</p>
   </div>
   <div id="directorPane">
   <h2>Plan a sequence</h2>
   <p>Use a chat and paste its response below, or <a href="/?member-editor" class="memberLink">sign in for AI generation and the storyboard ↗</a>.</p>
   <div id="roster" hidden><label>Character continuity<select id="identity"></select></label>
    <div class="hubrow" id="withImage" hidden><input type="checkbox" id="matchImage" style="width:auto;margin:0"><label for="matchImage">Use the reference as the opening frame of each appended shot. Rendering sends it to ComfyUI.</label></div>
    <p id="roleInfo"></p></div>
    <label>Creative brief<textarea id="idea" rows="4" maxlength="6000" placeholder="A lone rider crosses a flooded city. At the chorus, the streetlights rise from the water like stars."></textarea></label>
   <div class="hubrow"><label>Shots<select id="howMany">${Array.from({ length: 12 }, (_, i) => '<option>' + (i + 1) + '</option>').join('')}</select></label>
   <label>Per shot<select id="howLong">${[2, 3, 4, 5, 6, 8].map((v) => '<option value="' + v + '">' + v + ' sec</option>').join('')}</select></label>
   <label>Frame<select id="shape"><option value="wide">16:9</option><option value="tall">9:16</option><option value="square">1:1</option></select></label></div>
   <div class="hubrow"><label>Provider<select id="who">${ids.map((id) => '<option value="' + id + '">' + names[id] + '</option>').join('')}</select></label><label id="modelBox">Model<select id="which"></select></label></div>
   <p id="price"></p>
   <div class="hubrow buttons"><button class="hot" id="generate"></button><button id="copyBrief">Copy brief</button><a id="chat" target="_blank" rel="noreferrer"></a></div>
   <details id="manual"><summary>Paste or inspect a response</summary><textarea id="answer" rows="5" maxlength="90000" placeholder="Paste the JSON array here"></textarea><button id="parse">Preview shots</button></details>
   <div id="proposal" hidden><div id="shotCards"></div><div class="hubrow buttons"><button class="hot" id="apply">Append to storyboard</button><button id="shotDownload">Save shot list</button></div></div>
   </div>
   <div id="hubStatus" role="status"></div></div>`;
  const $ = (id) => dialog.querySelector('#' + id);
  $('howMany').value = 4;
  $('howLong').value = 4;
  let data = { ai: [] },
    working = false,
    shots = [],
    dirty = false;
  const status = (message) => {
    $('hubStatus').textContent = message;
  };
  const error = (e) => status(e.message || 'Could not complete this request.');
  async function call(url, d) {
    const r = await fetch(
      '/api/' + url,
      d
        ? {
            method: 'POST',
            headers: { 'X-Studio': '24', 'Content-Type': 'application/json' },
            body: JSON.stringify(d),
          }
        : {},
    );
    if (!r.headers.get('content-type')?.includes('application/json'))
      throw Error('Reopen Studio 24 from your Dock.');
    const response = await r.json();
    if (!r.ok) throw Error(response.error);
    return response;
  }
  async function task(message, fn) {
    if (working) return;
    working = true;
    dialog.querySelector('.hubbody').inert = true;
    status(message);
    try {
      await fn();
    } catch (e) {
      error(e);
    } finally {
      dialog.querySelector('.hubbody').inert = false;
      working = false;
    }
  }
  const models = (id) => data.ai.find((x) => x.id === id)?.models || [];
  let cast = [];
  const actor = () => cast[$('identity').selectedIndex - 1];
  $('identity').onchange = () => {
    $('withImage').hidden = !actor() || !desktop;
    $('matchImage').checked = false;
    $('proposal').hidden = true;
    $('roleInfo').textContent = actor()
      ? identity(actor()) + ' The written description goes into the brief.'
      : '';
  };
  async function listPeople() {
    const items = people ? people() : (await restore().catch(() => null))?.cast || [];
    if (JSON.stringify(items) === JSON.stringify(cast)) return;
    cast = structuredClone(items);
    $('roster').hidden = !cast.length;
    $('identity').replaceChildren(
      new Option('No character selected', ''),
      ...cast.map((c) => new Option(c.name, c.seed)),
    );
    $('identity').onchange();
  }
  const settings = () => ({
    brief: [$('idea').value, identity(actor())].filter(Boolean).join('\n'),
    count: +$('howMany').value,
    seconds: +$('howLong').value,
    aspect: $('shape').value,
  });
  function choices() {
    const id = $('who').value,
      options = models(id),
      prior = $('which').value;
    $('which').replaceChildren(...options.map((m) => new Option(m, m)));
    if (options.includes(prior)) $('which').value = prior;
    $('modelBox').hidden = !options.length;
    $('generate').textContent = options.length
      ? 'Generate shots'
      : desktop
        ? 'Connect ' + names[id]
        : 'Copy brief';
    $('copyBrief').hidden = !desktop;
    $('chat').href = chats[id];
    $('chat').textContent = 'Open ' + (id === 'openai' ? 'ChatGPT' : names[id]) + ' ↗';
    $('price').textContent = options.length
      ? 'Generate sends the brief and shot settings to ' +
        names[id] +
        '. API charges may apply. Your media stays here.'
      : 'Use Copy brief with a chat account, then paste its response below.';
  }
  function links() {
    $('providers').replaceChildren();
    for (const [id, name] of Object.entries(names)) {
      const pod = id === 'runpod',
        active = pod ? data.runpod?.checked : models(id).length;
      const session = data.runpod?.source === 'session';
      const box = document.createElement('div');
      box.className = 'hubcard';
      const label = pod
        ? 'ComfyUI rendering'
        : id === 'openai'
          ? 'OpenAI · ChatGPT models'
          : id === 'anthropic'
            ? 'Anthropic · Claude'
            : 'Google · Gemini';
      box.innerHTML = `<div class="hubline"><b class="providerMark ${id}">${badge[id]}</b><div><strong>${name}</strong><small>${label}</small></div>
       ${active ? '<span class="lit">' + (pod ? (session ? 'Session verified' : 'Saved access verified') : active + (active === 1 ? ' model' : ' models')) + '</span>' : ''}
       ${desktop ? '<button class="manage">' + (active ? 'Manage' : pod ? 'Check access' : 'Connect') + '</button>' : '<a href="' + (chats[id] || 'https://console.runpod.io/') + '" rel="noreferrer" target="_blank">Open ↗</a>'}</div>`;
      $('providers').append(box);
      if (!desktop) continue;
      const form = document.createElement('div');
      form.hidden = true;
      form.innerHTML = `<div class="hubrow buttons">${pod ? '<button class="saved">Check saved RunPod access</button>' : ''}<a href="${portals[id]}" rel="noreferrer" target="_blank">API keys ↗</a>
       ${active && (!pod || session) ? '<button class="forget">' + (pod ? 'Clear session key' : 'Disconnect') + '</button>' : ''}</div>
       <div class="hubrow"><input type="password" aria-label="${name} API key" autocomplete="off" spellcheck="false" maxlength="1024" placeholder="Enter a ${name} API key"><button class="hot verify">Use key</button></div>
       ${pod ? '<small>A session key temporarily replaces saved access. Rechecking invalidates any open quote. Managed batches have a 20-minute stop timer.</small>' : ''}`;
      box.append(form);
      const key = form.querySelector('input');
      box.querySelector('.manage').onclick = () => {
        form.hidden = !form.hidden;
        if (form.hidden) key.value = '';
        else if (!pod) key.focus();
      };
      function connect(saved = false, forget = false) {
        const value = key.value.trim();
        key.value = '';
        task(forget ? 'Clearing session…' : 'Checking ' + name + '…', async () => {
          let result;
          if (pod)
            result = await call(
              'connections/' + (forget ? 'reset' : 'runpod'),
              forget ? {} : saved ? { saved: true } : { key: value },
            );
          else
            await call(
              'ai/' + (forget ? 'disconnect' : 'connect'),
              forget ? { provider: id } : { provider: id, key: value },
            );
          if (!pod && !forget) $('who').value = id;
          await refresh();
          status(
            forget
              ? 'Session key cleared.'
              : name +
                  ' verified.' +
                  (pod
                    ? ' ' + result.running + ' running. No GPU started.'
                    : ' Choose AI Director to plan your shots.'),
          );
        });
      }
      form.querySelector('.verify').onclick = () => connect();
      key.onkeydown = (e) => {
        if (e.key === 'Enter') connect();
      };
      if (pod) form.querySelector('.saved').onclick = () => connect(true);
      if (form.querySelector('.forget'))
        form.querySelector('.forget').onclick = () => connect(false, true);
    }
  }
  async function refresh() {
    if (desktop) data = await call('connections');
    if (!models($('who').value).length && data.ai.some((x) => x.models.length))
      $('who').value = data.ai.find((x) => x.models.length).id;
    links();
    choices();
  }
  function pane(showLinks) {
    $('linksPane').hidden = !showLinks;
    $('directorPane').hidden = showLinks;
    $('directorPage').classList.toggle('selected', !showLinks);
    $('linkPage').classList.toggle('selected', showLinks);
    dialog.querySelectorAll('input[type=password]').forEach((el) => (el.value = ''));
    status('');
    dialog.querySelector('.hubbody').scrollTop = 0;
  }
  function preview() {
    shots = lockIdentity(readPlan($('answer').value, settings()), actor());
    $('shotCards').replaceChildren();
    shots.forEach((shot, i) => {
      const item = document.createElement('div');
      item.className = 'hubcard';
      item.innerHTML =
        '<small>SHOT ' +
        String(i + 1).padStart(2, '0') +
        ' &nbsp; / &nbsp; ' +
        shot.seconds +
        ' SEC</small><input aria-label="Shot title" maxlength="75"><textarea aria-label="Direction" maxlength="4000" rows="4"></textarea>';
      for (const [tag, k] of [
        ['input', 'title'],
        ['textarea', 'prompt'],
      ]) {
        const el = item.querySelector(tag);
        el.value = shot[k];
        el.oninput = () => (shot[k] = el.value);
      }
      $('shotCards').append(item);
    });
    $('apply').hidden = !onAdd;
    $('proposal').hidden = false;
    $('manual').open = false;
    $('proposal').scrollIntoView({ block: 'start' });
    status(
      'Review your ' +
        shots.length +
        (shots.length === 1 ? ' shot · ' : ' shots · ') +
        shots.length * shots[0].seconds +
        's. No render started.',
    );
  }
  function validate() {
    if (shots.some((s) => !s.title.trim() || !s.prompt.trim()))
      throw Error('Complete the title and direction for every shot.');
  }
  $('apply').onclick = () =>
    task('Adding shots…', async () => {
      validate();
      let appended = shots;
      if (actor() && $('matchImage').checked) {
        const person = actor();
        const asset = getReference ? getReference(person.reference) : await mediaFile(person.reference);
        try {
          const image = await startFrame(person, asset);
          appended = shots.map((s) => ({ ...s, image }));
        } finally {
          if (!getReference) {
            URL.revokeObjectURL(asset.url);
            URL.revokeObjectURL(asset.thumb);
          }
        }
      }
      await onAdd(appended);
      dialog.close();
    });
  $('shotDownload').onclick = () => {
    try {
      validate();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(
        new Blob([JSON.stringify(shots, null, 2)], { type: 'application/json' }),
      );
      a.download = 'Studio 24 shots.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    } catch (e) {
      error(e);
    }
  };
  $('who').onchange = choices;
  for (const id of ['idea', 'howMany', 'howLong', 'shape', 'answer'])
    $(id).oninput = () => {
      dirty = true;
      $('proposal').hidden = true;
      status('');
    };
  $('parse').onclick = () => {
    try {
      preview();
    } catch (e) {
      error(e);
    }
  };
  $('copyBrief').onclick = () =>
    task('Copying…', async () => {
      await navigator.clipboard.writeText(direction(settings()));
      $('manual').open = true;
      status('Brief copied. Paste it in chat, then return with the JSON response.');
    });
  $('generate').onclick = () => {
    const provider = $('who').value;
    if (!desktop) return $('copyBrief').click();
    if (!models(provider).length) {
      pane(true);
      const row = $('providers').children[ids.indexOf(provider)];
      if (row.querySelector('input').parentElement.hidden) row.querySelector('.manage').click();
      else row.querySelector('input').focus();
      return;
    }
    task('Writing shots with ' + names[provider] + '…', async () => {
      const d = settings();
      direction(d);
      const { text } = await call('ai/plan', {
        provider,
        model: $('which').value,
        ...d,
        confirm: 'generate',
      });
      $('answer').value = text;
      $('manual').open = true;
      $('proposal').hidden = true;
      preview();
    });
  };
  $('closeHub').onclick = () => dialog.close();
  dialog.onclose = () =>
    dialog.querySelectorAll('input[type=password]').forEach((el) => (el.value = ''));
  $('directorPage').onclick = () => pane(false);
  $('linkPage').onclick = () => pane(true);
  return (connections = false) => {
    onOpen();
    if (!dirty) $('shape').value = aspect();
    pane(connections);
    dialog.showModal();
    $('closeHub').focus();
    if (!working)
      task('', async () => {
        await listPeople();
        await refresh();
      });
  };
}
