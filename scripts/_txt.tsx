import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import fs from "fs";
GlobalFonts.registerFromPath("scripts/fonts/HindSiliguri-Bold.ttf", "HS");
const c = createCanvas(900, 300), g = c.getContext("2d");
g.fillStyle = "#222"; g.fillRect(0, 0, 900, 300);
g.font = "bold 110px HS"; g.lineJoin = "round"; g.lineWidth = 16; g.strokeStyle = "#000"; g.fillStyle = "#ffd23f";
for (const [t, y] of [["এক গ্লাস দুধ", 120], ["বঞ্চনা থেকে সাফল্য", 250]] as const) { g.strokeText(t, 30, y); g.fillText(t, 30, y); }
fs.writeFileSync("/home/user/sandbox/stills/txt.png", c.toBuffer("image/png"));
