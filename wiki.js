/* Krillion: Deep Lore: answer checking against MediaWiki sites (free, no API key).
 * Needs common.js first (uses norm()). Wikis must allow anonymous cross-site reads (origin=*), which MediaWiki does by default. */
const Wiki = {
  // One API call. Throws { code, detail } so the game (and wiki-debug.html) can say what went wrong.
  async api(base, params, signal) {
    const q = new URLSearchParams(Object.assign({ format: "json", origin: "*" }, params));
    let r;
    try { r = await fetch(base + "?" + q.toString(), { signal }); }
    catch (e) {
      if (e && e.name === "AbortError") throw { code: "cancelled" };
      throw { code: "upstream_error", detail: "network or CORS blocked" };
    }
    if (!r.ok) throw { code: r.status === 429 ? "rate_limited" : "upstream_error", detail: "HTTP " + r.status };
    try { return await r.json(); } catch (e) { throw { code: "upstream_error", detail: "reply was not JSON" }; }
  },
  // Find the page the typed answer names on ONE wiki (case-insensitive, follows redirects).
  async find(base, answer, signal) {
    const x = norm(answer);
    if (x.length < 2) return null;
    const os = await this.api(base, { action: "opensearch", search: answer.trim(), limit: "8", namespace: "0" }, signal);
    const titles = (os && os[1]) || [];
    let t = titles.find(t => norm(t) === x);
    if (!t && x.length >= 4) t = titles.find(t => norm(t).indexOf(x + " ") === 0 && norm(t).split(" ").length <= 4);
    if (!t) return null;
    const d = await this.api(base, { action: "query", titles: t, redirects: "1", prop: "categories|info", cllimit: "max", clshow: "!hidden" }, signal);
    const pages = d && d.query && d.query.pages;
    const pg = pages && Object.values(pages)[0];
    if (!pg || pg.missing !== undefined) return null;
    return { title: pg.title, typed: t, cats: (pg.categories || []).map(c => c.title.replace(/^[^:]*:/, "")), length: pg.length || 0 };
  },
  // Does this page satisfy the prompt's rule?
  judge(rule, page) {
    if (!rule) return false;
    if (rule.page) return rule.page.some(t => norm(t) === norm(page.title)) && norm(page.typed) !== norm(page.title);   // must be a different name for the same thing
    const cats = page.cats.map(norm);
    const has = list => list.some(k => { const n = norm(k); return cats.some(c => c.indexOf(n) >= 0); });
    const groups = Array.isArray(rule.cats[0]) ? rule.cats : [rule.cats];
    if (!groups.every(has)) return false;
    if (rule.no && has(rule.no)) return false;
    return true;
  },
  // Ask each wiki in turn. Returns { ok, page } (page = the match, or the first page found that failed the rule).
  // Throws only if NO wiki could be reached at all.
  async check(sources, rule, answer, signal) {
    let reached = false, lastErr = null, firstPage = null;
    for (const s of sources) {
      try {
        const pg = await this.find(s.api, answer, signal);
        reached = true;
        if (!pg) continue;
        pg.source = s;
        if (this.judge(rule, pg)) return { ok: true, page: pg };
        if (!firstPage) firstPage = pg;
      } catch (e) {
        if (e && e.code === "cancelled") throw e;
        lastErr = e; console.warn("Krillion: wiki lookup failed for", s.api, e);
      }
    }
    if (!reached) throw lastErr || { code: "upstream_error", detail: "no wiki configured" };
    return { ok: false, page: firstPage };
  },
  // Bigger wiki pages are better-known subjects, so they get an easier rarity tier.
  tier(length) { return length > 25000 ? 3 : length > 8000 ? 4 : length > 2500 ? 5 : 6; }   // small page = few people know it
};
