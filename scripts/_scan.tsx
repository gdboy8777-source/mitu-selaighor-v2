import "../src/engine/motion";
import { buildSegments, applyLooks } from "../src/film/build";
import { compile } from "../src/engine/timeline";
import { frameOf } from "../src/engine/perform";
import { cameraAt } from "../src/engine/camera";
const segs = buildSegments(); const errs = new Map<string, number[]>();
for (const s of segs) { applyLooks(s.code); const tl = compile(s.key, 5, { audio: s.audio });
  for (let f = 0; f < s.dur; f += 2) { try { frameOf(tl, f); cameraAt(tl, f); } catch (e: any) { const k = s.key + " | " + String(e.stack).split("\n").slice(0, 4).map((x) => x.trim().replace(/\(.*src\//, "(")).join(" ← "); (errs.get(k) ?? errs.set(k, []).get(k)!).push(f); } } }
for (const [k, v] of errs) console.log(v.length, v.slice(0, 5).join(","), k.slice(0, 420));
console.log("done");
