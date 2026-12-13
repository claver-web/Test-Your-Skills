# ExamPrep AI

A Next.js app for UPSC / SSC / Railway / Banking MCQ practice. **Every question comes from PDFs you upload** (or previous-year questions you choose to import from the web agent).

## Run it

```bash
npm install
cp .env.example .env.local      # then add GEMINI_API_KEY=... (or ANTHROPIC_API_KEY=...)
npm run dev                     # http://localhost:3000  (restart after changing .env.local)
```

**AI providers:** Gemini and Claude are both supported. If only `GEMINI_API_KEY` is set, Gemini is used (the newest stable "flash" model your key can access is picked automatically; pin one with `GEMINI_MODEL`). If `ANTHROPIC_API_KEY` is set, Claude is used; set `LLM_PROVIDER=gemini` to force Gemini when both exist. On Gemini, web research uses Google Search grounding (search results, not full page reads), so web-sourced PYQs need extra checking.

Without an API key the app still runs: PDFs are parsed with a basic pattern parser (numbered questions, `(a)–(d)` options, `Answer: B` or a trailing answer key). The AI features below need the key.

## What it does

| Area | What you get |
|---|---|
| **Upload PDF** | Text PDFs are split into chunks and each MCQ is extracted by Claude with structured output. Scanned PDFs are read visually, 8 pages at a time. Answers come from the document or its answer key when present; otherwise the AI solves them and the question is flagged "AI-derived". Duplicates are skipped. |
| **Classification** | Every question gets exam, subject, topic, difficulty (basic / intermediate / advanced) and year / source label when the PDF states them. Optional hints on the upload form act as defaults. |
| **Question bank** | Browse by subject → topic tree, filter by exam / subject / topic / difficulty / year / source / bookmarks, search, delete. |
| **Practice mode** | Instant right/wrong, explanation, "Explain with Guru", keyboard shortcuts (A–D, ←/→). Answers are locked once revealed. |
| **Timed tests** | Countdown (server-clock based, auto-submit), negative marking (0 / ¼ / ⅓ / ½), mark-for-review, question palette, answers withheld until you submit. |
| **Study mode** | Reading view with answers and explanations, flashcards, large-text toggle, dark mode, bookmarks and personal notes. |
| **Previous years** | Questions grouped by exam → year with one-click practice per paper. |
| **Web PYQ agent** | Give an exam, year, subject; Claude searches the web, reads pages and returns only questions it actually saw, with the paper label and source link. You review and import. |
| **Performance** | Accuracy, speed, streak, 14-day activity, and accuracy by subject / topic / difficulty / exam / year, weak topics (<60% over ≥3 attempts), "fix my mistakes" and "weak topics" drills. |
| **Guru chat** | Floating mentor on every page. It can see the question you are viewing, search your bank, read your performance, build a quiz and open it, and search the web for current affairs. It never gets the answer to a question inside an unfinished timed test. |

## Architecture

```
src/app/api/*          route handlers (upload, questions, sessions, stats, chat, agent)
src/lib/db.ts          JSON-file store (data/db.json), atomic writes, filtering, facets
src/lib/extract.ts     PDF → MCQs (unpdf text, chunking, answer-key detection, vision fallback)
src/lib/heuristic.ts   no-API-key parser
src/lib/agent.ts       web PYQ agent (server-side web search tool, pause_turn loop)
src/lib/chat.ts        Guru: streaming tool loop (bank search, performance, session builder, web search)
src/lib/sessions.ts    session creation, answer recording, scoring
src/lib/stats.ts       analytics
```

- Model: `claude-opus-5-5` by default; set `ANTHROPIC_MODEL` (e.g. `claude-sonnet-5-5`, `claude-haiku-5-5`) to trade quality for cost on bulk extraction.
- Storage is a single local JSON file (`./data/db.json`, override with `DATA_DIR`). It is single-user and single-process by design; move `db.ts` to SQLite/Postgres before multi-user hosting. There is no login.
- Streaming endpoints (upload, agent, chat) send newline-delimited JSON so the UI can show live progress.

## Things to know

- **Verify web-sourced and AI-solved answers.** They are labelled in the UI. The agent is instructed to skip anything it did not see with an answer on a page, but it can still misread a page.
- Questions that depend on a figure or image are skipped during extraction (text only).
- Scanned PDFs resend the file for each 8-page range (prompt caching reduces the cost). Large scanned books can be expensive; split them if needed.
- Hindi PDFs work, but results depend on PDF text quality.

## Agent questions (on/off)

By default students only see MCQs extracted from the PDFs they uploaded. Each question is auto-categorised (exam, subject, topic, difficulty, year).
Switch on **Agent questions** (Question bank and Previous years pages) to also show questions the agent made:
- **Generate more** on an uploaded PDF writes new MCQs on that PDF's topics (stored as `ai`).
- The **PYQ agent** imports previous-year questions found on the web (stored as `web`).
Agent questions are always saved, but stay hidden everywhere (library, practice, tests, stats, Guru) while the switch is off.

## Accounts, plans and payments

- **Sign-in:** Google, through Auth.js. Put `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `AUTH_SECRET` and `AUTH_URL` in `.env.local`. The Google redirect URI is `<AUTH_URL>/api/auth/callback/google`.
- **Shared MCQs:** uploads from admins and students join the common bank in `data/community.json`. Practice sessions, scores and bookmarks stay in each account’s own file in `data/users/`. Accounts and billing are in `data/accounts.json`. Data saved before accounts existed moves to the first person who signs in.
- **Plans:** Free has everything except AI, plus `FREE_AI_CREDITS` (default 5) AI uses a month. Pro has `PRO_AI_CREDITS` (default 1500). One AI use is one PDF read, lesson, chat message, web search or question set. Failed AI calls are refunded. With no uses left, PDF upload falls back to the basic parser.
- **Owner:** put your email in `OWNER_EMAILS` to always have Pro.
- **Razorpay:** set `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` and `RAZORPAY_WEBHOOK_SECRET`. Add a webhook to `<AUTH_URL>/api/billing/webhook` for `payment.captured` and `order.paid`. Prices come from `PRO_PRICE_MONTHLY_INR` and `PRO_PRICE_YEARLY_INR`. Payments are one-time (30 or 365 days) and stack if renewed early.
- **Local testing without Google:** in `npm run dev` only, set `DEV_LOGIN_EMAIL` to skip sign-in. It has no effect in production builds.

## Current Affairs

- **Sidebar > Current Affairs:** choose **India** or **World**, then press **Get today's news** (or **Get this week's news**).
- **How it works:** the AI agent searches the web for the news (Gemini with Google Search, or Claude web search), then writes a reader-mode story with key points for each item and three MCQs. Each fetch is two AI steps and costs one AI use. Pressing the button again within 90 minutes is free, and stories that are already saved are skipped.
- **Reader mode:** open any story to read it on a clean page, with "Remember for the exam" points and sources, then practise that story's questions.
- **Questions:** they join the normal question bank under the subject *Current Affairs*, so Practice and Progress cover them too. They always show, even when Agent questions is off.
