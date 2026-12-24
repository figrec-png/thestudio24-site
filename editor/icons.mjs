const paths = {
  folder: 'M3 6a2 2 0 0 1 2-2h4l3 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18',
  history: 'M3 4v6h6M3 10a9 9 0 1 1 2 8M12 7v5l3 2',
  archive: 'M3 4h18v4H3zM5 8v12h14V8M10 12h4',
  close: 'M6 6l12 12M6 18 18 6',
  left: 'M10 5l-7 7 7 7M3 12h18',
  edit: 'M14 6l4 4M4 20l5-1L21 7l-4-4L5 15z',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  down: 'M6 9l6 6 6-6',
  export: 'M12 16V3m-5 5 5-5 5 5M4 14v6h16v-6',
  upload: 'M7 18a5 5 0 0 1-1-10 7 7 0 0 1 13 2 4 4 0 0 1-1 8M12 21V11m-4 4 4-4 4 4',
  play: 'M7 4l12 8-12 8z',
  pause: 'M6 5h4v14H6zm8 0h4v14h-4z',
  prev: 'M5 5v14m14-14L8 12l11 7z',
  next: 'M19 5v14M5 5l11 7-11 7z',
  full: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
  video: 'M3 5h13v14H3zm13 5 5-3v10l-5-3',
  music:
    'M9 18V6l11-3v12M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm11-3a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM9 10l11-3',
  undo: 'M4 10h10a6 6 0 0 1 0 12M4 10l6-6m-6 6 6 6',
  redo: 'M20 10H10a6 6 0 0 0 0 12M20 10l-6-6m6 6-6 6',
  split: 'M4 5h5v14H4zm11 0h5v14h-5zM12 2v20',
  duplicate: 'M8 8h12v12H8zM4 16V4h12',
  remove: 'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  pulse: 'M2 12h4m3-5v10m3-14v18m3-15v12m3-8v4m3-3v2',
};
export const icon = (name) =>
  '<svg width="17" height="17" viewBox="0 0 24 24" fill="' +
  (['play', 'pause'].includes(name) ? 'currentColor' : 'none') +
  '" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
  paths[name] +
  '"/></svg>';
for (const el of document.querySelectorAll('[data-icon]'))
  el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon));
