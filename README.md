# Muhammad Portfolio + SmartHire AI Toolkit

> v2.0 — Next.js 14 · OpenAI · Tailwind CSS · TypeScript

A portfolio website for a Business Automation Specialist, with three embedded AI tools for evaluating candidates (CV chatbot, CV analyzer, and GitHub presence checker). Built to be deployed in minutes on Vercel with a single environment variable.

---

## What's new in v2

| Change | Details |
|--------|---------|
| **Auto-scrolling Case Studies ribbon** | Cards scroll right-to-left continuously at uniform speed. Hover pauses. Click opens full modal. |
| **Portfolio Chatbot** | Floating bot icon on every page. Opens a slide-in chat panel that speaks on Muhammad's behalf. Powered by a baked-in CV system prompt — no PDF upload needed. |
| **PDF Worker bug fix** | Resolved `"No GlobalWorkerOptions.workerSrc specified"` error on all PDF uploads. |
| **Updated documentation** | Full `DOCUMENTATION.html` rewrite covering all new features, APIs, and environment variables. |

---

## Quick start

```bash
# 1 — install
npm install

# 2 — configure (only OPENAI_API_KEY is required)
cp .env.example .env.local
# → paste your key into .env.local

# 3 — dev
npm run dev
# open http://localhost:3000
```

---

## Environment variables

| Variable | Required | Default |
|----------|----------|---------|
| `OPENAI_API_KEY` | **Yes** | — |
| `OPENAI_CHAT_MODEL` | No | `gpt-4o-mini` |
| `OPENAI_EMBED_MODEL` | No | `text-embedding-3-small` |
| `GITHUB_TOKEN` | No | — |
| `NEXT_PUBLIC_CONTACT_ENDPOINT` | No | — |
| `NEXT_PUBLIC_OWNER_NAME` | No | `Muhammad` |
| `NEXT_PUBLIC_SITE_URL` | No | `http://localhost:3000` |

---

## Deploy to Vercel

1. Push this folder to a GitHub repo
2. Import at [vercel.com/new](https://vercel.com/new)
3. Add `OPENAI_API_KEY` in Environment Variables
4. Click Deploy — live in ~2 minutes

---

## Project structure

```
smarthire/
├── app/
│   ├── layout.tsx            ← root layout with PortfolioChatBot
│   ├── page.tsx              ← homepage
│   ├── api/
│   │   ├── upload/           ← PDF → text → embed → session
│   │   ├── chat/             ← RAG chatbot (uploaded CV)
│   │   ├── portfolio-chat/   ← NEW: portfolio owner chatbot
│   │   ├── analyze/          ← CV vs JD structured analysis
│   │   ├── presence/         ← GitHub + CV presence report
│   │   └── contact/          ← contact form webhook
│   └── smarthire/            ← three AI tool pages
├── components/
│   ├── PortfolioChatBot.tsx  ← NEW: floating chat widget
│   ├── sections/
│   │   ├── CaseStudies.tsx   ← UPDATED: infinite ribbon
│   │   └── …
│   └── ui/
├── lib/
│   ├── pdf.ts                ← FIXED: server-only PDF extractor
│   ├── openai.ts
│   ├── prompts.ts
│   ├── content.ts
│   ├── vectorstore.ts
│   └── …
├── next.config.js            ← UPDATED: pdfjs client alias fix
├── DOCUMENTATION.html        ← full technical docs
└── .env.example
```

---

## AI tools

### Portfolio Chatbot (new)
Floating chat bubble on every page. The bot knows Muhammad's skills, case studies, and availability. Edit `app/api/portfolio-chat/route.ts` to personalise the system prompt.

### CV Chatbot (`/smarthire/chatbot`)
Upload any PDF CV → ask questions in plain English. Zero hallucination — if the answer isn't in the document, it says "Not found in CV."

### CV Analyzer (`/smarthire/analyzer`)
Paste CV + job description → get a structured fit score, skills gap, ATS keyword match, and actionable suggestions.

### Presence Analyzer (`/smarthire/presence`)
Enter a GitHub username + CV → see corroborations, contradictions, and skill confirmation across sources.

---

## Personalising the portfolio chatbot

Open `app/api/portfolio-chat/route.ts` and edit the `PORTFOLIO_SYSTEM` constant. Update:
- Owner name, role, location
- Available projects / case studies
- Availability status
- Services offered

No other changes required.

---

For full technical documentation, open `DOCUMENTATION.html` in a browser.
