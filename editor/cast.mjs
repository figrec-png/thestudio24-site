// Keep the reference picture inside the local Library. Only the written brief goes to AI Director.
export function identity(person) {
  return person
    ? 'Keep the same character in every shot. ' + person.name + ' — ' + person.description.trim()
    : '';
}
export function lockIdentity(shots, person) {
  if (!person) return shots;
  const prefix = identity(person);
  return shots.map((s) => ({
    ...s,
    seed: person.seed,
    prompt: (prefix + '\n' + s.prompt).slice(0, 4000),
  }));
}
export async function startFrame(person, asset) {
  if (!asset?.blob || asset.id !== person.reference) throw Error('The reference take is missing.');
  const el = document.createElement(asset.still ? 'img' : 'video');
  const url = URL.createObjectURL(asset.blob);
  try {
    if (asset.still) {
      el.src = url;
      await el.decode();
    } else {
      el.muted = true;
      el.playsInline = true;
      await new Promise((r, j) => {
        el.onloadeddata = r;
        el.onerror = () => j(Error('Could not read the reference.'));
        el.src = url;
      });
    }
    const c = document.createElement('canvas');
    const width = el.videoWidth || el.naturalWidth,
      height = el.videoHeight || el.naturalHeight;
    const scale = Math.min(1, 1920 / Math.max(width, height));
    c.width = Math.round(width * scale);
    c.height = Math.round(height * scale);
    c.getContext('2d').drawImage(el, 0, 0, c.width, c.height);
    const png = await new Promise((resolve) => c.toBlob(resolve, 'image/png'));
    const r = await fetch('/api/frame', {
      method: 'POST',
      headers: { 'X-Studio': '24', 'Content-Type': 'image/png' },
      body: png,
    });
    if (!r.ok) throw Error('Studio could not save the reference frame.');
    return (await r.json()).image;
  } finally {
    URL.revokeObjectURL(url);
  }
}
