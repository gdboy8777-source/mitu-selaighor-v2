// ১০টি থাম্বনেইল — ভিডিওর ফ্রেম নয়; প্রতিটি আলাদা নতুন কম্পোজিশন (ইঞ্জিনের চরিত্র + হাতে-আঁকা SVG ব্যাকগ্রাউন্ড/প্রপ + বাংলা ক্যাপশন)
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import fs from "fs";
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import "../src/engine/motion";
import { compile } from "../src/engine/timeline";
import { frameOf } from "../src/engine/perform";
import { CharacterView } from "../src/engine/CharacterView";
import { LightProvider, DEFAULT_ENV } from "../src/engine/bd/light";
import { ActorFxCtx, ENGINE } from "../src/engine/fx";
import { STORY_BY_KEY } from "../src/engine/stories";
import { CHAR_LOOK } from "../src/engine/cast";
import { applyLooks } from "../src/film/build";
GlobalFonts.registerFromPath("scripts/fonts/HindSiliguri-Bold.ttf", "HS");
ENGINE.upgrade = true;
const W = 1280, H = 720;
const ARCH: Record<string, string> = { shiuli: "mother", mitu: "girlChild", mitu2: "teenGirl", jahanara: "grandma", kashem: "farmer", moyna: "youngWoman", rafi: "boyChild" };
let n = 0;
function actor(id: string, emo: string, late = false) {
  applyLooks(late ? 23 : 1);
  const rid = id === "mitu2" ? "mitu" : id;
  const key = `thumb-${n++}`;
  STORY_BY_KEY[key] = { key, title: key, en: key, scene: "courtyard", logline: "", roles: [{ id: rid, pool: [ARCH[id]], spot: "yard-center" }], beats: [{ t: "emote", who: rid, emo }, { t: "wait", frames: 90 }], fauna: "none" } as any;
  const tl = compile(key, 5);
  const f = 70; const fd: any = frameOf(tl, f);
  return { a: fd.actors[0], f };
}
const fx = { upgrade: true, dir: 1, len: 0.4, shadowA: 0.0, amb: 1, sun: 1, night: 0, interior: false, rain: false } as any;
/** চরিত্রের মাথার কেন্দ্র (cx,cy) এ বসাও, k = বড় করার মাপ */
function face(id: string, emo: string, cx: number, cy: number, k: number, o: { flip?: boolean; late?: boolean; rot?: number } = {}) {
  const { a, f } = actor(id, emo, o.late);
  const tor = a.d.torso, hd = a.d.head;
  const headY = -(a.P + 175 * tor + 40 * hd);
  const body = renderToStaticMarkup(<ActorFxCtx.Provider value={fx}><LightProvider env={DEFAULT_ENV} f={f} interior={false}><CharacterView a={{ ...a, x: 0, y: 0, s: a.s }} f={f} /></LightProvider></ActorFxCtx.Provider>);
  const sx = (o.flip ? -1 : 1) * k;
  return `<g transform="translate(${cx} ${cy}) rotate(${o.rot ?? 0}) scale(${sx} ${k}) translate(0 ${-headY * a.s})">${body}</g>`;
}
// ── আঁকা প্রপ ──
const glass = (x: number, y: number, s: number, milk = 0) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-60 -170 L60 -170 L44 0 L-44 0 Z" fill="#dff3ff" fill-opacity="0.55" stroke="#1b2a3a" stroke-width="9" stroke-linejoin="round"/>${milk ? `<path d="M${-60 + 14 * (1 - milk) * 0.0 - 60 * 0 + 0} ${-170 + 170 * (1 - milk)} L${60 - 16 * (milk < 1 ? 1 - milk : 0) * 0} ${-170 + 170 * (1 - milk)} L44 0 L-44 0 Z" fill="#fffdf4" stroke="#1b2a3a" stroke-width="5"/>` : ""}<path d="M-46 -150 L-38 -30" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="0.8"/></g>`;
const cow = (x: number, y: number, s: number, ribbon = false) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="#2a1f1a" stroke-width="6" stroke-linejoin="round"><rect x="-70" y="-30" width="14" height="58" rx="5" fill="#f4f1ea"/><rect x="-36" y="-30" width="14" height="60" rx="5" fill="#e6e1d6"/><rect x="34" y="-30" width="14" height="60" rx="5" fill="#e6e1d6"/><rect x="62" y="-30" width="14" height="58" rx="5" fill="#f4f1ea"/><ellipse cx="0" cy="-60" rx="92" ry="48" fill="#fbf9f4"/><ellipse cx="-30" cy="-72" rx="24" ry="16" fill="#8a5a3a" stroke="none"/><path d="M88 -78 Q140 -110 128 -60 L112 -34 Q92 -44 88 -40Z" fill="#fbf9f4"/><ellipse cx="124" cy="-56" rx="22" ry="17" fill="#f3d7d0"/><circle cx="114" cy="-84" r="4" fill="#2a1f1a" stroke="none"/><path d="M104 -98 L100 -116 M120 -100 L128 -118" stroke-width="7"/><path d="M-92 -70 Q-120 -40 -108 -6" fill="none" stroke-width="6"/><circle cx="102" cy="-50" r="7" fill="#e0b13a"/>${ribbon ? `<path d="M96 -62 l14 6 l-6 10z" fill="#d9503f" stroke="none"/>` : ""}</g>`;
const machine = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="#1d1b1a" stroke-width="7" stroke-linejoin="round"><rect x="-130" y="-60" width="260" height="30" rx="6" fill="#7a5632"/><path d="M-110 -60 L-110 -150 Q-110 -190 -60 -190 L70 -190 L70 -160 L-70 -160 L-70 -60Z" fill="#222"/><rect x="40" y="-160" width="14" height="60" fill="#bbb"/><circle cx="-135" cy="-50" r="52" fill="#3a3a3a"/><circle cx="-135" cy="-50" r="30" fill="#9a9a9a"/><path d="M-135 -50 L-135 -80 M-135 -50 L-105 -50 M-135 -50 L-135 -20 M-135 -50 L-165 -50" stroke="#222"/><rect x="-120" y="-30" width="240" height="190" fill="none"/><path d="M-100 -30 L-100 160 M100 -30 L100 160" stroke="#222"/><rect x="-80" y="130" width="160" height="22" fill="#222"/></g>`;
const tin = (x: number, y: number, s: number, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" stroke="#2a1608" stroke-width="7" stroke-linejoin="round"><rect x="-110" y="-70" width="220" height="140" rx="12" fill="#c9482f"/><rect x="-120" y="-96" width="240" height="40" rx="10" fill="#e8b02e"/><rect x="-80" y="-40" width="160" height="80" rx="6" fill="#f6e3b3"/></g>`;
const coins = (x: number, y: number, s: number) => [0, 1, 2, 3, 4].map((i) => `<g transform="translate(${x + i * 46 * s} ${y - (i % 2) * 14 * s}) scale(${s})"><ellipse rx="34" ry="12" fill="#f2c230" stroke="#6a4a08" stroke-width="6"/><ellipse rx="22" ry="6" fill="none" stroke="#b8860b" stroke-width="3"/></g>`).join("");
const pot = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="#2a1608" stroke-width="7" stroke-linejoin="round"><path d="M-90 -110 Q-110 40 -60 70 L60 70 Q110 40 90 -110Z" fill="#b6733b"/><ellipse cx="0" cy="-110" rx="90" ry="22" fill="#fffdf4"/><path d="M-40 -150 q-20 -30 0 -50 M10 -150 q-20 -30 0 -50 M50 -150 q-18 -26 0 -44" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity="0.8"/></g>`;
const sign = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="#2a1608" stroke-width="8" stroke-linejoin="round"><rect x="-300" y="-60" width="600" height="120" rx="12" fill="#2f6e5e"/><rect x="-286" y="-46" width="572" height="92" rx="8" fill="none" stroke="#fff3c4" stroke-width="5"/><path d="M-220 -60 L-220 -140 M220 -60 L220 -140" stroke-width="9"/></g>`;
const sun = (x: number, y: number, r: number, c = "#ffd54a") => `<g>${Array.from({ length: 16 }, (_, i) => `<path d="M${x} ${y} L${x + Math.cos(i * 0.3927 - 0.1) * 1600} ${y + Math.sin(i * 0.3927 - 0.1) * 1600} L${x + Math.cos(i * 0.3927 + 0.1) * 1600} ${y + Math.sin(i * 0.3927 + 0.1) * 1600}Z" fill="#fff" opacity="0.13"/>`).join("")}<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/></g>`;
const lin = (id: string, a: string, b: string, vert = true) => `<linearGradient id="${id}" x1="0" y1="0" x2="${vert ? 0 : 1}" y2="${vert ? 1 : 0}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const ground = (y: number, c: string) => `<rect x="0" y="${y}" width="${W}" height="${H - y}" fill="${c}"/>`;

type Cap = { lines: string[]; y: number; x?: number; size?: number; fills?: string[]; align?: "left" | "center" | "right"; rot?: number };
function caption(c: Cap): Buffer {
  const cv = createCanvas(W, H), g = cv.getContext("2d"); g.lineJoin = "round"; g.textBaseline = "alphabetic";
  const size = c.size ?? 120; g.font = `bold ${size}px HS`; const fills = c.fills ?? ["#ffe14a", "#ffffff", "#ff7a3d"];
  g.save(); g.translate(c.x ?? W / 2, c.y); g.rotate(((c.rot ?? 0) * Math.PI) / 180); g.textAlign = c.align ?? "center";
  c.lines.forEach((t, i) => { const y = i * size * 1.08; g.lineWidth = size * 0.19; g.strokeStyle = "#140a0a"; g.strokeText(t, 0, y); g.lineWidth = size * 0.19 - 5; g.strokeStyle = "#ffffff"; g.globalAlpha = 0.0; g.strokeText(t, 0, y); g.globalAlpha = 1; g.fillStyle = fills[i % fills.length]; g.fillText(t, 0, y); });
  g.restore(); return cv.toBuffer("image/png");
}
const svgDoc = (inner: string, defs = "") => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${defs}</defs>${inner}</svg>`;
const T: { name: string; svg: string; cap: Cap[] }[] = [];
// ১. দ্বিখণ্ড: ঠান্ডা/অভাব বনাম উষ্ণ/প্রাচুর্য
T.push({ name: "01_khali_glass_bonam_12_gavi", svg: svgDoc(`<rect width="640" height="720" fill="url(#c)"/><rect x="640" width="640" height="720" fill="url(#w)"/>${sun(1010, 150, 70)}${ground(560, "#cdb06a").replace(`x="0"`, `x="640"`).replace(`width="${W}"`, `width="640"`)}${[0, 1, 2, 3, 4, 5].map((i) => cow(700 + (i % 3) * 190, 560 + Math.floor(i / 3) * 80, 0.62 + Math.floor(i / 3) * 0.1, i === 0)).join("")}${[0, 1, 2, 3, 4, 5].map((i) => cow(760 + (i % 3) * 190, 650 + Math.floor(i / 3) * 40, 0.5)).join("")}${face("mitu", "sad", 330, 330, 2.6)}${glass(120, 640, 1.0)}<path d="M640 0 L640 720" stroke="#fff" stroke-width="10"/><circle cx="640" cy="360" r="42" fill="#d9503f" stroke="#fff" stroke-width="8"/>`, lin("c", "#58667a", "#2c3442") + lin("w", "#ffe9a6", "#ffb347")), cap: [{ lines: ["খালি গ্লাস,"], y: 105, x: 320, size: 90, fills: ["#bfe3ff"] }, { lines: ["১২টা গাভী"], y: 105, x: 960, size: 96, fills: ["#fff06a"] }, { lines: ["বনাম"], y: 388, x: 640, size: 44, fills: ["#ffffff"] }] });
// ২. বিশাল মুখ কেন্দ্রে
T.push({ name: "02_ek_glass_dudh", svg: svgDoc(`<rect width="${W}" height="${H}" fill="url(#b)"/>${face("mitu", "crying", 640, 390, 5.4)}${glass(1090, 690, 1.45, 0)}<circle cx="190" cy="150" r="70" fill="#fff" opacity="0.08"/>`, lin("b", "#3a4a6a", "#1d2338")), cap: [{ lines: ["এক গ্লাস দুধ?"], y: 140, size: 132, fills: ["#ffe14a"] }] });
// ৩. মেশিন + দৃঢ় শিউলি (ডান)
T.push({ name: "03_machine_theke_shuru", svg: svgDoc(`<rect width="${W}" height="${H}" fill="url(#b)"/>${sun(250, 620, 60, "#ffc46b")}${ground(600, "#4a3326")}${machine(330, 600, 1.7)}${face("shiuli", "determined", 960, 340, 3.6, { flip: true })}`, lin("b", "#1d2a4a", "#f09a4a")), cap: [{ lines: ["মেশিন থেকেই", "শুরু"], y: 120, x: 80, align: "left", size: 112, fills: ["#ffe14a", "#ffffff"] }] });
// ৪. দুধের হাঁড়ি — রাগী দাদি বনাম চিন্তিত শিউলি
T.push({ name: "04_dudher_hari", svg: svgDoc(`<rect width="${W}" height="${H}" fill="url(#b)"/>${ground(610, "#8c6a46")}${face("jahanara", "angry", 330, 340, 4.2)}${face("shiuli", "worried", 1010, 400, 3.0, { flip: true })}${pot(640, 640, 1.2)}`, lin("b", "#6b2d2d", "#2b1b1b")), cap: [{ lines: ["দুধ শুধু", "রাফির জন্য?"], y: 560, size: 100, fills: ["#ffffff", "#ffe14a"], rot: -3 }] });
// ৫. কর্ণ-বিভাজন অভাব/সাফল্য
T.push({ name: "05_abhab_bonam_safollo", svg: svgDoc(`<polygon points="0,0 1280,0 0,720" fill="url(#c)"/><polygon points="1280,0 1280,720 0,720" fill="url(#w)"/>${sun(1060, 560, 90)}${face("shiuli", "worried", 300, 230, 2.5)}${face("shiuli", "proud", 960, 470, 2.7, { late: true })}${cow(1130, 700, 0.6, true)}<path d="M1280 0 L0 720" stroke="#fff" stroke-width="12"/>`, lin("c", "#4c5568", "#252b38") + lin("w", "#ffe08a", "#ff9f43")), cap: [{ lines: ["অভাব"], y: 130, x: 60, align: "left", size: 120, fills: ["#bfe3ff"] }, { lines: ["বনাম সাফল্য"], y: 640, x: 1230, align: "right", size: 120, fills: ["#fff06a"] }] });
// ৬. কৌটা — উঁকি দেওয়া শিউলি
T.push({ name: "06_koutar_175_taka", svg: svgDoc(`<rect width="${W}" height="${H}" fill="url(#b)"/>${ground(560, "#6b4a30")}${tin(420, 470, 2.0, -5)}${coins(120, 600, 1.4)}${face("shiuli", "surprised", 1000, 400, 3.6, { flip: true, rot: 6 })}`, lin("b", "#243049", "#101522")), cap: [{ lines: ["বিস্কুট"], y: 500, x: 420, size: 52, fills: ["#f6e3b3"], rot: -5 }, { lines: ["১৭৫ টাকার", "কৌটা"], y: 110, x: 60, align: "left", size: 128, fills: ["#ffe14a", "#9dffb0"] }] });
// ৭. কাশেম বিষম খেয়েছে
T.push({ name: "07_gavi_kinte_chai", svg: svgDoc(`<rect width="${W}" height="${H}" fill="url(#b)"/>${sun(1040, 190, 80, "#fff2b0")}${ground(620, "#6e8b3d")}${cow(1020, 640, 1.4, true)}${face("kashem", "surprised", 330, 360, 4.6)}<g transform="translate(700 150)"><circle r="70" fill="#fff" stroke="#140a0a" stroke-width="8"/><text y="30" font-size="96" font-weight="700" text-anchor="middle" font-family="Hind Siliguri" fill="#d9503f">?!</text></g>`, lin("b", "#7fc4ee", "#e8f6ff")), cap: [{ lines: ["গাভী কিনতে", "চাই!"], y: 130, x: 1230, align: "right", size: 112, fills: ["#ff4d4d", "#1b1b6b"] }] });
// ৮. সাইনবোর্ড
T.push({ name: "08_mitu_selaighor_dokan", svg: svgDoc(`<rect width="${W}" height="${H}" fill="url(#b)"/>${ground(560, "#a98a5e")}<rect x="240" y="260" width="800" height="300" fill="#8e9aa3" stroke="#2a1608" stroke-width="8"/><path d="M200 270 L640 170 L1080 270Z" fill="#6a757d" stroke="#2a1608" stroke-width="8"/>${sign(640, 330, 1.2)}<rect x="560" y="420" width="160" height="140" fill="#3a2a1f"/>${face("shiuli", "joy", 250, 520, 1.5)}${face("mitu2", "happy", 1030, 520, 1.5, { flip: true, late: true })}${face("kashem", "proud", 640, 560, 1.2, { late: true })}`, lin("b", "#ffd27a", "#ffb061")), cap: [{ lines: ["মিতু সেলাইঘর"], y: 110, size: 120, fills: ["#fff06a"] }, { lines: ["মিতু সেলাইঘর"], y: 360, x: 640, size: 84, fills: ["#fff3c4"] }] });
// ৯. ত্রিপ্তিক
T.push({ name: "09_meyer_jonno_ek_glass", svg: svgDoc(`<rect x="0" width="430" height="720" fill="#44506a"/><rect x="430" width="420" height="720" fill="#c99a52"/><rect x="850" width="430" height="720" fill="#ffd978"/>${face("mitu", "sad", 215, 330, 3.2)}${face("mitu", "happy", 640, 330, 3.2)}${face("mitu2", "proud", 1065, 330, 3.0, { late: true })}${glass(215, 690, 0.9, 0)}${glass(640, 690, 0.9, 1)}${glass(1065, 690, 0.9, 1)}<path d="M430 0V720M850 0V720" stroke="#fff" stroke-width="10"/>`), cap: [{ lines: ["মেয়ের জন্য", "এক গ্লাস"], y: 125, size: 118, fills: ["#ffffff", "#ffe14a"] }] });
// ১০. সোনালি সমাপ্তি
T.push({ name: "10_aj_barota_gavi", svg: svgDoc(`<rect width="${W}" height="${H}" fill="url(#b)"/>${sun(640, 330, 120, "#fff2b0")}${ground(520, "#8fb24a")}${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => cow(110 + (i % 6) * 210 + (i > 5 ? 100 : 0), 560 + Math.floor(i / 6) * 100, 0.55 + Math.floor(i / 6) * 0.12, i === 3)).join("")}${face("shiuli", "relieved", 330, 360, 2.4, { late: true })}${face("mitu2", "joy", 960, 400, 2.2, { flip: true, late: true })}`, lin("b", "#ffb361", "#ffe9a8")), cap: [{ lines: ["আজ বারোটা গাভী"], y: 96, size: 110, fills: ["#ffffff"] }] });
for (const t of T) {
  const base = await sharp(Buffer.from(t.svg)).png().toBuffer();
  const caps = await Promise.all(t.cap.map(async (c) => ({ input: caption(c) })));
  await sharp(base).composite(caps).jpeg({ quality: 88 }).toFile(`thumbnails/${t.name}.jpg`);
  console.log("ok", t.name, (fs.statSync(`thumbnails/${t.name}.jpg`).size / 1024).toFixed(0) + "KB");
}
