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
