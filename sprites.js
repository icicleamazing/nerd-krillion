/* Krillion: Deep Lore: creature sprites for the between-prompt result screen. Needs scene.js (drawShrimp). */
const SPRITES = {
  // 0 = no catch: an empty hook
  0: { pal: { l: "#7d8791", h: "#aab3bc", b: "#9aa4ae", x: "#56606a" }, rows: [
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
  1: { pal: { o: "#8c9bff", d: "#5560c8", s: "#d6dcff" }, rows: [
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
  2: { pal: { y: "#8fdcff", w: "#e6f8ff", g: "#8a97a8", G: "#5c6879", a: "#4fa8d0" }, rows: [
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
  3: { pal: { c: "#3bd16f", b: "#9af0b4", d: "#228f4b", w: "#ffffff", k: "#06200f" }, rows: [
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
  4: { pal: { r: "#ff8a2a", d: "#c25a10", f: "#ffb066", W: "#ffffff", k: "#2a1204" }, rows: [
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
  5: { pal: { p: "#7a2fd0", d: "#4c1a96", l: "#8ff7ff", W: "#ffffff", k: "#10062a", t: "#e0d0ff" }, rows: [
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
    drawShrimp(ctx, 15, 12, 0, false, { body: "#ffe03a", body2: "#f0c420", hi: "#fff39a", shade: "#b8940f", legs: "#fff0a0", t1: "#ffd84a", t2: "#ffc21f", ant1: "#fff0a0", ant2: "#ffd84a" });   // yellow
    return;
  }
  const s = SPRITES[tier] || SPRITES[0], w = s.rows[0].length, h = s.rows.length;
  cv.width = w; cv.height = h; ctx.clearRect(0, 0, w, h);
  s.rows.forEach((row, y) => { for (let x = 0; x < w; x++) { const c = row[x]; if (s.pal[c]) { ctx.fillStyle = s.pal[c]; ctx.fillRect(x, y, 1, 1); } } });
}
