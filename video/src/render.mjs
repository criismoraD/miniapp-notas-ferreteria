// Renderizador: dibuja cada fotograma con @napi-rs/canvas y lo envía a ffmpeg.
//
//   node src/render.mjs --cues                 → solo escribe build/cues.json
//   node src/render.mjs --stills 0.5,4.2,9     → PNG de control en build/stills/
//   node src/render.mjs --from 4 --to 8        → fragmento de video (build/preview.mp4)
//   node src/render.mjs                        → video completo (+ audio si existe build/mix.wav)
import { createCanvas } from '@napi-rs/canvas';
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { loadAll, loadTimeline, BUILD, VIDEO } from './lib/assets.mjs';
import { buildStoryboard } from './scenes.mjs';

const argv = process.argv.slice(2);
const arg = (name, def = null) => {
  const i = argv.indexOf('--' + name);
  if (i < 0) return def;
  const v = argv[i + 1];
  return v == null || v.startsWith('--') ? true : v;
};

function ffmpegPath() {
  if (process.env.FFMPEG) return process.env.FFMPEG;
  for (const py of [process.env.PYTHON, 'python3', 'python'].filter(Boolean)) {
    try {
      return execFileSync(py, ['-c', 'import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())'], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    } catch { /* probar el siguiente intérprete */ }
  }
  return 'ffmpeg';
}

await loadAll();
const tl = loadTimeline();
const sb = buildStoryboard(tl);
fs.mkdirSync(BUILD, { recursive: true });
fs.writeFileSync(path.join(BUILD, 'cues.json'), JSON.stringify({ duration: sb.duration, bpm: tl.bpm, marks: sb.T, cues: sb.cues }, null, 1));
if (arg('cues')) {
  console.log(`cues.json: ${sb.cues.length} señales, duración ${sb.duration.toFixed(2)} s`);
  process.exit(0);
}

const W = 1080, H = 1920;
const canvas = createCanvas(W, H);
const ctx = canvas.getContext('2d');

const stills = arg('stills');
if (stills) {
  const dir = path.join(BUILD, 'stills');
  fs.mkdirSync(dir, { recursive: true });
  const scale = parseFloat(arg('scale', '0.5'));
  const small = createCanvas(Math.round(W * scale), Math.round(H * scale));
  const sctx = small.getContext('2d');
  for (const s of String(stills).split(',')) {
    const t = parseFloat(s);
    const t0 = Date.now();
    sb.renderFrame(ctx, t);
    const ms = Date.now() - t0;
    sctx.drawImage(canvas, 0, 0, small.width, small.height);
    const file = path.join(dir, `t${t.toFixed(2).padStart(6, '0')}.png`);
    fs.writeFileSync(file, small.encodeSync('png'));
    console.log(`${file}  (${ms} ms)`);
  }
  process.exit(0);
}

const fps = parseInt(arg('fps', String(tl.fps || 30)), 10);
const total = Math.round(sb.duration * fps);
const fromF = Math.max(0, Math.round(parseFloat(arg('from', '0')) * fps));
const toF = Math.min(total, Math.round(parseFloat(arg('to', String(sb.duration))) * fps));
const partial = arg('from') || arg('to');
const mix = path.join(BUILD, 'mix_master.wav');
const withAudio = !partial && !arg('noaudio') && fs.existsSync(mix);
const out = arg('out', partial ? path.join(BUILD, 'preview.mp4') : path.join(VIDEO, 'export', 'manos-a-la-obra_anuncio_30s_9x16.mp4'));
fs.mkdirSync(path.dirname(out), { recursive: true });

const ffArgs = [
  '-y', '-hide_banner', '-loglevel', 'error',
  '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(fps), '-i', '-',
];
if (withAudio) ffArgs.push('-i', mix);
ffArgs.push(
  '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
  '-c:v', 'libx264', '-preset', partial ? 'veryfast' : 'slow', '-crf', partial ? '22' : '17',
  '-profile:v', 'high', '-level:v', '4.2', '-g', String(fps * 2), '-bf', '2',
  '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
);
if (withAudio) ffArgs.push('-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest');
ffArgs.push('-movflags', '+faststart', out);

const ff = spawn(ffmpegPath(), ffArgs, { stdio: ['pipe', 'inherit', 'inherit'] });
const done = new Promise((res, rej) => ff.on('close', (c) => (c === 0 ? res() : rej(new Error('ffmpeg salió con código ' + c)))));
const t0 = Date.now();
for (let f = fromF; f < toF; f++) {
  sb.renderFrame(ctx, f / fps);
  const buf = Buffer.from(canvas.data());
  if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
  if ((f - fromF) % 60 === 0) {
    const el = (Date.now() - t0) / 1000;
    process.stdout.write(`\rfotograma ${f}/${toF}  ${((f - fromF + 1) / el).toFixed(1)} fps   `);
  }
}
ff.stdin.end();
await done;
console.log(`\n✔ ${out}  (${toF - fromF} fotogramas, ${((Date.now() - t0) / 1000).toFixed(1)} s${withAudio ? ', con audio' : ', sin audio'})`);
