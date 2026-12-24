// ═══ "মিতু সেলাইঘর" — স্টোরিবোর্ড + আসল অডিওর টাইমস্ট্যাম্প (cues.json) → প্রতিটি সিনের Story ═══
// অডিওই মূল টাইমলাইন: প্রতিটি say/narrate-এর জন্য ঠিক একটি cue (অডিওর ক্রমে)।
import type { Action, Story, RoleSlot, Emotion } from "../engine/types";
import { STORY_BY_KEY } from "../engine/stories";
import { CHAR_LOOK } from "../engine/cast";
import { clipDur, isClip } from "../engine/motion/kit";
import type { AudioCues } from "../engine/timeline";
import type { Env } from "../engine/bd/light";
import cueData from "./cues.json";
import blocksJson from "./blocks.json";

export const FPS = 30;
export const TOTAL = 29925;
interface Block { f0: number; f1: number; who: string; audio: string; rows: string[][] }
const BLOCKS = blocksJson as Block[];
const CUES = (cueData as { blocks: { text: string; s: number; e: number }[][] }).blocks;

const NAMES: [RegExp, string][] = [[/শিউলি/, "shiuli"], [/মিতু/, "mitu"], [/জাহানারা|দাদি|শাশুড়ি/, "jahanara"], [/কাশেম/, "kashem"], [/ময়না/, "moyna"], [/রাফি/, "rafi"], [/সালাম/, "salam"], [/রহিমা/, "rahima"], [/করিম/, "karim"], [/নুরু/, "nuru"], [/ক্রেতা/, "buyer"]];
const POOL: Record<string, string> = { shiuli: "mother", mitu: "girlChild", jahanara: "grandma", kashem: "farmer", moyna: "youngWoman", rafi: "boyChild", salam: "uncle", rahima: "vegsellerwoman", karim: "fatUncle", nuru: "grandpa", buyer: "uncle" };
const LOOK = (late: boolean): Record<string, any> => ({
  shiuli: { name: "শিউলি", top: late ? "#6fae83" : "#a9cfa6", topLight: late ? "#93c9a3" : "#c6e2c2", outfit: "saree", hair: "bun", wrinkles: false },
  mitu: { name: "মিতু", ribbon: "#d9503f", hair: "twin", hairColor: "#1f1722", top: "#f2c94c", bottom: "#d9708a", accent: "#fff3df" },
  jahanara: { name: "জাহানারা", top: "#e8e6e1", topLight: "#f4f2ee", wrinkles: true, outfit: "saree" },
  kashem: { name: "কাশেম", top: late ? "#e9e4d2" : "#8a8f98", topLight: late ? "#f6f1e2" : "#aab0b8", gamchha: false },
  moyna: { name: "ময়না", top: late ? "#c9c2b0" : "#e0457b", topLight: late ? "#ddd6c4" : "#f06a9a", outfit: "saree" },
  rafi: { name: "রাফি", top: "#8d8aa0", topLight: "#aaa8bd" },
  salam: { name: "সালাম" }, rahima: { name: "রহিমা", top: "#7a5a3a", topLight: "#9a7852", outfit: "saree" },
  karim: { name: "করিম" }, nuru: { name: "নুরু মিয়া" }, buyer: { name: "ক্রেতা" },
});
const teen = (code: number) => code >= 23;

interface Sc { scene: string; env: Partial<Env>; spots?: Record<string, string> }
const SC: Record<number, Sc> = {
  1: { scene: "courtyard", env: { tod: "morning" }, spots: { jahanara: "kitchen", shiuli: "door-step", mitu: "yard-center" } },
  2: { scene: "courtyard", env: { tod: "morning" }, spots: { jahanara: "kitchen", shiuli: "door-step", mitu: "yard-center", rafi: "yard-right", moyna: "far-right" } },
  3: { scene: "courtyard", env: { tod: "noon" }, spots: { shiuli: "door-step", mitu: "yard-center" } },
  4: { scene: "rainy-home", env: { tod: "dusk" }, spots: { kashem: "by-door", shiuli: "cot-edge" } },
  5: { scene: "rainy-home", env: { tod: "night" }, spots: { shiuli: "mid", kashem: "cot-edge", mitu: "by-door" } },
  6: { scene: "courtyard", env: { tod: "morning" } }, 7: { scene: "courtyard", env: { tod: "noon" }, spots: { jahanara: "pidi", shiuli: "yard-center", mitu: "door-step", kashem: "yard-right" } },
  8: { scene: "courtyard", env: { tod: "noon" }, spots: { rahima: "pidi", shiuli: "door-step", mitu: "yard-center" } },
  9: { scene: "courtyard", env: { tod: "dusk" }, spots: { shiuli: "door-step", mitu: "yard-center" } },
  10: { scene: "bazaar", env: { tod: "morning" }, spots: { rahima: "fish-stall", shiuli: "cust-A", buyer: "cust-B" } },
  11: { scene: "bazaar", env: { tod: "morning" }, spots: { rahima: "fish-stall", shiuli: "cust-A", karim: "veg-stall" } },
  12: { scene: "rainy-home", env: { tod: "night" }, spots: { kashem: "cot-edge", shiuli: "mid" } },
  13: { scene: "bazaar", env: { tod: "noon" }, spots: { shiuli: "fish-stall", rahima: "cust-A" } },
  14: { scene: "bazaar", env: { tod: "afternoon" }, spots: { nuru: "veg-stall", shiuli: "cust-A", kashem: "cust-B", mitu: "cust-C" } },
  15: { scene: "bazaar", env: { tod: "afternoon" }, spots: { shiuli: "veg-stall", karim: "cust-B" } },
  16: { scene: "rainy-home", env: { tod: "night" }, spots: { shiuli: "cot-edge", mitu: "mid" } },
  17: { scene: "rainy-home", env: { tod: "night" }, spots: { shiuli: "cot-edge", kashem: "mid" } },
  18: { scene: "bazaar", env: { tod: "morning" }, spots: { kashem: "cust-A", shiuli: "cust-B", karim: "fish-stall" } },
  19: { scene: "courtyard", env: { tod: "morning" }, spots: { shiuli: "yard-center", kashem: "yard-right", mitu: "door-step" } },
  20: { scene: "courtyard", env: { tod: "afternoon", weather: "cloudy" } }, 21: { scene: "rainy-home", env: { tod: "night" }, spots: { kashem: "cot-edge", shiuli: "mid" } },
  22: { scene: "courtyard", env: { tod: "morning" } }, 23: { scene: "courtyard", env: { tod: "noon" } }, 24: { scene: "courtyard", env: { tod: "afternoon" } },
  25: { scene: "bazaar", env: { tod: "noon" } }, 26: { scene: "courtyard", env: { tod: "afternoon" } }, 27: { scene: "courtyard", env: { tod: "morning" } },
};
const ROT: Record<string, string[]> = {
  courtyard: ["yard-center", "door-step", "yard-right", "pidi", "far-right", "far-left", "kitchen"],
  bazaar: ["cust-A", "cust-B", "cust-C", "fish-stall", "veg-stall", "far-left", "far-right"],
  "rainy-home": ["mid", "cot-edge", "by-door"],
};

const CLIPMAP: [RegExp, string][] = [
  [/stir_pot|হাঁড়ি নাড়ে|চামচ থেমে/, "stir_pot"], [/wipe_sweat|ঘাম মোছে/, "wipe_sweat"], [/drink_glass|চুমুক|দুই হাতে খায়/, "drink_glass"],
  [/pat_head_child|মাথায় হাত বুল|মাথায় হাত দেন/, "pat_head_child"], [/pat_shoulder|কাঁধে চাপড়/, "pat_shoulder"], [/count_cash|গুনে|গোনে|গোনা/, "count_cash"],
  [/sew_machine|সেলাই করে|সেলাই করতে|মেশিনে কাপড়|কাপড় সেলাই/, "sew_machine"], [/fold_clothes|ভাঁজ করে/, "fold_clothes"], [/hammer_nail|পেরেক/, "hammer_nail"],
  [/write_note|লেখে|খাতা খোলে|হিসাব লিখ/, "write_note"], [/weigh_scale|পাল্লা/, "weigh_scale_dari"], [/carry_basket_head|মাথায় ডালা|ডালা তুল/, "carry_basket_head"],
  [/হাত মুছে|আঁচলে হাত|কাপড় ফেলা|ভেজা কাপড়/, "wipe_sweat"], [/কাপড় মেলে|দড়িতে কাপড়|কাপড় শুকা/, "hang_laundry"], [/ঝাড়ু/, "sweep_floor"], [/কাপড় কাচা/, "wash_clothes"],
  [/ধান কাটে|ধান কাট/, "harvest_sickle"], [/লাঙল/, "plough_field"], [/কাঁথা টানে|গায়ে কাঁথা/, "tuck_in_blanket"], [/দুধ দোয়|দোহন|দোয়ান/, "cow_milk_squat"],
  [/থামায়|হাত তুলে থামা/, "stop_hand"], [/আঙুল তোলে|আঙুল তুলে|ধমক/, "scold_finger_wag"], [/কোমরে হাত/, "hands_on_hips"], [/হাই তুলে/, "yawn"], [/চোখ কচলায়/, "rub_eyes"],
  [/চোখের কোণ মোছে|কান্না|চোখ ছলছল|অশ্রু/, "wipe_tears"], [/কপাল টেপে/, "nervous_neck_rub"], [/ঘাড় চুলকায়|গলা চুলকায়/, "scratch_head"], [/কেঁপে|ভয়ে/, "fear_cower"],
  [/সুপারি|কাটে/, "chop_veg"], [/মাপ|ফিতা হাতে/, "tailor_measure_tape"], [/খাতা|পড়ে|বই/, "read_book"], [/দৌড়/, "joy_jump_cheer"], [/হাসে|হাসি/, "giggle_cover_mouth"],
  [/ঘুমে পাশ|ঘুমন্ত|ঘুমের ভান/, "sleep_stand"], [/হাত নাড়ে|হাত বাড়ায়|অনুনয়/, "beg_please"], [/কাঁধ নেমে|চোখ নামায়|মুখ নিচু/, "deflate_sad"],
  [/ডালা|মাছ সাজা|মাছ বাছ/, "fish_seller_show_ilish"], [/সাহস|সোজা/, "pride_stand_tall"], [/ভাত মাখা/, "eat_rice"], [/পানি ঢেলে/, "pour_tea"], [/তেল/, "apply_oil"],
];
const EMO: [RegExp, Emotion][] = [[/ঝট করে|ধপ করে|চিৎকার|আঙুল তোলে|হাত ছুড়ে|কড়া/, "angry"], [/কেঁপে|ভয়/, "fear"], [/অনুনয়|নরম|চিন্তিত/, "worried"], [/ছলছল|ভেঙে|কান্না|শুকনো/, "sad"], [/অবাক|বিষম|চোখ বড়/, "surprised"], [/হাসে|হাসি|খুশি/, "happy"], [/ক্লান্ত|হাই/, "tired"], [/ইতস্তত|কাঁপে/, "nervous"]];

const IDLE = ["tuck_hair", "shy_foot_twist", "sigh_deep", "look_away", "fidget_hands", "listen_sway", "arms_fold_wait", "nod_agree", "hands_behind", "chin_stroke"].filter((c) => isClip(c));
const SITE = /^(stir_pot|hang_laundry|cow_milk_squat|chop_veg|wash_clothes|cook_roti|sew_machine|water_plant|sweep_floor|hammer_nail|weigh_scale_dari)$/;
const who0 = (b: Block) => { for (const [re, id] of NAMES) if (re.test(b.who.replace(/\(.*\)/, "")) && id !== "buyer") return id; return null; };
const isNarr = (b: Block) => /ন্যারেশন/.test(b.who);
const norm = (s: string) => s.replace(/[“”"….,।?!\s]/g, "");
function sim(a: string, b: string) { a = norm(a); b = norm(b); const n = Math.min(a.length, b.length, 14); if (!n) return 0; let m = 0; for (let i = 0; i < n; i++) if (a[i] === b[i]) m++; return m / n; }
const fr = (s: number) => Math.round(s * FPS);
const code = (r: string[]) => { const m = /^S(\d+)/.exec(r[0] ?? ""); return m ? +m[1] : 0; };

export interface Seg { key: string; story: Story; env: Partial<Env>; start: number; dur: number; audio: AudioCues; code: number; blocks: [number, number]; ids: string[] }

export function buildSegments(): Seg[] {
  const groups: { code: number; b: number[] }[] = [];
  BLOCKS.forEach((b, i) => {
    let c = code(b.rows[0] ?? []);
    if (!c) c = groups.length ? groups[groups.length - 1].code : 1;
    const g = groups[groups.length - 1];
    if (g && g.code === c) g.b.push(i); else groups.push({ code: c, b: [i] });
  });
  const firstCue = (g: { b: number[] }) => { for (const i of g.b) if (CUES[i]?.length) return fr(CUES[i][0].s); return fr(BLOCKS[g.b[0]].f0 / FPS); };
  const lastCue = (g: { b: number[] }) => { for (const i of [...g.b].reverse()) if (CUES[i]?.length) return fr(CUES[i][CUES[i].length - 1].e); return fr(BLOCKS[g.b[g.b.length - 1]].f1 / FPS); };
  const starts = groups.map((g, k) => (k === 0 ? 0 : Math.round((lastCue(groups[k - 1]) + firstCue(g)) / 2)));
  return groups.map((g, k) => {
    const start = starts[k], end = k === groups.length - 1 ? TOTAL : starts[k + 1];
    return makeSeg(g, k, start, end - start);
  });
}

function makeSeg(g: { code: number; b: number[] }, k: number, start: number, dur: number): Seg {
  const cfg = SC[g.code] ?? SC[1];
  const blocks = g.b.map((i) => BLOCKS[i]);
  const present: string[] = ["shiuli"];
  const add = (id: string | null) => { if (id && !present.includes(id)) present.push(id); };
  blocks.forEach((b) => { add(who0(b)); b.rows.forEach((r) => NAMES.forEach(([re, id]) => { if (re.test((r[1] ?? "") + " " + (r[2] ?? ""))) add(id); })); });
  const pref = cfg.spots ?? {};
  const rot = [...ROT[cfg.scene]];
  const maxN = cfg.scene === "rainy-home" ? 3 : 6;
  const ids = present.slice(0, maxN);
  const used = new Set<string>(ids.map((id) => pref[id]).filter(Boolean));
  const roles: RoleSlot[] = ids.map((id) => {
    let arch = POOL[id];
    if (id === "mitu" && teen(g.code)) arch = "teenGirl";
    let spot = pref[id];
    if (!spot) { spot = rot.find((s) => !used.has(s)) ?? rot[0]; used.add(spot); }
    return { id, pool: [arch], spot };
  });
  const key = `mitu-s${String(g.code).padStart(2, "0")}-${k}`;
  const cues: { start: number; end: number }[] = [];
  const beats: Action[] = [];
  let T = 0;
  const wait = (frames: number): Action => ({ t: "wait", frames });
  let lastSpeaker: string | null = null;
  let idleN = k * 3;
  g.b.forEach((bi, ix) => {
    const b = BLOCKS[bi]; const cs = CUES[bi] ?? [];
    const spk = who0(b); const narr = isNarr(b);
    type A = { who: string; clip: string; sIdx: number };
    const acts: A[] = [];
    const rows = b.rows;
    let lastS = 0;
    rows.forEach((r, ri) => {
      let s = Math.max(0, Math.min(cs.length - 1, Math.floor((ri / Math.max(1, rows.length)) * cs.length)));
      if (cs.length > 1) { let best = -1, bs = 0.45; cs.forEach((c, ci) => { const v = sim(r[1] ?? "", c.text); if (v > bs && ci >= lastS) { bs = v; best = ci; } }); if (best >= 0) s = best; }
      s = Math.max(s, lastS); lastS = s;
      const clauses = (r[2] ?? "").split(/[;→]|,\s|।/).map((c) => c.trim()).filter(Boolean);
      for (const cl of clauses) {
        let subj = narr || !spk ? "shiuli" : spk; let pos = 1e9;
        for (const [re, id] of NAMES) { const m = re.exec(cl); if (m && m.index < pos && ids.includes(id)) { pos = m.index; subj = id; } }
        const explicit = /\b([a-z]+_[a-z_]+)\b/.exec(cl)?.[1];
        let clip = explicit && isClip(explicit) ? explicit : undefined;
        if (!clip) for (const [re, c] of CLIPMAP) if (re.test(cl)) { clip = c; break; }
        if (clip && isClip(clip) && ids.includes(subj)) acts.push({ who: subj, clip, sIdx: s });
      }
    });
    const emo: Emotion | undefined = (() => { const t = rows.map((r) => r[2] ?? "").join(" "); for (const [re, e] of EMO) if (re.test(t)) return e; return undefined; })();
    if (!cs.length) {
      const nextStart = (() => { for (let j = ix + 1; j < g.b.length; j++) if (CUES[g.b[j]]?.length) return fr(CUES[g.b[j]][0].s) - start; return dur; })();
      const room = Math.max(0, nextStart - 12 - T);
      const pa = acts.filter((a) => !SITE.test(a.clip)).slice(0, 3).map((a) => ({ t: "act", who: a.who, kind: a.clip as never, dur: Math.max(24, Math.min(clipDur(a.clip), room)) }) as Action);
      if (pa.length && room > 30) { beats.push({ t: "par", actions: pa }); T += Math.max(...pa.map((p: any) => p.dur)); }
      return;
    }
    cs.forEach((c, si) => {
      const s = fr(c.s) - start, e = Math.max(s + 8, fr(c.e) - start);
      cues.push({ start: s, end: e });
      const par: Action[] = [];
      if (narr || !spk) par.push({ t: "narrate", text: c.text }); else {
        const to = lastSpeaker && lastSpeaker !== spk && ids.includes(lastSpeaker) ? lastSpeaker : ids.find((x) => x !== spk && x !== "buyer") ?? ids[0];
        par.push({ t: "say", who: spk, to, text: c.text, ...(si === 0 && emo ? { emo } : {}) });
      }
      const busy = new Set<string>();
      for (const a of acts.filter((x) => x.sIdx === si)) {
        if (busy.has(a.who) || (a.who === spk && !narr)) continue; busy.add(a.who);
        const room = Math.max(24, e - Math.max(T, s - 20) - 6);
        const site = SITE.test(a.clip);
        const d = Math.min(clipDur(a.clip), site ? room - 100 : room);
        if (d < (site ? 30 : 12)) continue;
        const startAt = Math.max(0, s - 20 - T);
        const act: Action = { t: "act", who: a.who, kind: a.clip as never, dur: d };
        par.push(startAt > 0 ? { t: "seq", actions: [wait(startAt), act] } : act);
      }
      if (par.length === 1 && e - s > 75) { // L2/L3: কোনো অ্যাকশন-সারি না থাকলে নীরব অভিনয় (একই ভঙ্গি পরপর নয়)
        const who = narr || !spk ? "shiuli" : ids.find((x) => x !== spk && x !== "buyer") ?? ids[0];
        const kind = IDLE[idleN++ % IDLE.length];
        if (who && who !== spk) par.push({ t: "act", who, kind: kind as never, dur: Math.min(clipDur(kind), e - s - 8) });
      }
      beats.push(par.length > 1 ? { t: "par", actions: par } : par[0]);
      if (!narr && spk) lastSpeaker = spk;
      T = e;
    });
  });
  beats.push(wait(20));
  const story = { key, title: `S${g.code}`, en: `scene ${g.code}`, scene: cfg.scene, logline: blocks.map((b) => b.audio).join(" ").slice(0, 80), roles, beats, fauna: g.code >= 24 && cfg.scene === "courtyard" ? "rich" : "none" } as unknown as Story;
  STORY_BY_KEY[key] = story;
  return { key, story, env: cfg.env, start, dur, audio: { cues, durationFrames: dur }, code: g.code, blocks: [g.b[0], g.b[g.b.length - 1]], ids };
}

export function applyLooks(code: number) {
  const L = LOOK(code >= 22);
  for (const k of Object.keys(L)) CHAR_LOOK[k] = { ...L[k] };
  if (code >= 23) CHAR_LOOK.mitu = { ...CHAR_LOOK.mitu, hair: "braid", top: "#cfe0f2", bottom: "#2b5ea8", outfit: "uniform-girl" as never, ribbon: "#d9503f" };
}
