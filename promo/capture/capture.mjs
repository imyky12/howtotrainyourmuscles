// Captures smooth 30 fps footage of the real app for the promo video.
// The app's ?test mode stops the clock: each frame is stepped with __advance(1/30) and screenshotted, so motion is perfectly
// even no matter how slow the machine is. __eval (test mode only) reaches the app's own functions for the coach scene.
// Needs the site running locally:  PORT=8796 node ../server.mjs   (from the repo root: node server.mjs)
// Usage: node capture/capture.mjs [scene ...]     (no scene = all)   → public/footage/<scene>.mp4
import puppeteer from 'puppeteer-core';
import {mkdirSync, rmSync, readFileSync, existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url)), PROMO = join(HERE, '..'), OUT = join(PROMO, 'public', 'footage');
const URL = process.env.SITE || 'http://localhost:8796/?test';
const BROWSER = process.env.BROWSER || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const FPS = 30, W = 1920, H = 1080;
const plan = JSON.parse(readFileSync(join(HERE, 'plan.json'), 'utf8'));

const browser = await puppeteer.launch({executablePath: BROWSER, headless: true, defaultViewport: {width: W, height: H, deviceScaleFactor: 1},
  args: ['--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--use-angle=d3d11', '--enable-unsafe-swiftshader', '--hide-scrollbars', '--mute-audio']});
const page = await browser.newPage();
page.on('pageerror', e => console.warn('[page error]', e.message));

async function boot() {
  await page.goto(URL, {waitUntil: 'load'});
  await page.waitForFunction(() => window.__ready, {timeout: 180000});
  await page.evaluate(() => { localStorage.clear(); document.documentElement.style.cursor = 'none'; });
}
const ev = (fn, ...a) => page.evaluate(fn, ...a);
const step = (n = 1) => ev(n => { for (let i = 0; i < n; i++) __advance(1 / 30); __renderNow(); }, n);
// fast-forward without capturing (in 1/30 s steps, so motion logic stays the same)
async function skip(sec) { const n = Math.round(sec * FPS); for (let i = 0; i < n; i += 30) await ev(k => { for (let j = 0; j < k; j++) __advance(1 / 30); }, Math.min(30, n - i)); await step(0); }
async function waitFlow(flow, maxSec = 60) { for (let t = 0; t < maxSec * FPS; t += 15) { if (await ev(() => __api.state.flow) === flow) return true; await ev(() => { for (let j = 0; j < 15; j++) __advance(1 / 30); }); } return false; }

// record `sec` seconds; perFrame(i) runs before each frame is stepped and shot
async function record(name, sec, perFrame = async () => {}) {
  const dir = join(OUT, name); rmSync(dir, {recursive: true, force: true}); mkdirSync(dir, {recursive: true});
  const n = Math.round(sec * FPS), t0 = Date.now();
  for (let i = 0; i < n; i++) {
    await perFrame(i);
    await step(1);
    await page.screenshot({path: join(dir, String(i + 1).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 92});
  }
  console.log(`${name}: ${n} frames in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  execFileSync('npx', ['remotion', 'ffmpeg', '-v', 'error', '-y', '-framerate', String(FPS), '-i', join(dir, '%04d.jpg'),
    '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', join(OUT, name + '.mp4')], {cwd: PROMO, shell: true, stdio: 'inherit'});
  rmSync(dir, {recursive: true, force: true});
}
const orbit = (dAz) => ev(d => { const c = __api.cam; c.taz += d; }, dAz);

const SCENES = {
  // the opening: landing page, then the walk into the gym
  async walkin() {
    await boot();
    await record('walkin', 1.2);
    await ev(() => __api.start());
    await record('walkin-go', 9);
  },
  // the coach asks what we're training; a request is typed; the AI plan appears
  async coach() {
    await boot();
    await ev(() => { __api.start(); __api.skipIntro(); });
    await skip(3);
    await ev(() => __eval("AI.on=true;$('#aiAsk').hidden=false;$('#tCoach').hidden=false;$('#aiIn').dataset.ph=$('#aiIn').placeholder;"));
    const text = 'legs, sore knee, 30 minutes';
    await record('coach', 7.5, async i => {
      const t = i / FPS;
      if (t >= 0.8 && t < 2.6) { const k = Math.min(text.length, Math.ceil((t - 0.8) / 1.6 * text.length)); await ev(s => { const el = document.querySelector('#aiIn'); el.value = s; el.dispatchEvent(new Event('input')); }, text.slice(0, k)); }
      if (i === Math.round(3.0 * FPS)) await ev(() => __eval("say('Give me a second…')"));
      if (i === Math.round(3.6 * FPS)) await ev(p => { window.__plan = p; __eval('useAIPlan(window.__plan)'); }, plan);
    });
  },
  // squat: right vs wrong, side by side, with the mistakes panel
  async split() {
    await boot();
    await ev(() => { __api.start(); __api.skipIntro(); __api.chooseGroup('legs'); __api.goExercise('squat'); });
    if (!await waitFlow('exercise')) throw new Error('squat: never reached the station');
    await skip(1.5);
    await ev(() => { __api.openMistakes(); __api.setForm('kneeIn'); });
    await skip(1.2);
    await record('split', 7, () => orbit(0.0025));
  },
  // the problem shot: the squat with the knees caving in, front view, no app UI (the video adds its own label)
  async wrong() {
    await boot();
    await ev(() => { __api.start(); __api.skipIntro(); __api.chooseGroup('legs'); __api.goExercise('squat'); });
    if (!await waitFlow('exercise')) throw new Error('squat: never reached the station');
    await skip(1.5);
    await ev(() => {
      document.querySelectorAll('body > *').forEach(el => { if (el.id !== 'gl') el.style.visibility = 'hidden'; });
      __api.coach.root.visible = false;
      __api.setForm('good');
    });
    await skip(2);
    const az = await ev(() => __api.cam.taz) - 0.30;
    await ev(a => { __api.setForm('kneeIn'); const c = __api.cam; c.taz = a; c.tel = 0.14; c.tr = 2.3; }, az);
    await skip(3);
    await record('wrong', 4.5, () => ev(a => { const c = __api.cam; c.taz = a; c.tel = 0.14; c.tr -= 0.0015; }, az));
  },
  // bench press: the working muscles light up, slow orbit around the lifter
  async muscles() {
    await boot();
    await ev(() => { __api.start(); __api.skipIntro(); __api.chooseGroup('chest'); __api.goExercise('bbFlat'); });
    if (!await waitFlow('exercise')) throw new Error('bench: never reached the station');
    await skip(1.5);
    await ev(() => __api.setPreset('three'));
    await skip(1);
    await record('muscles', 7, () => orbit(0.004));
  },
  // step-by-step learning on the deadlift
  async learn() {
    await boot();
    await ev(() => { __api.start(); __api.skipIntro(); __api.chooseGroup('back'); __api.goExercise('deadlift'); });
    if (!await waitFlow('exercise')) throw new Error('deadlift: never reached the station');
    await skip(1.5);
    await ev(() => __api.enterLearn(0));
    await skip(0.5);
    await record('learn', 7, async i => { if (i === Math.round(3.5 * FPS)) await ev(() => __api.learnClick('[data-i="1"], .next, [data-l="next"]')); });
  },
};

const want = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(SCENES);
mkdirSync(OUT, {recursive: true});
try {
  const info = await ev(() => null).catch(() => null);
  for (const s of want) { if (!SCENES[s]) throw new Error('unknown scene ' + s); console.log('→', s); await SCENES[s](); }
} finally { await browser.close(); }
