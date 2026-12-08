# Suon Lysorng — Academic & Executive Finance Portfolio

Production-ready, responsive personal portfolio built for **`https://lysorngsuon.github.io/`** with **React 19**, **TypeScript**, **Vite**, **Tailwind CSS**, **Recharts**, **Framer Motion**, and **Lenis**.

---

## Local Development & Build

```bash
npm install
npm run dev       # Start local dev server on http://localhost:3000
npm run build     # Build production static bundle into /dist
npm run lint      # Run TypeScript type check
```

Run unit tests:

```bash
npx tsx --test src/utils/portfolioLogic.test.ts
```

---

## GitHub Pages Deployment Checklist (`lysorngsuon.github.io`)

Place your Google Drive images and PDFs into **`public/assets/img/`** and **`public/assets/docs/`** using these exact filenames (Vite automatically copies `public/` into `dist/` so relative `assets/...` links work out of the box on GitHub Pages):

### Images (`public/assets/img/`)
- `public/assets/img/4_profile_headshot.jpg` — Main circular executive portrait in the sticky left Profile Sidebar (`object-cover object-top`).
- `public/assets/img/1_ifa_lecture_speaking.jpg` — Media & Gallery lead card: **IFA Institute of Finance & Accounting** (*Lecturing Power BI, DAX & Advanced Excel*).
- `public/assets/img/2_comin_finance_digital_forms.jpg` — Media & Gallery card: **Digital Finance Transformation** (*Comin Asia Enterprise Adoption — Presenting Finance Digital Forms on Power Apps*).
- `public/assets/img/3_erasmus_romania_university.jpg` — Media & Gallery card: **Erasmus+ Mobility — Dimitrie Cantemir University, Târgu Mureș, Romania (2025)**.

### Documents (`public/assets/docs/`)
- `public/assets/docs/SUON_LYSORNG_CV.pdf` — Linked to the primary **Download Full CV** button in the Profile Sidebar and Experience & CV section.
- `public/assets/docs/Cambodia_SME_Financial_Research_Portfolio.pdf` — Linked to the flagship **Cambodia SME Financial Intelligence & Credit Risk Analysis** project (Open PDF, Download PDF, and inline PDF Preview modal).

### Optional Profile Link Update
- Open `src/data/content.ts` and update the LinkedIn URL inside `PROFILE_SOCIAL_LINKS` if you want to link directly to your exact LinkedIn profile handle.
