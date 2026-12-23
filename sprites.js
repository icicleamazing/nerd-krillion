/* Krillion: Deep Lore: creature sprites for the between-prompt result screen. Needs scene.js (drawShrimp). */
const SPRITES = {
  // 0 = no catch: an empty hook
  0: { pal: { l: "#6b7f95", h: "#a9bccd", b: "#9fd8ee", x: "#4a6a86" }, rows: [
    ".......l........",
    ".......l........",
    ".......l........",
    ".......l........",
    ".......l........",
    ".......l........",
    ".......l........",
    ".......l........",
    "......hhh.......",
    ".....h...h......",
    ".....h...h......",
    "......hhh.......",
    "................",
    "...b.......b....",
    "..b.b.....b.b...",
    "...b.......b....",
    "xxxxxxxxxxxxxxxx",
    "..xxxxxxxxxxxx.."
  ] },
  // 1 = plankton: drifting bubbles and specks
  1: { pal: { o: "#9fd8ee", d: "#4a8fb0", s: "#d7f3ff" }, rows: [
    "................",
    "....o...........",
    "...o.o......o...",
    "....o......o.o..",
    "...........o.o..",
    ".....oo.....o...",
    "....o..o........",
    "....o.so...d....",
    ".....oo...o.o...",
    "..d.......o.o...",
    "...o.......o....",
    "..o.o.......d...",
    "...o.....oo.....",
    "........o..o....",
    "........o.so....",
    ".........oo.....",
    "................",
    "................"
  ] },
  // 2 = too clever: a light bulb
  2: { pal: { y: "#ffd54a", w: "#fff6c2", g: "#8a97a8", G: "#5c6879", a: "#c79a1a" }, rows: [
    "................",
    ".....yyyyyy.....",
    "....yyyyyyyy....",
    "...yyyyyyyyyy...",
    "...yyywwyyyyy...",
    "...yywwyyyyyy...",
    "...yyyyyyyyya...",
    "...yyyyyyyyya...",
    "....yyyyyyya....",
    "....yyyyyyya....",
    ".....yyyyya.....",
    ".....gggggg.....",
    ".....GgGgGg.....",
    ".....gggggg.....",
    "......GGGG......",
    ".......GG.......",
    "................",
    "................"
  ] },
  // 3 = schooler: a school of fish
  3: { pal: { c: "#2ad4ef", b: "#8ff0ff", d: "#1796ad", w: "#ffffff", k: "#06202a" }, rows: [
    "................",
    "..........c.....",
    ".........ccc.cc.",
    "........ccccccc.",
    "...c...cdccwkc..",
    "...cc.cccccccc..",
    "...ccccbbbbbb...",
    "...cc..cccc.....",
    "...c............",
    "...........c....",
    "....c.....ccc.c.",
    "....cc...ccccccc",
    "....cccc.ccdckc.",
    "....cccc.cbbbc..",
    "....cc....cc....",
    "................",
    "................",
    "................"
  ] },
  // 4 = rare: a red squid
  4: { pal: { r: "#ff3b4a", d: "#b81d32", f: "#ff7a86", W: "#ffffff", k: "#2a0710" }, rows: [
    "..r..r..r..r....",
    "..r..r..r..r....",
    "...r.r..r.r.....",
    "...r..r.r.r.....",
    "....r.r.rr......",
    ".....rrrrr......",
    ".....rrrrrr.....",
    "....ffrrrrff....",
    "...fffrrrrfff...",
    "...ffrrrrrrff...",
    "....rrWkrWkrr...",
    "....rrrrrrrrd...",
    ".....rrrrrrd....",
    ".....drrrrd.....",
    "......rrrr......",
    ".......dd.......",
    "................",
    "................"
  ] },
  // 5 = deep cut: an anglerfish
  5: { pal: { p: "#8f6bff", d: "#5b3fc0", l: "#8ff7ff", W: "#ffffff", k: "#10062a", t: "#d9ccff" }, rows: [
    "...........ll.......",
    "..........l..l......",
    ".........l..........",
    "........l...........",
    ".....ppppppppp......",
    "...ppppppppppppp....",
    "..ppppppppppppppp...",
    "..pppWkpppppppppppp.",
    "..ppppppppppppppppp.",
    "..ptptptptpppppppdp.",
    "..ppppppppppppppppp.",
    "...ppppppppppppp.pp.",
    "....pppppppppppp...p",
    ".....dpppppppp......",
    ".......dppppp.......",
    "....................",
    "....................",
    "...................."
  ] }
};
function drawSprite(cv, tier) {
  const ctx = cv.getContext("2d");
  if (tier === 6) {                       // one in a krillion: the shrimp itself
    cv.width = 34; cv.height = 26; ctx.clearRect(0, 0, 34, 26);
    drawShrimp(ctx, 15, 12, 0, false);
    return;
  }
  const s = SPRITES[tier] || SPRITES[0], w = s.rows[0].length, h = s.rows.length;
  cv.width = w; cv.height = h; ctx.clearRect(0, 0, w, h);
  s.rows.forEach((row, y) => { for (let x = 0; x < w; x++) { const c = row[x]; if (s.pal[c]) { ctx.fillStyle = s.pal[c]; ctx.fillRect(x, y, 1, 1); } } });
}
