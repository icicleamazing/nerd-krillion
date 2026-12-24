/* Krillion: Deep Lore: game logic, shared by the game pages.
 * Needs: config.js, common.js, data/<page>.js (window.CATEGORY) and scene.js to be loaded first. */
const C = window.CATEGORY, CFG = window.KRILLION_CONFIG || {};
let round = [], idx = 0, score = 0, results = [], timer = null, left = SECS, tEnd = 0;
let locked = true, verifying = false, run = 0, checks = 0, ctl = null, checkingOn = false;
const WIKIS = C.wikis || [];
const hasRule = p => !!(CFG.verifyUrl || (WIKIS.length && C.wikiRules && C.wikiRules[p.t]));
let resultAt = 0;
const MAXCHECKS = 4, vcache = new Map();
const HINT = "▼ rarer answers sink deeper ▼";
const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function mode(m) { document.body.dataset.mode = m; }
function squares() {
  $("sqs").innerHTML = round.map((_, i) => '<i class="' + (i < results.length ? (results[i].tier ? "d t" + results[i].tier : "x") : i === idx ? "c" : "") + '"></i>').join("");
}
function setScore(n) { score = n; $("sc").textContent = n.toLocaleString("en-US"); }

// ---------- answers learned from earlier visits (this browser only) ----------
const LS = "krillion.learned.v1";
function lsRead() { try { return JSON.parse(localStorage.getItem(LS) || "[]"); } catch (e) { return []; } }
function lsAdd(rec) {
  try { const o = lsRead(); o.push(rec); localStorage.setItem(LS, JSON.stringify(o.slice(-400))); } catch (e) {}
}
function applyLearned() {
  for (const r of lsRead()) {
    if (r.k !== C.key) continue;
    const p = C.prompts.find(x => x.t === r.t);
    if (p && !find(p, r.alias)) p.a.push([r.name + "|" + r.alias, r.tier, 1]);
  }
}

// ---------- flow ----------
function intro() {
  checkingOn = !!(C.verify && (CFG.verifyUrl || WIKIS.length));
  $("ititle").textContent = C.name;
  $("iblurb").textContent = C.blurb + " Seven prompts, 25 seconds each, one scoring answer per prompt. Answers that aren’t recognized don’t count, so keep trying until time runs out.";
  $("inote").textContent = checkingOn ? "Answer checking is on: if you type something that isn’t on my list, I’ll look it up on " + (CFG.verifyUrl ? "the web" : WIKIS.map(w => w.name).join(" or ")) + ". Real answers still score, and obscure ones score big. The timer pauses while I check." : "";
  $("sugcat").hidden = !Suggest.enabled(); $("sugprompt").hidden = !Suggest.enabled(); $("sugfix").hidden = !Suggest.enabled();
  mode("intro");
}
function start() {
  run++; round = shuffle(C.prompts).slice(0, 7); idx = 0; results = []; disputes.length = 0;
  depth = 0; sd = 0; cam = 0; bub = []; setScore(0); mode("game"); next();
}
function next() {
  if (idx >= round.length) return finish();
  locked = false; verifying = false; checks = 0; squares();
  const lab = "Prompt " + (idx + 1) + " of " + round.length;
  $("plab").textContent = lab; $("clab").textContent = lab.toUpperCase();
  $("q").textContent = round[idx].t; $("hint").textContent = HINT;
  const i = $("inp"); i.value = ""; i.disabled = false; $("go").disabled = false; $("skip").disabled = false; i.focus();
  tEnd = Date.now() + SECS * 1000; tick(); clearInterval(timer); timer = setInterval(tick, 100);
}
function tick() {
  left = Math.max(0, (tEnd - Date.now()) / 1000);
  $("fill").style.width = (left / SECS * 100) + "%";
  $("ring").style.setProperty("--p", left / SECS * 100); $("ring").classList.toggle("low", left < 6);
  $("tnum").textContent = Math.ceil(left);
  if (left <= 0 && !locked && !verifying) miss("Time’s up!");
}
function lock() { locked = true; clearInterval(timer); $("inp").disabled = true; $("go").disabled = true; $("skip").disabled = true; }
function reveal() {
  const p = round[idx], top = p.a.slice().sort((x, y) => y[1] - x[1])[0][0].split("|")[0];
  return " There were " + p.a.length + " answers on the list. Deepest: <b>" + esc(top) + "</b>.";
}
const disputes = [];
function logDispute(a) {
  const p = round[idx]; if (!p || !a) return;
  if (!disputes.some(d => d.prompt === p.t && norm(d.answer) === norm(a)) && disputes.length < 30) disputes.push({ prompt: p.t, answer: a });
}
function reject(v, html) {
  logDispute(v && v.trim());
  $("hint").innerHTML = '<span class="r">' + (html || "“" + esc(v.trim()) + "” isn’t on the list. Try another!") + "</span>" +
    (Suggest.enabled() ? ' <button class="sug" data-suggest="' + esc(v.trim()) + '">Suggest it</button>' : "");
  beep(120, .15, "sawtooth"); const i = $("inp"); i.classList.remove("shake"); void i.offsetWidth; i.classList.add("shake"); i.select();
}
const LINES = ["No answer counted for this prompt.", "Everyone said it. You drift.", "The clever pick. The school thought of it too.", "Known, but not the first thing said.", "Few would reach for that.", "True obscurity. Few go this deep.", "No one else is down here."];
function showResult(tier, name, m, pts, extraHtml) {
  const last = idx >= round.length;
  $("result").dataset.tier = tier;
  drawSprite($("rsprite"), tier);
  const label = tier ? TIERS[tier - 1] : "No catch";
  $("rtier").textContent = label; $("rtier").classList.toggle("long", label.length > 12);
  $("rans").textContent = name ? "“" + name + "”" : "—";
  $("rpts").innerHTML = '<span class="pt">+' + pts + " PTS</span> · sink " + m + "m";
  $("rline").textContent = LINES[tier];
  $("rextra").innerHTML = extraHtml || "";
  $("rbl").textContent = last ? "Surface" : "Descend"; $("rbtn").classList.toggle("up", last);
  mode("result"); resultAt = Date.now(); setTimeout(() => $("rbtn").focus(), 60);
}
function descend() { if (idx >= round.length) return finish(); mode("game"); next(); }
function accept(hit, web, extra) {
  lock();
  const tier = hit[1], name = hit[0].split("|")[0], m = METERS[tier - 1], pts = PTS[tier - 1];
  depth += m; setScore(score + pts); results.push({ q: round[idx].t, name, tier, m, web: !!web });
  idx++; squares();
  showResult(tier, name, m, pts, web ? "Verified on the wiki. New to the list!" + (extra || "") : round[idx - 1].a.length + " answers were on the list");
  chime(tier);
}
function submit() {
  if (locked || verifying) return;
  const v = $("inp").value; if (!norm(v)) return;
  const hit = find(round[idx], v);
  if (hit) return accept(hit, false);
  if (checkingOn && hasRule(round[idx]) && checks < MAXCHECKS) return checkOnline(v);
  reject(v, checkingOn && hasRule(round[idx]) && checks >= MAXCHECKS ? "No more answer checks on this prompt. Try something else!" : null);
}

// ---------- automatic answer detection (calls your proxy, see worker/verify-worker.js) ----------
async function verifyWiki(p, v, signal) {
  const r = await Wiki.check(WIKIS, C.wikiRules[p.t], v, signal);
  if (!r.page) return { valid: false, note: "No wiki page by that name." };
  if (!r.ok) return { valid: false, note: "Found “" + r.page.title + "”, but it doesn’t fit this prompt." };
  const pg = r.page; let same = null; const nt = norm(pg.title);
  for (const a of p.a) { if (a[0].split("|").some(k => norm(k) === nt)) { same = a[0].split("|")[0]; break; } }
  return { valid: true, same, name: pg.title, tier: Wiki.tier(pg.length), urls: [pg.source.page + encodeURIComponent(pg.title.replace(/ /g, "_"))], note: "" };
}
async function verify(p, v, signal) {
  if (!CFG.verifyUrl) return verifyWiki(p, v, signal);
  const res = await fetch(CFG.verifyUrl, {
    method: "POST", headers: { "Content-Type": "application/json" }, signal,
    body: JSON.stringify({ question: p.t, answer: v.trim(), names: p.a.map(a => a[0].split("|")[0]) })
  });
  if (!res.ok) throw { code: res.status === 429 ? "rate_limited" : "upstream_error" };
  const r = await res.json();
  if (!r || typeof r !== "object" || r.error) throw { code: "upstream_error" };
  const urls = (Array.isArray(r.urls) ? r.urls : []).filter(u => typeof u === "string" && u.indexOf("https://") === 0 && u.length < 300).slice(0, 2);
  let tier = Math.round(Number(r.tier)); if (!(tier >= 3)) tier = 4; if (tier > 6) tier = 6;
  return {
    valid: r.valid === true, same: (typeof r.same_as === "string" && r.same_as) ? r.same_as : null,
    name: (typeof r.name === "string" && r.name.trim()) ? r.name.trim().slice(0, 60) : v.trim(), tier, urls,
    note: typeof r.note === "string" ? r.note.slice(0, 90) : ""
  };
}
async function checkOnline(v) {
  const p = round[idx], key = C.key + "|" + p.t + "|" + norm(v), my = run;
  verifying = true; checks++; clearInterval(timer);
  $("inp").disabled = true; $("go").disabled = true; $("skip").disabled = true;
  $("hint").innerHTML = '<span class="chk">Checking “' + esc(v.trim()) + "” against the records</span>";
  const t0 = Date.now(); let res;
  if (vcache.has(key)) res = vcache.get(key);
  else {
    ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 35000);
    try { res = await verify(p, v, ctl.signal); vcache.set(key, res); } catch (e) { console.warn("Krillion lookup failed:", e); res = { err: (e && e.code) || (e && e.name === "AbortError" ? "cancelled" : "upstream_error"), detail: e && (e.detail || e.message) }; }
    clearTimeout(to);
  }
  if (my !== run) return;
  verifying = false; tEnd += Date.now() - t0;
  $("inp").disabled = false; $("go").disabled = false; $("skip").disabled = false;
  timer = setInterval(tick, 100); tick(); $("inp").focus();
  if (locked) return;
  if (res.err) return reject(v, res.err === "rate_limited" ? "Answer checking is busy right now. Try another!" : res.err === "cancelled" ? "Couldn’t check that in time. Try another!" : "Couldn’t reach the wiki" + (res.detail ? " (" + esc(res.detail) + ")" : "") + ". Try another!");
  if (!res.valid) return reject(v, "“" + esc(v.trim()) + "” doesn’t check out" + (res.note ? ": " + esc(res.note.replace(/\.$/, "")) : "") + ". Try another!");
  if (res.same) {
    const hit = p.a.find(a => norm(a[0].split("|")[0]) === norm(res.same));
    if (hit) { hit[0] += "|" + v.trim(); return accept(hit, false); }
  }
  const hit = [res.name + "|" + v.trim(), res.tier, 1]; p.a.push(hit);
  lsAdd({ k: C.key, t: p.t, name: res.name, alias: v.trim(), tier: res.tier });
  accept(hit, true, res.urls.length ? " " + res.urls.map((u, i) => '<a href="' + esc(u) + '" target="_blank" rel="noopener">source ' + (i + 1) + "</a>").join(" ") : "");
}

function miss(why) {
  lock(); results.push({ q: round[idx].t, name: null, tier: 0, m: 0 });
  const rv = reveal(); beep(110, .25, "sawtooth");
  idx++; squares();
  showResult(0, null, 0, 0, esc(why) + rv);
}
function finish() {
  mode("end");
  $("tot").textContent = depth.toLocaleString("en-US"); $("fsc").textContent = score.toLocaleString("en-US"); $("zone").textContent = "You reached the " + zoneOf(depth) + ".";
  $("list").innerHTML = results.map(r => '<div class="res"><span><small>' + esc(r.q) + "</small>" + (r.name ? esc(r.name) : "<i>no answer</i>") + (r.web ? '<span class="web">verified online</span>' : "") + '</span><span style="text-align:right">' + (r.tier ? '<span class="chip t' + r.tier + '">' + TIERS[r.tier - 1] + "</span><br>" + r.m + "m" : "0m") + "</span></div>").join("");
}
function shareText() {
  const sq = results.map(r => r.tier ? "▁▂▃▅▆█"[r.tier - 1] : "·").join(" ");
  return "Krillion: Deep Lore · " + C.name + "\n" + depth.toLocaleString("en-US") + "m · " + score.toLocaleString("en-US") + " pts · " + zoneOf(depth) + "\n" + sq;
}

function suggestAnswer(a) {
  if (locked || verifying) return;
  verifying = true; clearInterval(timer); const t0 = Date.now(), my = run;
  Suggest.open({ kind: "answer", page: C.name, prompt: round[idx].t, answer: a }, () => {
    if (my !== run) return;
    verifying = false; tEnd += Date.now() - t0; timer = setInterval(tick, 100); tick(); $("inp").focus();
  });
}
$("hint").addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-suggest]"); if (b) suggestAnswer(b.getAttribute("data-suggest")); });
$("sugcat").onclick = () => Suggest.open({ kind: "category", page: C.name });
$("sugprompt").onclick = () => Suggest.open({ kind: "prompt", page: C.name });
$("sugfix").onclick = () => Suggest.open({ kind: "dispute", page: C.name, items: disputes.slice() });
$("rbtn").onclick = descend;
document.addEventListener("keydown", e => {
  if (document.body.dataset.mode === "result" && Date.now() - resultAt > 500 && !e.repeat && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); descend(); }
});
$("go").onclick = submit;
$("inp").addEventListener("keydown", e => { if (e.key === "Enter") submit(); });
$("skip").onclick = () => { if (!locked && !verifying) miss("Skipped."); };
$("begin").onclick = start;
$("again").onclick = start;
$("menu").onclick = () => { location.href = "index.html"; };
$("snd").onclick = () => { muted = !muted; $("snd").classList.toggle("off", muted); if (!muted) beep(440, .08); };
$("copy").onclick = async () => { try { await navigator.clipboard.writeText(shareText()); $("copy").textContent = "Copied!"; } catch (e) { $("copy").textContent = "Copy failed"; } setTimeout(() => $("copy").textContent = "Copy result", 1500); };
document.title = C.name + " | Krillion: Deep Lore";
applyLearned();
intro();
