/* Krillion: Deep Lore: "suggest an answer / suggest a category" dialog.
 * Where suggestions go is set in config.js (suggestEmail, formEndpoint, githubRepo). */
const Suggest = (() => {
  const cfg = () => window.KRILLION_CONFIG || {};
  const enabled = () => { const c = cfg(); return !!(c.formEndpoint || c.suggestEmail || c.githubRepo); };
  let sent = 0;

  function compose(p) {
    const subject = "[Krillion] " + (p.kind === "category" ? "Category idea: " + (p.title || "") : p.kind === "prompt" ? "Prompt idea: " + (p.title || "") : p.kind === "dispute" ? "Answer dispute: " + (p.items && p.items[0] ? p.items[0].answer : "see note") : "Answer suggestion: " + (p.answer || ""));
    const lines = ["Game: " + (p.page || "menu")];
    if (p.kind === "dispute") { lines.push("These answers should have counted:"); (p.items || []).forEach(i => lines.push("- " + i.prompt + " | “" + i.answer + "”")); lines.push("", "Note: " + (p.note || "(none)")); }
    else if (p.kind === "answer") lines.push("Prompt: " + p.prompt, "Suggested answer: " + p.answer, "Why it's right / link: " + (p.note || "(none)"));
    else if (p.kind === "prompt") lines.push("Prompt idea: " + p.title, "Example answers / notes:", p.note || "(none)");
    else lines.push("Category idea: " + p.title, "Example prompts and answers / notes:", p.note || "(none)");
    if (p.email) lines.push("", "Reply to: " + p.email);
    return { subject, text: lines.join("\n") };
  }
  const mailto = (to, m) => "mailto:" + to + "?subject=" + encodeURIComponent(m.subject) + "&body=" + encodeURIComponent(m.text).slice(0, 1800);
  const issueUrl = (repo, m) => "https://github.com/" + repo + "/issues/new?title=" + encodeURIComponent(m.subject) + "&body=" + encodeURIComponent(m.text).slice(0, 4000);

  async function deliver(p) {
    const c = cfg(), m = compose(p);
    if (c.formEndpoint) {
      try {
        const body = Object.assign({}, c.formFields || {}, { _subject: m.subject, subject: m.subject, message: m.text, from_name: "Krillion players" });
        if (p.email) { body.email = p.email; body._replyto = p.email; }
        const r = await fetch(c.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(body) });
        let ok = r.ok;
        try { const j = await r.clone().json(); if (j && j.success === false) ok = false; } catch (e) {}   // some services reply 200 with success:false
        if (ok) return "sent";
        throw new Error("form");
      } catch (e) {
        if (!c.suggestEmail && !c.githubRepo) throw e;           // nothing else to fall back to
        console.warn("Krillion: form service failed, falling back", e);
      }
    }
    if (c.suggestEmail) {
      const a = document.createElement("a"); a.href = mailto(c.suggestEmail, m); document.body.appendChild(a); a.click(); a.remove();
      return "mailto";
    }
    if (c.githubRepo) { window.open(issueUrl(c.githubRepo, m), "_blank", "noopener"); return "github"; }
    throw new Error("none");
  }

  function el(tag, props, kids) {
    const e = document.createElement(tag);
    Object.entries(props || {}).forEach(([k, v]) => { if (k === "text") e.textContent = v; else e.setAttribute(k, v); });
    (kids || []).forEach(k => e.appendChild(k));
    return e;
  }

  // p: { kind: "answer"|"category", page, prompt?, answer? }   onClose: called when the dialog closes
  function open(p, onClose) {
    const isCat = p.kind === "category" || p.kind === "prompt", isPrompt = p.kind === "prompt", isDispute = p.kind === "dispute";
    const ov = el("div", { class: "ov dlg", role: "dialog", "aria-modal": "true" });
    const box = el("div", { class: "px box" });
    box.appendChild(el("label", { text: isDispute ? "My answer should have counted" : isPrompt ? "Recommend a prompt" : isCat ? "Suggest a category" : "Suggest an answer" }));
    box.appendChild(el("h1", { text: isDispute ? "Which answers were right?" : isPrompt ? "What should we ask next?" : isCat ? "What should we dive into next?" : "“" + p.answer + "”", style: "font-size:24px" }));
    const intro = isDispute ? "Tick the answers you think should have counted. They’re the ones the game rejected this round. I’ll check them and add the good ones." : isPrompt ? "Write a prompt in the form “Name a …” for this game, ideally with a few correct answers (rare ones are the best part)." : isCat ? "Tell me a topic you’d love a rare-answer game about, ideally with a few example prompts and answers."
      : "Prompt: " + p.prompt + ". Tell me why it’s correct (a link helps) and I’ll consider adding it.";
    box.appendChild(el("p", { text: intro }));
    const boxes = [];
    if (isDispute) {
      const list = el("div", { class: "disp" });
      (p.items || []).forEach((it, i) => {
        const cb = el("input", { type: "checkbox", id: "dx" + i }); cb.checked = true;
        list.appendChild(el("div", { class: "dispRow" }, [cb, el("label", { for: "dx" + i, text: it.prompt + ": “" + it.answer + "”" })]));
        boxes.push({ cb, it });
      });
      if (!boxes.length) list.appendChild(el("p", { class: "fine", text: "No rejected answers were recorded this round. Tell me which prompt and answer you meant below." }));
      box.appendChild(list);
    }
    let title = null;
    if (isCat) { title = el("input", { type: "text", maxlength: "80", placeholder: isPrompt ? "Prompt, e.g. Name a ship of Middle-earth" : "Category name, e.g. Obscure Zelda lore", "aria-label": isPrompt ? "Prompt" : "Category name" }); box.appendChild(title); }
    const note = el("textarea", { rows: "4", maxlength: "1500", placeholder: isDispute ? "Why should they count? You can also add an answer that isn’t listed above (optional)" : isPrompt ? "Correct answers, one per line (optional)" : isCat ? "Example prompts and answers (optional)" : "Why is it correct? A link helps (optional)", "aria-label": "Details" });
    const email = el("input", { type: "email", maxlength: "120", placeholder: "Your email, only if you want a reply (optional)", "aria-label": "Your email" });
    const trap = el("input", { type: "text", tabindex: "-1", autocomplete: "off", "aria-hidden": "true", style: "position:absolute;left:-9999px" });
    box.appendChild(note); box.appendChild(email); box.appendChild(trap);
    const status = el("p", { class: "fine", "aria-live": "polite" });
    const send = el("button", { class: "pb", text: "Send" });
    const cancel = el("button", { class: "pb g2", text: "Close" });
    box.appendChild(el("div", { class: "btns" }, [send, cancel]));
    box.appendChild(status);
    ov.appendChild(box); document.body.appendChild(ov);
    (title || note).focus();

    function close() { document.removeEventListener("keydown", onKey); ov.remove(); if (onClose) onClose(); }
    function onKey(e) { if (e.key === "Escape") close(); }
    document.addEventListener("keydown", onKey);
    cancel.onclick = close;

    send.onclick = async () => {
      if (trap.value) return close();                       // bots fill the hidden field
      if (isCat && !title.value.trim()) { status.textContent = isPrompt ? "Please write the prompt." : "Please give the category a name."; title.focus(); return; }
      const picked = boxes.filter(b => b.cb.checked).map(b => b.it);
      if (isDispute && !picked.length && !note.value.trim()) { status.textContent = "Tick an answer, or tell me which one you meant."; return; }
      if (sent >= 6) { status.textContent = "That’s plenty for now. Thank you!"; return; }
      send.disabled = true; status.textContent = "Sending…";
      try {
        const how = await deliver(Object.assign({}, p, { title: title ? title.value.trim() : "", note: note.value.trim(), email: email.value.trim(), items: picked }));
        sent++;
        status.textContent = how === "sent" ? "Thank you, sent!" : how === "mailto" ? "Your email app should open: press send there. Thank you!" : "A GitHub page opened: press “Submit new issue”. Thank you!";
        setTimeout(close, how === "sent" ? 1200 : 2600);
      } catch (e) { send.disabled = false; status.textContent = "Couldn’t send that. Please try again later."; }
    };
  }
  return { enabled, open, compose, mailto, issueUrl };
})();
