import "../src/engine/motion";
import { buildSegments, applyLooks } from "../src/film/build";
import { compile } from "../src/engine/timeline";
const segs = buildSegments();
console.log("segments", segs.length, "sum", segs.reduce((n, s) => n + s.dur, 0));
let t0 = Date.now();
for (const s of segs) {
  applyLooks(s.code);
  try {
    const tl = compile(s.key, 5, { audio: s.audio });
    const errs = tl.issues.filter((i) => i.level === "error").map((i) => i.msg.slice(0, 90));
    console.log(s.key, "start", s.start, "dur", s.dur, "cues", s.audio.cues.length, "lines+narr", tl.lines.length + tl.narr.length, "tl", tl.duration, "sync", tl.sync.length, "maxdrift", Math.max(0, ...tl.sync.map((x) => x.drift)), "err", errs.length, errs.slice(0, 2).join(" | "));
  } catch (e: any) { console.log(s.key, "FAIL", String(e.stack || e).slice(0, 300)); }
}
console.log("ms", Date.now() - t0);
