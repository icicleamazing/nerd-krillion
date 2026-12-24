# Krillion: Deep Lore

A pixel-ocean, rare-answer trivia game. Unofficial fan project. No build step: plain HTML, CSS and JavaScript.

```
index.html          menu: pick a game
middle-earth.html   Obscure Middle-earth
phighting.html      Obscure PHIGHTING!
config.js           YOUR SETTINGS: put your email here
data/               one file per game: prompts, answer lists, wiki-checking rules
wiki.js             free answer checking against a wiki
suggest.js          "suggest an answer / suggest a category" dialog
wiki-debug.html     test page for tuning the wiki rules
style.css  common.js  scene.js  game.js     shared code
worker/             OPTIONAL paid Claude-based checker (not needed)
```

## 1. Put it on GitHub Pages

1. Create a GitHub repository and upload the contents of this folder to the repository root (`index.html` at the top level).
2. **Settings > Pages**, Source: *Deploy from a branch*, your main branch, `/ (root)`. Save.
3. After a minute it is live at `https://YOUR-NAME.github.io/REPO-NAME/`.

To test locally: run `python3 -m http.server` in this folder and open http://localhost:8000.

## 2. Where suggestions go (your email)

Open **`config.js`**. There are three places suggestions can go; fill in at least one, otherwise the suggest buttons stay hidden:

| Setting | What happens | Notes |
|---|---|---|
| `suggestEmail: "you@example.com"` | The player's email app opens with the message filled in; they press send. | Easiest. Needs an email app on the player's device, and your address is visible in the page source. |
| `formEndpoint` + `formFields` | The site sends the message and the service emails it to you. The player needs no email app. | **Recommended.** Web3Forms: enter your email at web3forms.com, they email you an access key, then set `formEndpoint: "https://api.web3forms.com/submit"` and `formFields: { access_key: "YOUR-KEY" }` (free plan: 250 messages a month at the time of writing). Formspree also works (`formEndpoint: "https://formspree.io/f/..."`). The access key is public by design, so anyone could send you junk up to your monthly cap. |
| `githubRepo: "you/repo"` | Opens a pre-filled GitHub issue. | GitHub emails you when one is created. Issues are public. |

If several are set, the order is formEndpoint, then suggestEmail, then githubRepo. If the form service fails, the game falls back to the next one that is filled in.

Players see:
- **Suggest it**: shown next to a rejected answer. Sends the prompt, the answer and their note. The timer pauses while the dialog is open.
- **My answer should have counted**: on the results screen. Lists every answer the game rejected that round (ticked by default), lets the player add a note, and sends them to you.
- **Suggest a category** and **Recommend a prompt**: on the results screen (the category button is also on the menu). The prompt button sends a "Name a …" prompt plus example answers.

## 3. Automatic answer detection (free)

If a player types something that isn't on a list, the game looks it up on a wiki through the public MediaWiki API (no key, no server, no cost):

1. It searches the wiki for a page with that name (case-insensitive, follows redirects, so "Pippin" resolves to "Peregrin Took").
2. It reads the page's categories and checks them against the prompt's rule (for example, "Name a river" needs a category containing "river").
3. If it fits, the answer scores. Rarity comes from the wiki page's size (bigger page = better known = easier tier). Source link shown, remembered in that browser for next time.
4. If the page is just another name for a listed answer, it scores as that answer.
5. Otherwise it's rejected and the player can use **Suggest it**.

The timer pauses during a lookup, and a prompt allows 4 lookups.

- **Middle-earth** asks Tolkien Gateway first, then The One Wiki to Rule Them All (lotr.fandom.com), and takes the first page that fits the prompt.
- **PHIGHTING!** uses phighting.wiki. This one is **experimental**: I couldn't confirm its API address or category names, so test it.

If a lookup fails, the game now says why in brackets, for example "(network or CORS blocked)" or "(HTTP 403)". Open **`wiki-debug.html`** and press **Test connection** to see which wikis your browser can actually reach. The list of wikis for each game is `window.CATEGORY.wikis` at the bottom of its data file.

### Tuning the rules

Rules live at the bottom of each data file (`wikiRules`). They are keyword guesses about category names, so some correct answers may be rejected and a few wrong ones accepted until they're tuned.

Open **`wiki-debug.html`** on your live site, pick a prompt, type an answer, and it shows the page the wiki resolved to, its categories, and whether the rule accepts it. Then add or remove words in the rule. For PHIGHTING!, check that `wikiApi` (`https://phighting.wiki/api.php`) actually responds; if the debug page says the request failed, that address is wrong.

A prompt with no rule never checks the wiki, so unlisted answers are simply rejected there.

### Optional: the paid Claude checker

`worker/verify-worker.js` is a Cloudflare Worker that asks Claude (with web search) to judge answers. It costs API money for every check, so it is off by default. To use it, deploy the Worker and set `verifyUrl` in `config.js`; the game then uses it instead of the wiki for every prompt.

## 4. Scoring and the result screen

After every prompt the game pauses on a result screen (a creature, the rating, your answer, points and metres sunk) until the player presses **Descend** (Enter or Space also work). Points and depth:

| Rating | Points | Sinks |
|---|---|---|
| Plankton | 10 | 100 m |
| Too clever | 15 | 150 m |
| Schooler | 30 | 300 m |
| Rare | 60 | 600 m |
| Deep cut | 85 | 850 m |
| One in a krillion | 100 | 1000 m |
| No catch | 0 | 0 m |

Each prompt is weighted so most answers are rare or more common, with 2 to 4 deep cuts (1 on short lists). Every list has a "one in a krillion": exactly one normally, two on lists of 25+ answers and three on lists of 40+ (Middle-earth), always the most obscure entries. No list is shorter than 4 answers. Answers found on the wiki that aren't on a list are rated by how big their wiki page is, and a very small page can rate "one in a krillion". If you add answers, keep to that shape.

Rating colours: no catch grey, plankton bluish-purple, too clever light blue, schooler green, rare orange, deep cut dark purple, one in a krillion yellow (`.t1` to `.t6` at the bottom of `style.css`, and the palettes in `sprites.js`).

The values are `PTS` and `METERS` in `common.js`; the splash lines are `LINES` in `game.js`; the creatures are in `sprites.js`.

Typo forgiveness is deliberately strict: names of 6 letters or fewer must match exactly, 7 to 10 letters forgive one typo, 11 or more forgive two (and the first letter must be right).

## 5. Editing the lists

Open `data/middle-earth.js` or `data/phighting.js`. Each answer is `["Display name|alias|alias", tier]`:

- tier 1 plankton, 2 too clever, 3 schooler, 4 rare, 5 deep cut, 6 one in a krillion
- aliases ignore case, accents, punctuation and a leading "the"; small typos are forgiven automatically

To add a prompt, add `{ t: "Name a ...", a: [ ... ] }` to `prompts`. To make it wiki-checkable, add a rule for the exact same prompt text in `wikiRules`.
