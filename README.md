# Raveno — Reviews Dashboard

An original rebuild of a reviews-management dashboard ("Raveno"), written from
scratch in React 19 + TypeScript + Vite + Tailwind CSS v4. All code, copy, and
demo content in this project is original.

## What it does

- **Header** — "Good morning, Odile", today's date, and an EN / عربي language
  toggle (saved in `localStorage` under `raveno-lang`; switches the whole UI
  to Arabic with RTL layout).
- **Live stats row** — every number is computed from the data, not hard-coded:
  - Average rating **4.24 / 5** (weighted from the star distribution over 161 reviews)
  - **161** total reviews
  - **76% answered** (122 of 161), with a progress bar
  - Average reply time **2h 54m**
- **Star distribution** — bars for 5★–1★ with counts and percentages. Clicking a
  row filters the review list to that rating.
- **Review sources** — Google 44%, TripAdvisor 22%, Yelp 18%, Facebook 16%.
  Clicking a source filters the list.
- **Needs-a-reply queue** — unanswered reviews are listed first, each with an
  amber "Needs a reply" badge.
- **Review cards** — reviewer name, avatar initials, source badge, star rating,
  date, and review text (12 realistic demo reviews).
- **Replying** — each unanswered review has a reply textarea and a "Send reply"
  button. Sending marks it answered, shows the reply under the review, and
  updates **all** stats live (answered %, needs-reply count, average reply
  time). Replies persist in `localStorage` (`raveno-replies`), so they survive
  a reload.
- **Filters** — by star rating, by source, by status (All / Needs reply /
  Answered), plus a search box over reviewer name + review text. All filters
  combine, with a clear-all action and an empty state.

## Demo data

All reviews, replies, and statistics are **sample/demo content** for a fictional
café ("Odile's Café"). The footer labels the page as demo data, and replies are
stored only in the visitor's own browser — nothing is sent anywhere.

## Run it

```bash
npm run build   # tsc + vite build -> dist/
npm run dev     # local dev server
npm run preview # serve the production build
```

## Tech

- React 19, TypeScript (strict), Vite 8
- Tailwind CSS v4 (`@tailwindcss/vite`)
- Phosphor icons (`@phosphor-icons/react`)
- Hand-rolled JSON i18n (`src/i18n.ts`, `locales/en/common.json`,
  `locales/ar/common.json`) — no i18n library
