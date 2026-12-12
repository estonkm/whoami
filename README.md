# Who Am I?

A storybook riddle game for kids and grown-ups to play together on a phone, tablet, or laptop.

Hear a clue, then watch two or three clue pictures appear — pictures of the clues, never the answer. Guess with your voice or the keyboard. Hints stay puzzling, correct answers flip the card to show the answer, and pass-and-play keeps score for up to four players. The vaccine riddle is first in the starter bank.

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

Speech and the microphone use the browser's built-in Web Speech API. If a browser can't listen, typing a guess still works. Family riddles are two or three clue lines, and each line can have an optional clue picture.
