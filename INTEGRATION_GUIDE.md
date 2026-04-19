# SmartHire — Integration Guide

**Goal:** get this project running locally and deployed to Vercel with as little fuss as possible. Written for someone new to deployment.

---

## Table of Contents

- [A. OpenAI API](#a-openai-api)
- [B. CV Parsing (PDF.js)](#b-cv-parsing-pdfjs)
- [C. RAG Pipeline](#c-rag-pipeline)
- [D. GitHub API](#d-github-api)
- [E. Google Apps Script (Contact Form)](#e-google-apps-script-contact-form)
- [F. Run Locally](#f-run-locally)
- [G. Deploy to Vercel](#g-deploy-to-vercel)
- [H. Troubleshooting](#h-troubleshooting)

---

## A. OpenAI API

The only required key. Used by the CV Chatbot (embeddings + chat), Analyzer, and Presence Analyzer.

### A1. Get a key

1. Go to <https://platform.openai.com/api-keys>.
2. Click **Create new secret key**.
3. Copy the key that starts with `sk-…`. You'll never see it again — save it somewhere safe.
4. Add **at least $5 of credit** under *Billing* or every API call will fail with a 429.

### A2. Paste it in `.env.local`

```bash
cp .env.example .env.local
```

Open `.env.local` and replace:

```
OPENAI_API_KEY=sk-…your-actual-key…
```

### A3. (Optional) Change the models

Defaults are already optimal for cost:

```
OPENAI_CHAT_MODEL=gpt-4o-mini            # $0.15/1M input tokens
OPENAI_EMBED_MODEL=text-embedding-3-small # $0.02/1M tokens
```

Override in `.env.local` if you want to upgrade to `gpt-4o` or `text-embedding-3-large`. Nothing else in the code changes — the model names are read from env in `lib/openai.ts`.

### A4. How embeddings work in this project

`lib/openai.ts` exports two helpers:

```ts
embedMany(["chunk 1", "chunk 2", ...])  // returns number[][]
embedOne("my question")                 // returns number[]
```

`embedMany` batches automatically (96 texts per request) so you never hit OpenAI's batch limit. All three tools use these helpers — no inline calls to the OpenAI SDK anywhere else.

### A5. How the chatbot uses the API

Look at `app/api/chat/route.ts`:

1. Your question is embedded (one API call).
2. `vectorStore.search(sessionId, qVec, 4)` returns the 4 most similar CV chunks — no API call, just cosine math on arrays already in memory.
3. Those chunks plus the question are sent to the chat model with the strict RAG system prompt from `lib/prompts.ts`.

Total OpenAI cost per question: ≈ 0.03¢.

---

## B. CV Parsing (PDF.js)

### B1. Where parsing happens

Entirely **server-side**, in `lib/pdf.ts`. The browser never runs PDF.js — we use the legacy Node build (`pdfjs-dist/legacy/build/pdf.mjs`) which has no DOM or worker dependencies.

### B2. The flow

1. User drops a PDF into `components/smarthire/PdfUploader.tsx`.
2. It POSTs as `multipart/form-data` to `/api/upload`.
3. `extractPdfText(buffer)` in `lib/pdf.ts`:
   - Loads the PDF with `pdfjs.getDocument({ data, disableFontFace: true })`.
   - Loops every page calling `page.getTextContent()`.
   - Joins all `str` items with spaces.
4. The result is a single plain-text string (whitespace normalized).

### B3. Edge cases

- **Scanned/image-only PDFs** → produce no text. The upload route returns a 422 with a friendly message. OCR is out of scope for this toolkit.
- **Files over 8 MB** → rejected up front with a 400.
- **Non-PDF mime types** → rejected up front with a 400.

If you want to add OCR support, swap `extractPdfText` for a call to an OCR service (Tesseract, Textract, Google Vision) and keep the rest of the pipeline identical.

---

## C. RAG Pipeline

The heart of the CV Chatbot. Three stages: chunk → embed → retrieve.

### C1. Chunking (`lib/chunk.ts`)

```ts
chunkText(text, { chunkSize: 220, overlap: 40 })
```

- **Why 220 words?** ~300 tokens, safely under any embedding model's limit and small enough to retrieve precisely.
- **Why 40-word overlap?** Preserves context at chunk boundaries — if a skill straddles two chunks, both contain enough of it to be retrieved.
- **Word-based, not token-based.** Faster, no tokenizer dependency, and the difference is negligible at this granularity.

### C2. Embeddings

`embedMany(chunks)` sends them in one batch per 96 items. Each chunk gets a 1536-dimensional vector.

### C3. Storage — swappable, not disposable

`lib/vectorstore.ts` is a tiny in-memory store with a FAISS-style surface:

```ts
vectorStore.upsert(sessionId, docs)
vectorStore.search(sessionId, queryVec, topK)
vectorStore.clear(sessionId)
```

**Per-session isolation** — `sessionId` is a UUID returned from `/api/upload`. Different users can't see each other's CVs.

**TTL** — 1 hour of inactivity and the session is swept. You cannot "leak" a CV across sessions or restarts.

**Pinecone / Qdrant upgrade** — the entire file is ~50 lines. To swap it, rewrite just that file to match the same three-method interface. Nothing else changes.

### C4. Retrieval

`cosine(a, b)` in `lib/chunk.ts` is a standard dot-product / magnitude cosine similarity. On every chat message:

1. Embed the question.
2. Compute cosine similarity against every chunk in the session.
3. Sort descending, take top 4.
4. Inject into the prompt.

At ~50 chunks per CV, this takes under 5ms — no need for a real vector index yet.

### C5. The strict prompt

From `lib/prompts.ts`:

> Answer ONLY using facts that appear in the `<context>` block…
> If the answer is not present in the context, reply exactly: "Not found in CV." — nothing more, nothing less.

This is the single most important defense against hallucination. If you ever tune the chatbot, tune this string, not the code.

---

## D. GitHub API

Used only by the Presence Analyzer.

### D1. Where to add a username

**In the UI.** The user types it at `/smarthire/presence`. There's no hardcoded username in the app.

If you want to pin a default username (e.g., your own), set `NEXT_PUBLIC_GITHUB_USERNAME` in `.env.local` and prefill the field in `app/smarthire/presence/page.tsx`.

### D2. Authentication (optional)

Unauthenticated GitHub calls are limited to **60/hour per IP**. With a token it jumps to 5000/hour.

To add one:

1. Go to <https://github.com/settings/tokens>.
2. Click **Generate new token (classic)**.
3. Name it "SmartHire". The only scope you need is `public_repo`.
4. Copy the token, then add to `.env.local`:

```
GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxx
```

The app auto-detects it in `lib/github.ts` — no code changes needed.

### D3. What data is fetched

`getPresenceSnapshot(username)` makes **two** API calls:

- `GET /users/:username` — profile info (name, bio, location, followers, created_at).
- `GET /users/:username/repos?per_page=100&sort=pushed` — the most recently pushed repos.

It then filters forks/archived, computes language distribution, total stars, recency, and topic coverage. The resulting snapshot is under 4 KB and ships cleanly to the LLM.

### D4. Caching

Both requests use `next: { revalidate: 300 }` — so repeated queries within 5 minutes don't hit GitHub again.

---

## E. Google Apps Script (Contact Form)

The contact form POSTs to `/api/contact`, which forwards the payload to a Google Apps Script Web App that writes to a spreadsheet. No database needed.

### E1. Create the spreadsheet

1. Open <https://sheets.new>.
2. Rename it "Portfolio Leads".
3. In row 1, add headers: `timestamp | name | email | company | message | source`.

### E2. Add the Apps Script

1. In the sheet, click **Extensions → Apps Script**.
2. Delete the placeholder code and paste this:

```js
// Portfolio contact form receiver.
function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];

    sheet.appendRow([
      body._timestamp || new Date().toISOString(),
      body.name || '',
      body.email || '',
      body.company || '',
      body.message || '',
      body._source || 'unknown',
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
```

3. Click **Save** (💾), name the project "Portfolio Contact".

### E3. Deploy as Web App

1. Click **Deploy → New deployment**.
2. Click the ⚙️ gear → **Web app**.
3. Set:
   - **Description**: Portfolio contact v1
   - **Execute as**: Me
   - **Who has access**: Anyone
4. Click **Deploy**. Authorize the scopes (Google will warn you; it's your own script).
5. Copy the **Web App URL** — it looks like `https://script.google.com/macros/s/AKfycbx.../exec`.

### E4. Paste it into `.env.local`

```
NEXT_PUBLIC_CONTACT_ENDPOINT=https://script.google.com/macros/s/AKfycbx.../exec
```

That's it. Submit the contact form; a new row should appear in the sheet within 2 seconds.

### E5. The request structure

Your endpoint receives JSON like:

```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "company": "Acme",
  "message": "Need a CV automation",
  "_timestamp": "2026-04-18T12:34:56.000Z",
  "_source": "portfolio"
}
```

The `/api/contact` route adds `_timestamp` and `_source` automatically so you can filter out spam or segment leads later.

---

## F. Run Locally

```bash
# 1. Install dependencies
npm install

# 2. Copy env file and fill it in
cp .env.example .env.local
# edit .env.local — paste your OPENAI_API_KEY

# 3. Start the dev server
npm run dev
```

Open <http://localhost:3000>. The whole site works. Try:

- <http://localhost:3000> — homepage
- <http://localhost:3000/smarthire> — toolkit hub
- <http://localhost:3000/smarthire/chatbot> — upload a PDF and chat
- <http://localhost:3000/smarthire/analyzer> — paste a JD and analyze
- <http://localhost:3000/smarthire/presence> — enter any GitHub username

### Build check

Before deploying, always run:

```bash
npm run build
```

If it passes, Vercel will pass too.

---

## G. Deploy to Vercel

### G1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/smarthire-portfolio.git
git push -u origin main
```

### G2. Import into Vercel

1. Go to <https://vercel.com/new>.
2. Sign in with GitHub.
3. Click **Import** next to your repo.
4. Vercel auto-detects Next.js. **Don't change any build settings.**

### G3. Add environment variables

In the import screen, expand **Environment Variables** and add:

| Name                           | Value                                                |
|--------------------------------|------------------------------------------------------|
| `OPENAI_API_KEY`               | `sk-…`                                              |
| `GITHUB_TOKEN`                 | `ghp_…` (optional)                                   |
| `NEXT_PUBLIC_CONTACT_ENDPOINT` | Your Apps Script Web App URL                         |
| `NEXT_PUBLIC_OWNER_NAME`       | `Muhammad` (or whatever you want)                    |
| `NEXT_PUBLIC_SITE_URL`         | `https://your-project.vercel.app` (set after deploy) |

### G4. Click Deploy

~2 minutes. You get a URL like `smarthire-portfolio.vercel.app`.

### G5. (Optional) Custom domain

1. In the Vercel project → **Settings → Domains**.
2. Add your domain.
3. Point your DNS to Vercel (they'll tell you the exact records).
4. Update `NEXT_PUBLIC_SITE_URL` in env to match.

---

## H. Troubleshooting

### "OPENAI_API_KEY is not set"

You didn't create `.env.local`, or you didn't restart `npm run dev` after editing it. Both are common.

### Chatbot says "Not found in CV" for everything

Either the PDF is scanned (no extractable text — try the console log, you'll see `textLength < 40`) or the question is about something genuinely not in the CV. That's the correct, safe behavior.

### Analyzer returns "Model returned unparseable output"

Rare. Means the LLM didn't produce valid JSON. The response includes the raw text — usually it's a malformed JSON the auto-extractor couldn't recover. Retry; if it persists, lower the temperature in `app/api/analyze/route.ts` to `0`.

### GitHub API returns 403

You've hit the unauthenticated rate limit (60/hour). Add a `GITHUB_TOKEN` as described in section D2.

### Contact form returns "Upstream error: 401"

The Apps Script deployment access is set to "Only me" instead of "Anyone". Redeploy with the correct access level, then update the Web App URL if it changed.

### PDF upload returns 500 with `Cannot find module 'pdfjs-dist/legacy/build/pdf.mjs'`

You installed with an old Node version. Use Node 18.17+ or Node 20+. On Vercel this is automatic.

### Styles look broken after deploy

Tailwind `content` paths are correct, but if you added new folders outside `app/` and `components/`, add them to `tailwind.config.js`.

---

**That's everything.** If it's not in this guide and it's not in the code, raise an issue or ping me through the contact form.
