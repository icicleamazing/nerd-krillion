/* Krillion: Deep Lore: site settings. Edit this file, commit, push. */
window.KRILLION_CONFIG = {

  // ===================== WHERE SUGGESTIONS GO =====================
  // Players can suggest answers they think are missing and ideas for new categories.
  // Fill in at least ONE of the three options below. If all are empty, the suggest buttons are hidden.

  // 1) YOUR EMAIL ADDRESS. The easiest option. Put it between the quotes:
  suggestEmail: "mathmind617@gmail.com",            // e.g. "you@example.com"
  //    How it works: the player's own email app opens with the suggestion filled in, and they press send.
  //    Downsides: it only works for players who have an email app set up, and your address is visible in the page source.

  // 2) A form service (Formspree, Web3Forms...). Suggestions arrive in your inbox with no extra clicks for the player,
  //    and your email stays out of the page. Create a free form at formspree.io, point it at your email, and paste its URL here:
  formEndpoint: "",            // e.g. "https://formspree.io/f/abcdwxyz"
  formFields: {},              // extra fields some services need, e.g. { access_key: "..." } for Web3Forms

  // 3) A GitHub repository ("your-name/your-repo"). Opens a pre-filled issue; GitHub emails you when one is created.
  githubRepo: "",              // e.g. "alex/krillion"
  //    If more than one is filled in, the order of preference is 2, then 1, then 3.

  // ===================== OPTIONAL (advanced, costs money) =====================
  // A paid Claude-based answer checker. Leave empty to use the free wiki checker. See README.md.
  verifyUrl: ""
};
