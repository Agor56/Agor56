// Writes five small sound effects to public/sfx, made from maths, so there is no licence to check.
import fs from 'node:fs';
const R = 48000, noise = () => Math.random() * 2 - 1, sin = Math.sin, T = 2 * Math.PI;
const save = (name, sec, fn) => { const n = Math.round(R * sec), b = Buffer.alloc(44 + n * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(R, 24); b.writeUInt32LE(R * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40); for (let i = 0; i < n; i++) b.writeInt16LE(Math.max(-1, Math.min(1, fn(i / R) * Math.min(1, (n - i) / 400))) * 32000, 44 + i * 2); fs.writeFileSync(`public/sfx/${name}.wav`, b); };
let lp = 0, l2 = 0;
save('whoosh', .45, t => { const e = sin(Math.PI * t / .45) ** 2, c = .02 + .22 * e; lp += c * (noise() - lp); l2 += .01 * (lp - l2); return (lp - l2) * e * 1.6; });
save('pop', .16, t => sin(T * (420 * t + 900 * t * t)) * Math.exp(-t * 32) * .8);
save('tick', .05, t => (sin(T * 2100 * t) * .4 + noise() * .3) * Math.exp(-t * 130));
save('hit', .7, t => sin(T * (48 * t + 5 * (1 - Math.exp(-t * 26)))) * Math.exp(-t * 6) * .95 + noise() * .2 * Math.exp(-t * 60));
save('boing', .6, t => sin(T * (190 * t + 2.2 * sin(T * 7 * t))) * Math.exp(-t * 6) * .6);
