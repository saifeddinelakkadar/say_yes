# Say Yes Studio

**Say Yes Studio** is an open-source, zero-backend, GitHub-ready interactive proposal website and no-code generator built with React, TypeScript, and Vite.

Design a heartfelt proposal in a live-preview studio, then share it as a self-contained link compressed in the URL hash — no server, no database, no signup. Or fork the repo, edit one config file, and deploy to GitHub Pages.

> Demo couple: **Alex & Sam** (generic placeholders only — no personal data is stored anywhere).

## Two ways to use it

### 1. No-Code Visual Builder (hosted site)

Open the hosted site, go to **#/create**, design your proposal in the live-preview studio, then:

- Copy a shareable link (`#/p/<compressed-payload>`) — the whole proposal is compressed into the URL hash with `lz-string`.
- Export a printable QR code card PNG.
- Download `proposal.config.json` to commit into a forked repo.

### 2. Fork & Deploy to GitHub Pages

1. Fork this repo.
2. Edit `public/proposal.config.json` (sender, partner, question, theme, language, acts).
3. Optionally drop photos into `public/photos/` and an MP3 into `public/music/our-song.mp3`.
4. Set `"landingMode": "proposal"` to skip the chooser and go straight to the proposal.
5. Push to `main` — GitHub Actions typechecks, tests, builds, and deploys to GitHub Pages.

## Features

- **6-act proposal experience**: wax-seal gate → memory timeline → warm-up games → optional Heart CAPTCHA → proposal arena (10 persuasion mechanics) → ring-box finale.
- **10 toggleable persuasion mechanics**: magnetic dodge, guilt-trip copy, inverse scale, bait & switch, decoy clones, physics wobble, sarcastic modal, flip-to-yes, Heart CAPTCHA, hold-to-confirm.
- **3 themes**: midnight-velvet, ivory-blush, sage-cream (CSS variables, runtime switching).
- **4 relationship presets**: marriage, ask-out, vow renewal, custom.
- **3 languages**: English, French, Arabic (full RTL support).
- **Canvas-confetti celebration, typewriter love letter, celebration date picker, downloadable "Official Yes" certificate PNG, WhatsApp/SMS sharing, keepsake mode.**
- **Creator Studio**: split-screen desktop / edit-preview tabs mobile, guided 5-step builder, live link-length meter, QR card, JSON import/export.
- **Zero backend**: `localStorage` only, deterministic proposal ID hashing, no cookies, no analytics, no popups (`alert`/`confirm`/`prompt`).

## Tech stack

React 19 + TypeScript + Vite, Tailwind CSS, Framer Motion, Lucide React, Zod, lz-string, QRCode, canvas-confetti, Vitest.

## Config reference (`public/proposal.config.json`)

| Field | Type | Default | Description |
|---|---|---|---|
| `landingMode` | `"chooser" \| "proposal"` | `"chooser"` | Home shows chooser or jumps straight to proposal |
| `showCreatorBadge` | boolean | `true` | Show tiny "Made with Say Yes Studio" link |
| `theme` | `"midnight-velvet" \| "ivory-blush" \| "sage-cream"` | `"midnight-velvet"` | Visual theme |
| `lang` | `"en" \| "fr" \| "ar"` | `"en"` | Language (+ `dir` RTL for `ar`) |
| `senderName` / `partnerName` | string | required | The couple's names |
| `relationshipPreset` | `"marriage" \| "ask-out" \| "vow-renewal" \| "custom"` | `"marriage"` | Auto-fills question/subtitle/certificate wording |
| `customQuestion` / `customSubtitle` | string | preset default | Override the question and subtitle |
| `relationshipStartDate` | ISO string | optional | Starts the "together since" count-up timer |
| `enableGate/Timeline/Warmup/HeartCaptcha/ProposalArena/Finale` | boolean | `true` | Toggle each act on/off |
| `gatePasscode` / `gateHint` | string | optional | Playful wax-seal passcode (not encryption) |
| `audioUrl` | URL | optional | `./music/our-song.mp3` (fails silently if absent) |
| `contactPhone` | string | optional | WhatsApp/SMS number for sharing the answer |
| `timelineCards` / `reasonCards` / `quizQuestions` | array | `[]` | Story content |
| `scratchSecret` | string | optional | Hidden scratch-off message |
| `intensity` | `"gentle" \| "balanced" \| "chaos"` | `"balanced"` | Persuasion difficulty |
| `mechanics` | object | all `true` | Per-mechanic on/off flags |
| `pleaPhrases` | string[] | `[]` | Escalating playful "No" pleas |
| `loveLetter` | string | required | Finale typewriter letter |
| `certificateTitle` / `certificateNote` | string | required | Certificate wording |
| `celebration` | object | required | Dinner/dessert/activity choices |

See `public/proposal.config.schema.json` for the exact JSON Schema (VS Code autocomplete).

## Local development

```bash
npm ci          # install dependencies
npm run dev     # start dev server at http://localhost:5173
npm run typecheck  # tsc --noEmit
npm run lint    # oxlint
npm test        # vitest run
npm run build   # tsc -b && vite build (relative assets for GitHub Pages)
npm run preview # preview production build
```

## Privacy

Links contain your proposal text directly in the URL hash (`#/p/…`). Nothing is stored on a server. There are no signups, cookies, analytics, or external tracking. The optional wax-seal passcode is playful — not cryptographic encryption.

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md). No personal data in the repo — use "Alex & Sam" for defaults.

## License

[MIT](./LICENSE)
