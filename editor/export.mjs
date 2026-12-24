import { caption } from './lyrics.mjs';
import { dimensions, paint, fps, lengthOf } from './engine.mjs';
import { mix, soundTracks } from './audio.mjs';
import {
  Input,
  BlobSource,
  ALL_FORMATS,
  CanvasSink,
  Output,
  Mp4OutputFormat,
  WebMOutputFormat,
  BufferTarget,
  CanvasSource,
  AudioBufferSource,
  canEncodeVideo,
  canEncodeAudio,
} from '../lib/mediabunny.min.mjs';
export async function encode(project, assets, music, size, signal, progress) {
  if (typeof VideoEncoder === 'undefined' || typeof VideoDecoder === 'undefined')
    throw Error('This browser cannot export video. Update your browser or save the editable project and export on a supported desktop browser.');
  const frames = lengthOf(project.clips);
  if (!frames) throw Error('Add a clip first.');
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = dimensions(project.aspect, size);
  const tracks = soundTracks(project, assets, music),
    settings = { width: canvas.width, height: canvas.height, bitrate: size === 1080 ? 12e6 : 6e6 };
  const supports = async (v, a) =>
    (await canEncodeVideo(v, settings)) &&
    (!tracks.length ||
      (await canEncodeAudio(a, { numberOfChannels: 2, sampleRate: 48000, bitrate: 192000 })));
  const mp4 = await supports('avc', 'aac');
  if (!mp4 && !(await supports('vp9', 'opus')))
    throw Error('This browser cannot encode the selected format. Try 720p or export in a supported desktop browser.');
  const ext = mp4 ? 'mp4' : 'webm';
  const out = new Output({
    target: new BufferTarget(),
    format: mp4 ? new Mp4OutputFormat({ fastStart: 'in-memory' }) : new WebMOutputFormat(),
  });
  const v = new CanvasSource(canvas, {
    codec: mp4 ? 'avc' : 'vp9',
    bitrate: settings.bitrate,
    keyFrameInterval: 2,
  });
  out.addVideoTrack(v, { frameRate: fps });
  const audio = tracks.length
    ? new AudioBufferSource({ codec: mp4 ? 'aac' : 'opus', bitrate: 192000 })
    : null;
  if (audio) out.addAudioTrack(audio);
  await out.start();
  let written = 0;
  try {
    progress(0, ext);
    if (audio) {
      const buffer = await mix(tracks, frames);
      signal.throwIfAborted();
      await audio.add(buffer);
      audio.close();
    }
    for (const c of project.clips) {
      const asset = assets.get(c.id);
      const add = async (media) => {
        signal.throwIfAborted();
        if (!media) throw Error('Could not decode ' + asset.name + '. Try an H.264 MP4.');
        paint(canvas, media, c);
        caption(canvas, project, written);
        await v.add(written / fps, 1 / fps);
        written++;
        if (written % 6 === 0 || written === frames) {
          progress(written / frames, ext);
          if (written % 24 === 0) await new Promise((r) => setTimeout(r, 0));
        }
      };
      if (asset.still) {
        for (let i = 0; i < c.frames; i++) await add(asset.el);
        continue;
      }
      const input = new Input({ formats: ALL_FORMATS, source: new BlobSource(asset.blob) });
      try {
        const track = await input.getPrimaryVideoTrack();
        if (!track || !(await track.canDecode()))
          throw Error('Cannot decode ' + asset.name + '. Try an H.264 MP4.');
        const sink = new CanvasSink(track, { poolSize: 2 });
        const start = await track.getFirstTimestamp();
        const times = Array.from({ length: c.frames }, (_, i) => start + (c.in + i + 0.001) / fps);
        for await (const f of sink.canvasesAtTimestamps(times)) await add(f?.canvas);
      } finally {
        input.dispose();
      }
    }
    if (written !== frames) throw Error('Some frames could not be decoded.');
    v.close();
    signal.throwIfAborted();
    await out.finalize();
    return { blob: new Blob([out.target.buffer], { type: 'video/' + ext }), ext };
  } catch (e) {
    await out.cancel().catch(() => {});
    throw e;
  }
}
