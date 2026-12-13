// Grava um vídeo curto de cada peça da vitrine (sem som), direto do Chrome, sem nada pago.
// Uso: sirva a pasta do projeto (npx --yes serve -l 5250 .) e rode: node video/pecas.mjs [slug ...]
// Saída: video/pecas/<slug>.mp4 (1280 de largura, 6 s, H.264). Precisa do Chrome e do ffmpeg no PATH.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const BASE = process.env.EUI_URL || 'http://localhost:5250/index.html';
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const SAIDA = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), 'pecas');
const SEG = 6, FPS = 30, PORTA = 9361;
fs.mkdirSync(SAIDA, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'eui-pecas-'));
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORTA}`, '--user-data-dir=' + path.join(tmp, 'perfil'), '--no-first-run', '--hide-scrollbars', '--window-size=1920,1200', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore' });
const dorme = ms => new Promise(r => setTimeout(r, ms));
let abas; for (let i = 0; i < 60; i++) { try { abas = await (await fetch(`http://127.0.0.1:${PORTA}/json`)).json(); break; } catch { await dorme(250); } }
const ws = new WebSocket(abas.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const espera = {}; let aoQuadro = null;
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && espera[d.id]) { espera[d.id](d); delete espera[d.id]; } else if (d.method === 'Page.screencastFrame') aoQuadro && aoQuadro(d.params); };
const manda = (method, params = {}) => new Promise(r => { const i = ++id; espera[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
const avalia = async e => (await manda('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result?.result?.value;
const mouse = (type, x, y) => manda('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: 1 });

await manda('Page.enable'); await manda('Runtime.enable');
await manda('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1200, deviceScaleFactor: 1, mobile: false });
await manda('Page.navigate', { url: BASE }); await dorme(4000);
const todas = await avalia(`JSON.stringify([...document.querySelectorAll('.peca[data-slug]')].map(p => ({ slug: p.dataset.slug, nome: p.dataset.nome, rotulo: p.querySelector('.pe .e-rotulo')?.textContent || '' })))`);
let lista = JSON.parse(todas); const pedidas = process.argv.slice(2);
if (pedidas.length) lista = lista.filter(p => pedidas.includes(p.slug));
console.log(lista.length, 'peças');

for (const p of lista) {
  await avalia(`location.hash = '#p/${p.slug}'`); await dorme(2200);
  // o quadro da peça na tela (em px CSS)
  const r = JSON.parse(await avalia(`JSON.stringify((q => q ? (r => ({ x: r.x, y: r.y, width: r.width, height: r.height, sx: scrollX, sy: scrollY }))(q.getBoundingClientRect()) : null)(document.querySelector('.peca.vit-on')))`) || 'null');
  if (!r) { console.log('sem quadro:', p.slug); continue; }
  const pasta = path.join(tmp, p.slug); fs.mkdirSync(pasta, { recursive: true });
  const quadros = []; let t0 = 0;
  // o screencast manda um quadro a cada mudança da tela; cada um guarda a hora
  aoQuadro = f => { const t = f.metadata.timestamp; if (!t0) t0 = t; if (t - t0 <= SEG) { const nome = path.join(pasta, String(quadros.length).padStart(4, '0') + '.jpg'); fs.writeFileSync(nome, Buffer.from(f.data, 'base64')); quadros.push({ nome, t: t - t0 }); } manda('Page.screencastFrameAck', { sessionId: f.sessionId }); };
  await manda('Page.startScreencast', { format: 'jpeg', quality: 90, everyNthFrame: 1, maxWidth: 1920, maxHeight: 1200 });
  const comeco = Date.now();
  // o roteiro: o mouse passa pela peça; nas que pedem clique, clica no primeiro botão do palco
  const cx = r.x + r.width / 2, cy = r.y + r.height * .45;
  for (let i = 0; i <= 20; i++) { await mouse('mouseMoved', r.x + r.width * (.2 + .6 * i / 20), cy + Math.sin(i / 3) * 30); await dorme(40); }
  if (/clique|clica|segure|arraste/i.test(p.rotulo)) {
    const b = JSON.parse(await avalia(`JSON.stringify((b => b ? (r => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 }))(b.getBoundingClientRect()) : null)(document.querySelector('.peca.vit-on .palco button, .peca.vit-on .palco [role=button], .peca.vit-on .palco input')))`) || 'null');
    if (b) { await mouse('mouseMoved', b.x, b.y); await dorme(300); await mouse('mousePressed', b.x, b.y); await dorme(/segure/i.test(p.rotulo) ? 1300 : 90); await mouse('mouseReleased', b.x, b.y); }
  }
  await mouse('mouseMoved', cx, cy);
  // peças que precisam rolar por dentro: rola devagar até o fim
  await avalia(`(d => { if (!d) return; const t0 = performance.now(), fim = d.scrollHeight - d.clientHeight; const anda = t => { const f = Math.min(1, (t - t0) / 4200); d.scrollTop = fim * (f < .5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2); if (f < 1) requestAnimationFrame(anda); }; requestAnimationFrame(anda); })(document.querySelector('.peca.vit-on .revela-demo'))`);
  while (Date.now() - comeco < SEG * 1000 + 300) await dorme(100);
  await manda('Page.stopScreencast'); aoQuadro = null;
  await mouse('mouseMoved', 5, 5);
  if (quadros.length < 5) { console.log('poucos quadros:', p.slug); continue; }
  // cada quadro dura até o próximo; recorta o quadro da peça (x2 pela densidade) e passa para 30 fps
  const lst = quadros.map((q, i) => `file '${q.nome.replace(/\\/g, '/')}'\nduration ${((quadros[i + 1]?.t ?? SEG) - q.t).toFixed(4)}`).join('\n') + `\nfile '${quadros.at(-1).nome.replace(/\\/g, '/')}'`;
  const lstF = path.join(pasta, 'lista.txt'); fs.writeFileSync(lstF, lst);
  // recorta o quadro da peça; mede a escala pela primeira imagem
  const px = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', quadros[0].nome]).stdout.toString().trim().split(',').map(Number);
  const k = px[0] / 1920, m = 10, par = n => Math.floor(n / 2) * 2;
  const x0 = Math.max(0, Math.round((r.x - m) * k)), y0 = Math.max(0, Math.round((r.y - m) * k));
  const cw = par(Math.min(px[0] - x0, (r.width + m * 2) * k)), ch = par(Math.min(px[1] - y0, (r.height + m * 2) * k));
  const crop = `crop=${cw}:${ch}:${x0}:${y0},scale=${Math.min(1280, cw)}:-2:flags=lanczos,fps=${FPS}`;
  const out = path.join(SAIDA, p.slug + '.mp4');
  const f = spawnSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lstF, '-vf', crop, '-t', String(SEG), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '22', '-preset', 'slow', '-movflags', '+faststart', out]);
  console.log(f.status === 0 ? 'ok' : 'erro', p.slug, quadros.length + ' quadros', f.stderr?.toString().slice(0, 200) || '');
  fs.rmSync(pasta, { recursive: true, force: true });
}
chrome.kill(); await dorme(800); try { fs.rmSync(tmp, { recursive: true, force: true }); } catch {} process.exit(0);
