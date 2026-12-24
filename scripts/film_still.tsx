// usage: npx tsx scripts/film_still.tsx <out.jpg> <cols> <absFrame...>   (W=640 env)
import sharp from "sharp";
import "../src/engine/motion";
import { buildSegments, applyLooks } from "../src/film/build";
import { compile } from "../src/engine/timeline";
import { frame } from "./frame8";
const [out, cols0, ...fr] = process.argv.slice(2);
const segs = buildSegments(); const W = +(process.env.W || 640), H = Math.round((W * 9) / 16); const cells: Buffer[] = []; const cache: any = {};
for (const a of fr) {
  const f = +a; const s = segs.find((x) => f >= x.start && f < x.start + x.dur)!;
  applyLooks(s.code);
  const tl = (cache[s.key] ??= compile(s.key, 5, { audio: s.audio }));
  const b = await frame(s.key, 5, f - s.start, { v8: true, w: W, sub: false, view: "cam", env: s.env, tl } as any);
  const lab = Buffer.from(`<svg width="${W}" height="22"><rect width="${W}" height="22" fill="#000" opacity="0.65"/><text x="6" y="16" font-size="14" font-family="sans-serif" fill="#fff">${s.key} abs${f} (${(f / 30).toFixed(1)}s)</text></svg>`);
  cells.push(await sharp(b).composite([{ input: lab, left: 0, top: 0 }]).png().toBuffer());
}
const cols = Math.min(+cols0, cells.length), rows = Math.ceil(cells.length / cols);
await sharp({ create: { width: W * cols, height: H * rows, channels: 3, background: "#fff" } }).composite(cells.map((b, i) => ({ input: b, left: (i % cols) * W, top: Math.floor(i / cols) * H }))).jpeg({ quality: 80 }).toFile(out);
console.log("ok", out);
