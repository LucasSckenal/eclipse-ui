#!/usr/bin/env node
// Instala a skill da Eclipse UI no Claude Code, sem npm publicado:
//   npx github:LucasSckenal/eclipse-ui skill            (na sua pasta de skills, vale para todos os projetos)
//   npx github:LucasSckenal/eclipse-ui skill --projeto  (só neste projeto: .claude/skills)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const [cmd, ...resto] = process.argv.slice(2);
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const de = path.join(raiz, 'skill', 'eclipse-ui');

if (cmd !== 'skill') {
  console.log('Eclipse UI\n\n  eclipse-ui skill             instala a skill do Claude em ~/.claude/skills/eclipse-ui\n  eclipse-ui skill --projeto   instala só neste projeto, em .claude/skills/eclipse-ui\n');
  process.exit(cmd ? 1 : 0);
}
if (!fs.existsSync(path.join(de, 'SKILL.md'))) { console.error('Não achei a skill dentro do pacote.'); process.exit(1); }
const base = resto.includes('--projeto') ? path.join(process.cwd(), '.claude', 'skills') : path.join(os.homedir(), '.claude', 'skills');
const para = path.join(base, 'eclipse-ui');
const tinha = fs.existsSync(para);
fs.mkdirSync(base, { recursive: true });
fs.cpSync(de, para, { recursive: true });
console.log(`${tinha ? 'Skill atualizada' : 'Skill instalada'} em ${para}`);
console.log('Abra o Claude Code e peça, por exemplo: "monta uma tela de login com a Eclipse UI".');
