import "../src/engine/motion";
import { buildSegments, applyLooks } from "../src/film/build";
import { compile } from "../src/engine/timeline";
const segs = buildSegments();
for (const i of [0, 7, 19, 22, 24]) { const s = segs[i]; applyLooks(s.code); const tl = compile(s.key, 5, { audio: s.audio });
  console.log(s.key, JSON.stringify(tl.sync.filter((x) => x.drift > 20)));
  console.log(JSON.stringify(s.story.beats.slice(0, 4)).slice(0, 700)); }
