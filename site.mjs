// Monta _site/ só com o que o site usa (sem os projetos dos vídeos, o React e os rascunhos; a skill vai só no .zip).
// Uso: node site.mjs [endereço do site]   (ex.: node site.mjs https://usuario.github.io/eclipse-ui)
// Com o endereço, a imagem de compartilhamento vira absoluta (WhatsApp, X e afins pedem assim).
import fs from 'node:fs';
import path from 'node:path';

const raiz = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1'));
const saida = path.join(raiz, '_site');
const base = (process.argv[2] || '').replace(/\/$/, '');
const itens = ['index.html', 'vidro.html', 'testes.html', '404.html', 'favicon.svg', 'apple-touch-icon.png', 'og.png',
  'eclipse-ui.css', 'eclipse-ui.js', 'eclipse-ui.d.ts', 'LICENSE', 'modelos', 'video/pecas', 'skill/quando.json', 'eclipse-ui-skill.zip'];

fs.rmSync(saida, { recursive: true, force: true });
for (const i of itens) {
  const de = path.join(raiz, i), para = path.join(saida, i);
  if (!fs.existsSync(de)) { console.error('falta:', i); process.exitCode = 1; continue; }
  fs.mkdirSync(path.dirname(para), { recursive: true });
  fs.cpSync(de, para, { recursive: true });
}
fs.writeFileSync(path.join(saida, '.nojekyll'), '');
if (base) for (const f of ['index.html', 'vidro.html', 'testes.html']) {
  const p = path.join(saida, f); let s = fs.readFileSync(p, 'utf8');
  s = s.replace(/(property="og:image" content=")og\.png/, `$1${base}/og.png`).replace(/(name="twitter:image" content=")og\.png/, `$1${base}/og.png`)
       .replace(/(property="og:url" content=")([^"]*)/, (_, a, u) => `${a}${base}/${u}`);
  fs.writeFileSync(p, s);
}
const tam = d => fs.readdirSync(d, { withFileTypes: true }).reduce((t, e) => t + (e.isDirectory() ? tam(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size), 0);
console.log(`_site pronto: ${(tam(saida) / 1048576).toFixed(1)} MB${base ? ' · ' + base : ''}`);
