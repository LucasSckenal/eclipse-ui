// Confere uma página feita com a Eclipse UI: classes e-* e funções EclipseUI.* que não existem na lib.
// Uso: node confere.mjs pagina.html   (sem dependências; lê a lib em lib/ ao lado deste arquivo)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const aqui = path.dirname(fileURLToPath(import.meta.url));
const css = fs.readFileSync(path.join(aqui, 'lib/eclipse-ui.css'), 'utf8');
const js = fs.readFileSync(path.join(aqui, 'lib/eclipse-ui.js'), 'utf8');
const alvo = process.argv[2]; if (!alvo) { console.log('uso: node confere.mjs pagina.html'); process.exit(1); }
const html = fs.readFileSync(alvo, 'utf8');
const naLib = new Set([...css.matchAll(/\.(e-[a-z0-9-]+)/g), ...js.matchAll(/['" .](e-[a-z0-9-]+)/g)].map(m => m[1]));
const usadas = new Set();
for (const m of html.matchAll(/class(?:Name)?\s*=\s*["'`]([^"'`]+)["'`]/g)) m[1].split(/\s+/).filter(c => c.startsWith('e-')).forEach(c => usadas.add(c));
for (const m of html.matchAll(/classList\.(?:add|toggle|remove)\(([^)]*)\)/g)) for (const c of m[1].matchAll(/['"](e-[a-z0-9-]+)['"]/g)) usadas.add(c[1]);
const api = new Set([...js.matchAll(/EclipseUI\.([a-zA-Z0-9]+)\s*=/g), ...js.matchAll(/^\s{4}([a-z][a-zA-Z0-9]*)\(/gm)].map(m => m[1]));
const fns = new Set([...html.matchAll(/EclipseUI\.([a-zA-Z0-9]+)/g)].map(m => m[1]));
const elementos = new Set([...js.matchAll(/customElements\.define\('([a-z-]+)'/g)].map(m => m[1]));
const tags = new Set([...html.matchAll(/<(eui-[a-z-]+)/g)].map(m => m[1]));
const erros = [
  ...[...usadas].filter(c => !naLib.has(c)).map(c => `classe que não existe: ${c}`),
  ...[...fns].filter(f => !api.has(f)).map(f => `função que não existe: EclipseUI.${f}`),
  ...[...tags].filter(t => !elementos.has(t)).map(t => `elemento que não existe: <${t}>`),
];
const destaques = (html.match(/class="[^"]*\be-bt\b[^"]*\be-destaque\b/g) || []).length;
const avisos = destaques > 1 ? [`${destaques} botões e-destaque na página: numa mesma tela, o certo é um`] : [];
if (/<eui-|EclipseUI\./.test(html) && !/eclipse-ui\.js/.test(html)) erros.push('usa peças com JS mas não carrega o eclipse-ui.js');
if (!/eclipse-ui\.css/.test(html)) erros.push('não carrega o eclipse-ui.css');
avisos.forEach(a => console.log('! ' + a));
console.log(erros.length ? erros.map(e => '× ' + e).join('\n') : `✓ ${usadas.size} classes, ${fns.size} funções e ${tags.size} elementos, todos da lib`);
process.exit(erros.length ? 2 : 0);
