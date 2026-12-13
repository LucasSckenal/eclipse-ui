// Som dos vídeos da Eclipse UI, feito aqui, sem nada pago.
// trilha.wav: pad sintetizado com os mesmos acordes da trilha antiga (Lá, Fá, Sol, Mi menor) e um Ré novo na cena do vidro.
// efeitos.wav: os efeitos antigos ficam no lugar; a partir do corte entram 3,4 s de efeitos novos do vidro e o resto anda 3,4 s.
// uso: node som.mjs <h|v> <efeitos_antigo.wav> <pasta_saida>
import fs from "node:fs";
import path from "node:path";

const SR = 48000;
const [, , qual, efeitosAntigo, saida] = process.argv;
const CFG = {
  h: { total: 22.2, corte: 12.2, insere: 3.4, acordes: [["A", 0, 5.3], ["F", 5.3, 9.5], ["G", 9.5, 12.2], ["D", 12.2, 15.6], ["G", 15.6, 17.6], ["A", 17.6, 22.2]] },
  v: { total: 33.2, corte: 22.6, insere: 3.4, acordes: [["A", 0, 5.3], ["F", 5.3, 9.5], ["G", 9.5, 14.8], ["Em", 14.8, 19.6], ["A", 19.6, 22.6], ["D", 22.6, 26], ["A", 26, 27.6], ["F", 27.6, 33.2]] },
}[qual];

const midi = n => 440 * Math.pow(2, (n - 69) / 12);
// vozes (MIDI): baixo, miolo, topo; o mesmo desenho da trilha antiga
const VOZES = {
  A: [45, 52, 56, 59, 64],        // A2 E3 G#3 B3 E4
  F: [41, 48, 52, 55, 60, 64],    // F2 C3 E3 G3 C4 E4
  G: [43, 50, 54, 57, 62, 66],    // G2 D3 F#3 A3 D4 F#4
  Em: [40, 47, 52, 55, 59, 64],   // E2 B2 E3 G3 B3 E4
  D: [38, 45, 54, 57, 61, 64],    // D2 A2 F#3 A3 C#4 E4
};
const MELO = { A: [76, 71, 73, 76], F: [76, 72, 74, 79], G: [74, 78, 76, 74], Em: [71, 74, 76, 79], D: [73, 76, 78, 81] };

// ruído com semente (o mesmo som toda vez)
let seed = 12345;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 * 2 - 1; };

// --- trilha ---
function trilha() {
  const n = Math.round(CFG.total * SR), L = new Float32Array(n), R = new Float32Array(n);
  CFG.acordes.forEach(([nome, a, b], k) => {
    const ini = Math.max(0, a - (k === 0 ? 0 : 0.35)), fim = Math.min(CFG.total, b + 0.45);
    const ataque = k === 0 ? 1.4 : 0.5, solta = 0.6;
    VOZES[nome].forEach((m, vi) => {
      const f = midi(m), pan = (vi / (VOZES[nome].length - 1) - 0.5) * 0.6, gv = vi === 0 ? 0.20 : 0.11;
      for (let i = Math.floor(ini * SR); i < Math.floor(fim * SR) && i < n; i++) {
        const t = i / SR, u = t - ini;
        let env = Math.min(1, u / ataque); env = env * env * (3 - 2 * env);
        const r = (fim - t) / solta; if (r < 1) env *= Math.max(0, r * r);
        const trem = 1 + 0.06 * Math.sin(2 * Math.PI * (0.23 + vi * 0.04) * t + vi);
        let s = 0;
        for (const det of [-0.0016, 0.0016]) {
          const ph = 2 * Math.PI * f * (1 + det) * t;
          s += Math.sin(ph) + 0.28 * Math.sin(2 * ph) + 0.1 * Math.sin(3 * ph) + 0.04 * Math.sin(4 * ph);
        }
        s *= 0.5 * gv * env * trem;
        L[i] += s * (1 - pan); R[i] += s * (1 + pan);
      }
    });
    // uma linha de sinos bem baixa no alto, uma nota a cada ~0,8 s
    const notas = MELO[nome]; let q = 0;
    for (let t0 = a + 0.25; t0 < b - 0.3; t0 += 0.82, q++) {
      const f = midi(notas[q % notas.length]), pan = q % 2 ? 0.25 : -0.25;
      for (let i = Math.floor(t0 * SR); i < Math.min(n, Math.floor((t0 + 2.2) * SR)); i++) {
        const u = i / SR - t0, env = Math.min(1, u / 0.012) * Math.exp(-u * 2.2);
        const s = 0.045 * env * (Math.sin(2 * Math.PI * f * u) + 0.25 * Math.sin(2 * Math.PI * f * 2.01 * u) * Math.exp(-u * 4));
        L[i] += s * (1 - pan); R[i] += s * (1 + pan);
      }
    }
  });
  // sub bem leve que segue o baixo
  CFG.acordes.forEach(([nome, a, b]) => {
    const f = midi(VOZES[nome][0] - 12);
    for (let i = Math.floor(a * SR); i < Math.min(n, Math.floor((b + 0.3) * SR)); i++) {
      const t = i / SR, env = Math.min(1, (t - a) / 0.4) * Math.min(1, (b + 0.3 - t) / 0.4);
      const s = 0.05 * env * Math.sin(2 * Math.PI * f * t); L[i] += s; R[i] += s;
    }
  });
  // passa-baixa suave (um polo) para tirar o brilho de sintetizador
  for (const C of [L, R]) { let y = 0; const al = 1 - Math.exp(-2 * Math.PI * 2600 / SR); for (let i = 0; i < n; i++) { y += al * (C[i] - y); C[i] = y; } }
  // entra do silêncio e sai devagar no fim
  for (let i = 0; i < n; i++) { const t = i / SR; let g = Math.min(1, t / 1.2); g *= Math.min(1, (CFG.total - t) / 1.4); L[i] *= g; R[i] *= g; }
  return [L, R];
}

// --- filtros e peças de efeito ---
function bandaRuido(dur, f0, f1, q, env) {
  const n = Math.round(dur * SR), out = new Float32Array(n); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < n; i++) {
    const u = i / n, f = f0 * Math.pow(f1 / f0, u), w = 2 * Math.PI * f / SR, al = Math.sin(w) / (2 * q);
    const b0 = al, b2 = -al, a0 = 1 + al, a1 = -2 * Math.cos(w), a2 = 1 - al, x = rnd();
    const y = (b0 * x + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x; y2 = y1; y1 = y;
    out[i] = y * env(u, i / SR);
  }
  return out;
}
function vidroPing(f, dur, g) { // vidro: parciais inarmônicas, decaimento rápido nas altas
  const n = Math.round(dur * SR), out = new Float32Array(n), P = [[1, 1, 3.2], [2.76, 0.45, 6], [5.40, 0.22, 9], [8.93, 0.1, 14]];
  for (let i = 0; i < n; i++) { const u = i / SR; let s = 0; for (const [m, a, d] of P) s += a * Math.sin(2 * Math.PI * f * m * u) * Math.exp(-u * d); out[i] = g * s * Math.min(1, u / 0.003); }
  return out;
}
function toque(f, dur, g) { // "tuc" grave e macio
  const n = Math.round(dur * SR), out = new Float32Array(n); let ph = 0;
  for (let i = 0; i < n; i++) { const u = i / SR, ff = f * (1 + 0.6 * Math.exp(-u * 40)); ph += 2 * Math.PI * ff / SR; out[i] = g * Math.sin(ph) * Math.exp(-u * 22) * Math.min(1, u / 0.002); }
  return out;
}
function gota(f0, f1, dur, g) { // bolha: sobe de tom com um balanço
  const n = Math.round(dur * SR), out = new Float32Array(n); let ph = 0;
  for (let i = 0; i < n; i++) {
    const u = i / SR, k = u / dur, ff = f0 + (f1 - f0) * (1 - Math.pow(1 - k, 3)) + 30 * Math.sin(2 * Math.PI * 22 * u) * Math.exp(-u * 10);
    ph += 2 * Math.PI * ff / SR; out[i] = g * Math.sin(ph) * Math.min(1, u / 0.006) * Math.exp(-u * 9);
  }
  return out;
}
function mistura(L, R, pedaco, t, pan = 0) {
  const i0 = Math.round(t * SR);
  for (let i = 0; i < pedaco.length && i0 + i < L.length; i++) { L[i0 + i] += pedaco[i] * (1 - pan); R[i0 + i] += pedaco[i] * (1 + pan); }
}

function efeitosVidro() {
  const n = Math.round(CFG.insere * SR), L = new Float32Array(n), R = new Float32Array(n);
  const sino = (u) => Math.sin(Math.PI * Math.min(1, u)) ** 2;
  // a aurora acende: um sopro que abre
  mistura(L, R, bandaRuido(0.7, 300, 1800, 0.9, u => 0.32 * sino(u) * (1 - u * 0.4)), 0);
  // cada palavra sobe: dois toques
  mistura(L, R, toque(170, 0.25, 0.15), 0.14, -0.15);
  mistura(L, R, toque(200, 0.25, 0.13), 0.26, 0.15);
  // a lente pousa: vidro
  mistura(L, R, vidroPing(1180, 1.2, 0.10), 0.62, -0.2);
  // a lente desliza por cima do título: um brilho de ar que anda da esquerda para a direita
  const desliza = bandaRuido(1.4, 2600, 5200, 2.2, u => 0.22 * sino(u));
  for (let i = 0; i < desliza.length; i++) { const p = -0.6 + 1.2 * i / desliza.length, i0 = Math.round(1.0 * SR) + i; L[i0] += desliza[i] * (1 - p); R[i0] += desliza[i] * (1 + p); }
  // as abas sobem
  mistura(L, R, bandaRuido(0.45, 500, 1400, 1.1, u => 0.22 * sino(u)), 1.72);
  // a gota estica até Criar e assenta
  mistura(L, R, gota(420, 780, 0.32, 0.20), 2.3, 0.1);
  mistura(L, R, vidroPing(1560, 0.7, 0.07), 2.54, 0.15);
  // sai
  mistura(L, R, bandaRuido(0.3, 1600, 500, 0.9, u => 0.18 * sino(u)), 3.1);
  // no nível dos efeitos antigos
  for (const C of [L, R]) for (let i = 0; i < n; i++) C[i] *= 2.4;
  return [L, R];
}

function lerWav(f) {
  const b = fs.readFileSync(f); let p = 12, fmt, dados;
  while (p < b.length) { const id = b.toString("ascii", p, p + 4), sz = b.readUInt32LE(p + 4); if (id === "fmt ") fmt = b.subarray(p + 8, p + 8 + sz); if (id === "data") dados = b.subarray(p + 8, p + 8 + sz); p += 8 + sz + (sz & 1); }
  if (fmt.readUInt16LE(2) !== 2 || fmt.readUInt32LE(4) !== SR || fmt.readUInt16LE(14) !== 16) throw new Error("esperava 48 kHz, 16 bits, estéreo");
  const n = dados.length / 4, L = new Float32Array(n), R = new Float32Array(n);
  for (let i = 0; i < n; i++) { L[i] = dados.readInt16LE(i * 4) / 32768; R[i] = dados.readInt16LE(i * 4 + 2) / 32768; }
  return [L, R];
}
function gravaWav(f, [L, R], alvoPico) {
  let pk = 0; for (let i = 0; i < L.length; i++) pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i]));
  const g = alvoPico ? alvoPico / pk : 1, n = L.length, b = Buffer.alloc(44 + n * 4);
  b.write("RIFF", 0); b.writeUInt32LE(36 + n * 4, 4); b.write("WAVE", 8); b.write("fmt ", 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(n * 4, 40);
  const cl = v => Math.max(-32768, Math.min(32767, Math.round(v * g * 32767)));
  for (let i = 0; i < n; i++) { b.writeInt16LE(cl(L[i]), 44 + i * 4); b.writeInt16LE(cl(R[i]), 46 + i * 4); }
  fs.writeFileSync(f, b);
  console.log(path.basename(f), (n / SR).toFixed(2) + " s", "pico", (20 * Math.log10(pk * g)).toFixed(1) + " dB");
}

// trilha nova, no mesmo pico da antiga (-1 dB)
gravaWav(path.join(saida, "trilha.wav"), trilha(), Math.pow(10, -1 / 20));

// efeitos: antigos até o corte, os do vidro, e o resto dos antigos 3,4 s depois (cruzando 10 ms nas emendas)
const [aL, aR] = lerWav(efeitosAntigo), [vL, vR] = efeitosVidro();
const n = Math.round(CFG.total * SR), L = new Float32Array(n), R = new Float32Array(n), c = Math.round(CFG.corte * SR), ins = Math.round(CFG.insere * SR), x = Math.round(0.01 * SR);
for (let i = 0; i < n; i++) {
  let l = 0, r = 0;
  if (i < c) { const g = i > c - x ? (c - i) / x : 1; l += aL[i] * g; r += aR[i] * g; }
  else if (i < c + ins) { l += vL[i - c]; r += vR[i - c]; }
  else { const j = i - ins; if (j < aL.length) { const g = Math.min(1, (j - c) / x); l += aL[j] * g; r += aR[j] * g; } }
  L[i] = l; R[i] = r;
}
gravaWav(path.join(saida, "efeitos.wav"), [L, R]);
