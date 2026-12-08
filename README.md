# Suon Lysorng — Finance, BI & Enterprise Automation Portfolio

Interactive personal portfolio built with **React 19**, **TypeScript**, **Vite**, **Tailwind CSS**, **Three.js (`@react-three/fiber` + `@react-three/drei`)**, **Recharts**, **Framer Motion**, and **Lenis** — pre-configured for zero-friction hosting on **GitHub Pages** (`https://lysorngsuon.github.io/` or any `<username>.github.io/<repo>`).

---

## Local Development & Verification

```bash
npm install
npm run dev       # Start local dev server on http://localhost:3000
npm run build     # Build static bundle into /dist (relative paths for GitHub Pages)
npm run lint      # Run TypeScript type check
npx tsx --test src/utils/portfolioLogic.test.ts
```

---

## Deploy to GitHub Pages (`lysorngsuon.github.io`)

This repository is ready for automated GitHub Pages deployment via `.github/workflows/deploy.yml`, `vite.config.ts` (`base: './'`), and `public/.nojekyll`:

1. Create a GitHub repository named **`lysorngsuon.github.io`** (for root domain `https://lysorngsuon.github.io/`) or any repository name (for `https://<username>.github.io/<repo>/`).
2. Push this codebase to the `main` branch.
3. In your GitHub repository, open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.

Every push to `main` automatically runs `npm ci && npm run build` and publishes `dist/` to your `github.io` domain.

---

## Bundled Assets & Where to Update Content

All bio facts, metrics, publications, projects, and asset paths live in **`src/data/content.ts`**.

### Photos (`public/images/`)
- `public/images/4_profile_headshot.jpg` — Portrait headshot in the About section (`PROFILE_IMG`).
- `public/images/1_ifa_lecture_speaking.jpg` — Gallery: IFA Institute Lecture.
- `public/images/2_comin_finance_digital_forms.jpg` — Gallery: Comin Asia Finance Digital Forms on Power Apps.
- `public/images/3_erasmus_romania_university.jpg` — Gallery: Erasmus+ Mobility in Romania (2025).

### Documents (`public/docs/`)
- `public/docs/SUON_LYSORNG_CV.pdf` — Linked to **Download Full CV** (`CV_URL`).
- `public/docs/Cambodia_SME_Financial_Research_Portfolio.pdf` — Linked to **Open Research Report (PDF)** and **Download** (`REPORT_URL`).

### Project Screenshots (`PROJECT_SCREENSHOTS` in `src/data/content.ts`)
Drop dashboard or app captures into `public/images/` (e.g., `public/images/project-cambodia-sme-credit-risk.png`) and set their relative paths (`'images/project-....png'`) inside `PROJECT_SCREENSHOTS` in `src/data/content.ts` to replace the `'Add screenshot'` placeholders in `ProjectGallery`.
