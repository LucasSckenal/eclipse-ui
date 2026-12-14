// Gera skill/eclipse-ui/pecas.md a partir da vitrine (index.html) e de skill/quando.json.
// Rode na raiz do projeto: node skill/gerar.mjs   (sem dependências)
import fs from 'node:fs';
const html = fs.readFileSync('index.html', 'utf8');
const quando = JSON.parse(fs.readFileSync('skill/quando.json', 'utf8'));
const des = s => s.replace(/&#10;/g, '\n').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const slug = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const secoes = [...html.matchAll(/<section class="pecas" id="([^"]+)"[^>]*>([\s\S]*?)\n<\/section>/g)];
const pecas = []; let n = 0;
for (const [, id, corpo] of secoes) {
  const titulo = (corpo.match(/<h2 class="e-titulo">([^<]+)<\/h2>/) || [])[1] || id;
  for (const art of corpo.split(/<article class="peca/).slice(1)) {
    const rot = (art.match(/<div class="pe"><span class="e-rotulo">([^<]+)<\/span>/) || [])[1];
    if (!rot) continue;
    const [nome, ...dica] = des(rot).split(' · ');
    const m = art.match(/data-copia='([^']*)'/) || art.match(/data-copia="([^"]*)"/);
    n++; let sl = slug(nome); if (pecas.some(p => p.slug === sl)) sl += '-' + slug(titulo);
    pecas.push({ n, secao: titulo, nome: nome.trim(), slug: sl, dica: dica.join(' · '), codigo: m ? des(m[1]).trim() : '' });
  }
}
const falta = pecas.filter(p => !quando[p.slug]).map(p => p.slug);
if (falta.length) console.warn('sem "quando usar":', falta.join(', '));
let md = `# As ${pecas.length} peças da Eclipse UI\n\nGerado por \`node skill/gerar.mjs\` a partir da vitrine. Não edite à mão: mude \`index.html\` ou \`skill/quando.json\` e gere de novo.\n\nCada peça: quando usar, o que precisa de JS e o código mínimo.\n`;
let sec = '';
for (const p of pecas) {
  if (p.secao !== sec) { sec = p.secao; md += `\n## ${sec}\n\n` + pecas.filter(x => x.secao === sec).map(x => x.nome).join(' · ') + '\n'; }
  const js = /EclipseUI\.|<script|<eui-/.test(p.codigo);
  md += `\n### ${p.nome}\n\n${quando[p.slug] || ''}${p.dica ? `\n\nNa vitrine: ${p.dica}.` : ''}${js ? ' Precisa do `eclipse-ui.js`.' : ''}\n\n` + (p.codigo ? '```html\n' + p.codigo + '\n```\n' : '_Sem código: é a própria lib (veja o SKILL.md)._\n');
}
fs.mkdirSync('skill/eclipse-ui', { recursive: true });
fs.writeFileSync('skill/eclipse-ui/pecas.md', md);
console.log(pecas.length, 'peças →', 'skill/eclipse-ui/pecas.md');

// a skill leva a lib junto, para funcionar em qualquer pasta
fs.mkdirSync('skill/eclipse-ui/lib', { recursive: true });
for (const f of ['eclipse-ui.css', 'eclipse-ui.js']) fs.copyFileSync(f, 'skill/eclipse-ui/lib/' + f);
console.log('lib copiada para skill/eclipse-ui/lib');
// se a skill já está instalada no Claude Code, ela é atualizada junto
const casa = (await import('node:os')).homedir() + '/.claude/skills/eclipse-ui';
if (fs.existsSync(casa)) { fs.cpSync('skill/eclipse-ui', casa, { recursive: true }); console.log('skill instalada atualizada:', casa); }

// o .zip da skill para baixar no site (Começar › Claude): zip simples, sem compressão, sem dependências
{
  const crcT = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = b => { let c = 0xFFFFFFFF; for (const x of b) c = crcT[(c ^ x) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  const arquivos = []; const anda = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = d + '/' + f.name; f.isDirectory() ? anda(p) : arquivos.push(p); } };
  anda('skill/eclipse-ui');
  const partes = [], centro = []; let pos = 0;
  for (const p of arquivos.sort()) {
    const nome = Buffer.from(p.replace(/^skill\//, '')), dados = fs.readFileSync(p), c = crc(dados);
    const loc = Buffer.alloc(30); loc.writeUInt32LE(0x04034b50, 0); loc.writeUInt16LE(20, 4); loc.writeUInt16LE(0x0800, 6); loc.writeUInt16LE(0, 8); loc.writeUInt32LE(0x5C210000, 10);
    loc.writeUInt32LE(c, 14); loc.writeUInt32LE(dados.length, 18); loc.writeUInt32LE(dados.length, 22); loc.writeUInt16LE(nome.length, 26); loc.writeUInt16LE(0, 28);
    partes.push(loc, nome, dados);
    const cen = Buffer.alloc(46); cen.writeUInt32LE(0x02014b50, 0); cen.writeUInt16LE(20, 4); cen.writeUInt16LE(20, 6); cen.writeUInt16LE(0x0800, 8); cen.writeUInt16LE(0, 10); cen.writeUInt32LE(0x5C210000, 12);
    cen.writeUInt32LE(c, 16); cen.writeUInt32LE(dados.length, 20); cen.writeUInt32LE(dados.length, 24); cen.writeUInt16LE(nome.length, 28); cen.writeUInt32LE(pos, 42);
    centro.push(cen, nome); pos += 30 + nome.length + dados.length;
  }
  const tamCentro = centro.reduce((n, b) => n + b.length, 0), fim = Buffer.alloc(22);
  fim.writeUInt32LE(0x06054b50, 0); fim.writeUInt16LE(arquivos.length, 8); fim.writeUInt16LE(arquivos.length, 10); fim.writeUInt32LE(tamCentro, 12); fim.writeUInt32LE(pos, 16);
  fs.writeFileSync('eclipse-ui-skill.zip', Buffer.concat([...partes, ...centro, fim]));
  console.log('skill em zip: eclipse-ui-skill.zip (' + arquivos.length + ' arquivos)');
}

// o plugin do Claude Code (instalado pelo GitHub: /plugin marketplace add LucasSckenal/eclipse-ui) leva a mesma skill
fs.rmSync('plugin/skills', { recursive: true, force: true });
fs.cpSync('skill/eclipse-ui', 'plugin/skills/eclipse-ui', { recursive: true });
{ const v = JSON.parse(fs.readFileSync('package.json', 'utf8')).version;
  for (const f of ['plugin/.claude-plugin/plugin.json', '.claude-plugin/marketplace.json']) { const j = JSON.parse(fs.readFileSync(f, 'utf8')); if (j.version) j.version = v; (j.plugins || []).forEach(p => p.version = v); fs.writeFileSync(f, JSON.stringify(j, null, 2) + '\n'); } }
console.log('plugin atualizado: plugin/skills/eclipse-ui');
