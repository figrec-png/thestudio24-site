import { icon } from './icons.mjs';
import { clock } from './engine.mjs';
import { demo, newProject } from './media.mjs';
import { unpack } from './bundle.mjs';
import {
  archiveProject,
  describe,
  editLabel,
  isCurrent,
  listProjects,
  readProject,
  versions,
  historyLimit,
} from './projects.mjs';

const $ = (id) => document.getElementById(id);
function node(tag, content, className) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (content != null) el.textContent = content;
  return el;
}
const when = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'medium' });
const formats = { wide: '16:9', tall: '9:16', square: '1:1' };
const withSuffix = (title, suffix) => title.slice(0, 80 - suffix.length) + suffix;

export async function readFilm(id) {
  const response = await fetch('/files/' + id + '.studio24');
  if (!response.ok) throw Error('Project unavailable.');
  return unpack(await response.blob());
}

export function projectPicker({ desktop, pause, current, ready, retry, switchTo, backup, rename }) {
  const dlg = $('projectDialog'),
    list = $('projectList'),
    urls = [];
  let rows = [],
    films = [],
    section = 'recent',
    copying = null,
    working = false;
  function progress(text) {
    $('openingProject').hidden = !text;
    $('openingProject').textContent = text;
  }
  function clearImages() {
    for (const url of urls.splice(0)) URL.revokeObjectURL(url);
  }
  function message(text = '', retryable = false) {
    $('projectAlert').hidden = !text;
    $('projectAlert').querySelector('span').textContent = text;
    $('retrySave').hidden = !retryable;
  }
  function guarded(task) {
    return async (e) => {
      e?.preventDefault();
      if (working) return;
      working = true;
      dlg.setAttribute('aria-busy', 'true');
      try {
        await task();
      } catch (error) {
        message(
          error.name === 'QuotaExceededError'
            ? 'Storage full. Download a backup and free space.'
            : error.message,
          !$('retrySave').hidden,
        );
      } finally {
        progress('');
        working = false;
        dlg.removeAttribute('aria-busy');
      }
    };
  }
  function action(label, task, glyph, extra = '') {
    const b = node('button', label, 'ghost ' + extra);
    if (glyph) b.insertAdjacentHTML('afterbegin', icon(glyph));
    b.onclick = guarded(task);
    return b;
  }
  function tool(label, glyph, task) {
    const b = action('', task, glyph, 'icon');
    b.title = label;
    b.setAttribute('aria-label', label);
    return b;
  }
  async function open(project, row) {
    if (!project) throw Error('Project unavailable. Reopen Projects to refresh the list.');
    progress('Opening ' + project.name + '…');
    await switchTo(project, row);
    dlg.close();
  }
  function summary(row, title, detail) {
    const card = node('div', null, 'projectRow');
    const preview = node('div', null, 'projectFrame');
    if (row.cover || row.poster) {
      const img = node('img');
      img.src = row.cover ? URL.createObjectURL(row.cover) : '/files/' + row.poster + '.png';
      if (row.cover) urls.push(img.src);
      img.alt = '';
      preview.append(img);
    } else preview.innerHTML = icon('video');
    if (row.frames) preview.append(node('small', clock(row.frames)));
    const info = node('div', null, 'projectInfo');
    const name = node('strong', title);
    name.title = title;
    info.append(name, node('small', detail));
    const tools = node('div', null, 'projectTools');
    card.append(preview, info, tools);
    return { card, info, tools };
  }
  const details = (row) =>
    [
      formats[row.aspect],
      row.clips + (row.clips === 1 ? ' clip' : ' clips'),
      when.format(row.updated),
    ].join('  ·  ');
  async function history(row) {
    const items = await versions(row.id);
    if (!items.length) throw Error('No saved versions found.');
    clearImages();
    $('createProject').hidden = $('projectNav').hidden = true;
    $('versionNav').hidden = false;
    dlg.classList.add('showingHistory');
    $('versionName').textContent = row.name;
    $('projectsTitle').textContent = 'Version history';
    list.replaceChildren(
      node(
        'p',
        'Studio keeps the latest save and up to ' +
          historyLimit +
          ' earlier edits. Restoring opens a separate project.',
      ),
    );
    for (const [i, edit] of items.entries()) {
      const v = describe(edit);
      const { card, tools } = summary(
        v,
        'v' + v.revision + ' · ' + editLabel(edit, items[i + 1]),
        v.name + '  ·  ' + clock(v.frames) + '  ·  ' + details(v),
      );
      card.classList.add('versionRow');
      tools.append(
        v.revision === row.revision
          ? node('span', 'Latest', 'projectBadge')
          : action(
              'Restore copy',
              () => open({ ...edit.project, name: withSuffix(v.name, ' · Restored') }),
              'history',
            ),
      );
      list.append(card);
    }
    list.scrollTop = 0;
  }
  function begin(row = null) {
    copying = row;
    $('createProject').hidden = false;
    $('newName').value = row ? withSuffix(row.name, ' · Copy') : 'Untitled film';
    $('create').textContent = row ? 'Duplicate' : 'Create';
    $('newName').focus();
    $('newName').select();
  }
  async function archive(row, remove = false) {
    if (
      remove &&
      !confirm(
        'Permanently delete “' +
          row.name +
          '” and all its saved versions from this browser? Media used by other projects will stay.',
      )
    )
      return;
    await archiveProject(row, remove);
    await refresh();
  }
  function renderFilms(query) {
    list.replaceChildren(
      node(
        'p',
        'These timelines are on this Mac. Open a copy to edit in this browser. The original film and project file stay unchanged.',
      ),
    );
    for (const film of films) {
      if (!(film.title + ' ' + film.edition).toLowerCase().includes(query)) continue;
      const { card, tools } = summary(film, film.title, film.edition);
      tools.append(
        action(
          'Open as copy',
          async () => {
            progress('Reading ' + film.edition + ' from this Mac…');
            await open(await readFilm(film.edit));
          },
          'duplicate',
          'openRow',
        ),
      );
      list.append(card);
    }
    if (list.childElementCount === 1)
      list.append(node('p', 'No films match your search.', 'noProjects'));
  }
  function render() {
    dlg.classList.remove('showingHistory');
    clearImages();
    $('projectNav').hidden = false;
    $('versionNav').hidden = $('createProject').hidden = true;
    $('projectsTitle').textContent = 'Projects';
    const archived = section === 'archived';
    $('localFilms').hidden = !films.length;
    for (const id of ['recent', 'archived', 'localFilms'])
      $(id).setAttribute('aria-pressed', String(section === id));
    const query = $('findProject').value.trim().toLowerCase();
    list.replaceChildren();
    list.scrollTop = 0;
    if (section === 'localFilms') return renderFilms(query);
    for (const row of rows) {
      if (row.archived !== archived || !row.name.toLowerCase().includes(query)) continue;
      const { card, info, tools } = summary(row, row.name, details(row));
      const active = isCurrent(row, current());
      if (row.recovered) info.append(node('span', 'Recovered copy', 'projectBadge'));
      if (archived) {
        tools.append(
          action('Unarchive', () => archive(row)),
          tool('Delete permanently', 'remove', () => archive(row, true)),
        );
      } else {
        if (active) {
          card.classList.add('editing');
          tools.append(
            node('span', 'Editing', 'projectBadge'),
            tool('Rename project', 'edit', () => {
              dlg.close();
              rename();
            }),
          );
        } else {
          tools.append(
            action(
              'Open',
              async () => {
                const entry = await readProject(row.id);
                await open(entry?.project, entry?.row);
              },
              null,
              'openRow',
            ),
          );
        }
        tools.append(tool('Duplicate project', 'duplicate', () => begin(row)));
        tools.append(action('Versions', () => history(row), 'history'));
        if (!active) tools.append(tool('Archive project', 'archive', () => archive(row)));
      }
      list.append(card);
    }
    if (!list.childElementCount)
      list.append(
        node(
          'p',
          query
            ? 'No projects match your search.'
            : archived
              ? 'Archived projects appear here. You can bring them back any time.'
              : 'Create a project or open a .studio24 file to get started.',
          'noProjects',
        ),
      );
    list.scrollTop = 0;
  }
  async function refresh() {
    rows = (await listProjects()).sort((a, b) => b.updated - a.updated);
    render();
  }
  const show = (create = false, problem = '') =>
    guarded(async () => {
      pause();
      section = 'recent';
      $('findProject').value = '';
      $('backupName').textContent = $('name').value;
      $('archive').title = 'Download ' + $('name').value + '.studio24';
      message(problem);
      rows = [];
      render();
      list.replaceChildren(node('p', 'Opening projects…'));
      dlg.showModal();
      try {
        await ready();
      } catch {
        message('Unsaved changes. Download a backup or retry before switching projects.', true);
      }
      if (desktop) {
        films = await fetch('/api/films')
          .then((r) => r.json())
          .then((items) => items.filter((f) => f.edit))
          .catch(() => []);
      }
      await refresh();
      if (create) begin();
      else if (films.length && !rows.length && !problem) {
        section = 'localFilms';
        render();
      }
    })();
  $('projects').onclick = () => show();
  $('closeProjects').onclick = () => {
    if (!working) dlg.close();
  };
  dlg.oncancel = (e) => {
    if (working) e.preventDefault();
  };
  dlg.onclose = () => {
    clearImages();
    list.replaceChildren();
    rows = [];
    copying = null;
  };
  for (const id of ['recent', 'archived', 'localFilms']) {
    $(id).onclick = guarded(async () => {
      section = id;
      $('findProject').value = '';
      await refresh();
    });
  }
  $('allProjects').onclick = $('recent').onclick;
  $('findProject').oninput = render;
  $('new').onclick = () => begin();
  $('cancelCreate').onclick = () => {
    $('createProject').hidden = true;
  };
  $('createProject').onsubmit = guarded(async () => {
    const name = $('newName').value.trim();
    if (!name) throw Error('Enter a project name.');
    const project = copying ? (await readProject(copying.id))?.project : newProject();
    if (!project) throw Error('The original project is unavailable.');
    await open({ ...project, name });
  });
  $('retrySave').onclick = guarded(async () => {
    await retry();
    message();
    await refresh();
  });
  $('demo').onclick = guarded(() => open(demo()));
  $('archive').onclick = guarded(() => {
    backup();
    dlg.close();
  });
  $('readProject').onclick = () => $('projectFile').click();
  $('projectFile').onchange = guarded(async () => {
    const file = $('projectFile').files[0];
    $('projectFile').value = '';
    if (file) await open(await unpack(file));
  });
  return { show, progress };
}
