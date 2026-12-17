# Keycraft — macOS Text Shortcut Trainer

Interactive trainer for macOS native text-editing shortcuts (`Option`, `Command`, `Control`, `Shift`, arrows, `Delete`, clipboard, undo/redo, and Emacs-style Control bindings).

## Features

- **4-Stage Progressive Curriculum**:
  1. **Core 8**: `⌥+←/→`, `⌘+←/→`, `⌘+↑/↓`, `⌥+⇧+←/→`, `⌘+⇧+←/→`, `⌥+⌫`, `⌘+Z`, `⌃+⌘+Space`
  2. **Full Basics**: single-char moves/selection, forward delete (`Fn+⌫`, `⌥+Fn+⌫`), line delete (`⌘+⌫`, `⌃+K`), `⌘+A/C/X/V`, `⌘+⇧+Z`
  3. **Emacs Control**: `⌃+A/E/P/N/B/F/D/K`
  4. **Real Combos**: multi-step English text editing chains with zero mouse
- **Repeat Drill Mode**: filter by category, pick any combination, double-click a key to solo, or target your **Weakest** shortcuts automatically from `localStorage` stats.
- **System Extras**: optional self-paced practice cards for `⌃+Space` (input source switching) and macOS Text Replacements (`;email`, `;addr`, `;time`).

## Local Development

```bash
npm install
npm run dev
```

Run tests, linter, and production build:

```bash
npm test
npm run lint
npm run build
```

## Deploy to GitHub Pages

1. Push this repository to GitHub with default branch `main`.
2. In your GitHub repo, open **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.

Every push to `main` automatically runs tests, lint, `npm run build`, and deploys `dist/` via `.github/workflows/deploy.yml`.
