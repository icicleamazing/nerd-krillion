/* Krillion: Deep Lore: site settings. Edit this file, commit, push. */
window.KRILLION_CONFIG = {

  // ===================== WHERE SUGGESTIONS GO =====================
  // Players can suggest answers they think are missing and ideas for new categories.
  // Fill in at least ONE of the three options below. If all are empty, the suggest buttons are hidden.

  // 1) YOUR EMAIL ADDRESS. The easiest option. Put it between the quotes:
  suggestEmail: "mathmind617@gmail.com",            // e.g. "you@example.com"
  //    How it works: the player's own email app opens with the suggestion filled in, and they press send.
  //    Downsides: it only works for players who have an email app set up, and your address is visible in the page source.

  // 2) SENDS EMAIL FOR YOU (recommended). A free form service receives the suggestion from your site and
  //    emails it to you. The player needs no email app and sees nothing but "Thank you, sent!". Your address stays out of the page.
  //    Web3Forms (free, 250 a month, no account needed):
  //      a) go to web3forms.com, type YOUR email, and they email you an access key
  //      b) paste it below and fill the two lines in:
  //           formEndpoint: "https://api.web3forms.com/submit",
  //           formFields:   { access_key: "PASTE-YOUR-KEY-HERE" },
  //    Formspree works too: formEndpoint: "https://formspree.io/f/xxxxxxxx" and leave formFields empty.
  formEndpoint: "https://api.web3forms.com/submit",
  formFields: { access_key: "6d41f052-157b-4c70-9050-dd828ffc1b9d" },
  //    If this service is ever down, the game falls back to option 1 or 3 below when they are filled in.

  // 3) A GitHub repository ("your-name/your-repo"). Opens a pre-filled issue; GitHub emails you when one is created.
  githubRepo: "",              // e.g. "alex/krillion"
  //    If more than one is filled in, the order of preference is 2, then 1, then 3.

  // ===================== OPTIONAL (advanced, costs money) =====================
  // A paid Claude-based answer checker. Leave empty to use the free wiki checker. See README.md.
  verifyUrl: ""
};
