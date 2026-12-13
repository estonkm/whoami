# Who Am I?

A storybook riddle game for kids and grown-ups to play together on a phone, tablet, or laptop.

Every round opens with three illustrated clue cards. Extra clues cost points, guesses are spoken or typed, and the levels get sneakier as you climb from Warm-Up to Master Detective. Pass-and-play keeps score for up to four players.

## Play locally

```bash
npm install
npm run dev
```

Then open the URL Vite prints. Dev and preview both use the `/whoami/` base path, the same path as GitHub Pages, so the local app is at `http://127.0.0.1:5173/whoami/` and `http://127.0.0.1:4173/whoami/`.

```bash
npm test
npm run build
npm run preview
```

Pushes to `main` publish the built site to [https://estonkm.github.io/whoami/](https://estonkm.github.io/whoami/).

Family riddles and the sound settings stay in this browser's `localStorage`. No account and no API key are required.

Speech and the microphone use the browser's built-in Web Speech API. If a browser can't listen, typing a guess still works.
