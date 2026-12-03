# AI Portfolio

[![Portfolio CI](https://github.com/vaibhav-aryaaa/portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/vaibhav-aryaaa/portfolio/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Licensed under the [MIT License](LICENSE).

An interactive, responsive portfolio website that operates as an **AI-powered personal assistant**, dynamically adapting to answer questions about my work, skills, education, and background.

Instead of a static PDF or traditional layout, this application acts as a conversational dashboard. Powered by a **FastAPI backend** with **Groq primary and Gemini fallback LLM inference**, it reads verified facts from a local knowledge base and automatically embeds interactive visual UI widgets (project carousels, experience timelines, skill grids, and profile/contact cards) directly into the conversation stream.

---

## Interface Preview

### 1. Landing View
![Landing Page Preview](frontend/public/assets/screenshots/landing.webp)
*Light-by-default interactive search interface (with dark mode toggle) featuring a real-time typewriter placeholder loop and cursor-responsive WebGL fluid simulation background.*

### 2. Conversational Dashboard View
![AI Chat Interface Preview](frontend/public/assets/screenshots/chat.webp)
*AI conversation screen displaying grounded responses combined with dynamic interactive component injection (projects carousel, experience timeline, and profile/contact cards).*

---

## System Flow

The diagram below shows how visitor queries route through the grounded LLM backend and trigger visual dashboard widgets dynamically:

```mermaid
graph TD
    %% Styling definitions
    classDef visitor fill:#3b82f6,stroke:#1d4ed8,stroke-width:2px,color:#fff;
    classDef client fill:#10b981,stroke:#047857,stroke-width:2px,color:#fff;
    classDef server fill:#f59e0b,stroke:#d97706,stroke-width:2px,color:#fff;
    classDef data fill:#8b5cf6,stroke:#6d28d9,stroke-width:2px,color:#fff;

    %% Nodes
    A[Visitor / Recruiter]:::visitor -->|Types Query OR Clicks Navigation/Skill Tag| B(React + TypeScript Frontend):::client
    
    %% Local Interceptor
    B -->|Intercepts Local Command: Dark/Light Mode| B1{Theme Controller}:::client
    B1 -->|Applies Visual Change Instantly| B
    
    %% Server Request
    B -->|POST /api/chat| C[FastAPI Server]:::server
    C -->|Reads Verified Facts| D[(knowledge_base.md)]:::data
    C -->|Sends Contextual Prompt| E[Groq Primary / Gemini Fallback]:::server
    E -->|Returns JSON with Intent & AI Text| C
    
    %% Processing and Dispatching
    C -->|Replies with Intent & AI Text| B
    B -->|Renders Streaming Text & Injects Widget| F{Dynamic Component Router}:::client
    
    %% Intent Options
    F -->|intent: me| G[About Me Profile Card]:::client
    F -->|intent: projects| H[Interactive Projects Carousel]:::client
    F -->|intent: resume| I[Milestone Experience Timeline]:::client
    F -->|intent: skills| J[Skills Grid & Actionable Pill Tags]:::client
    F -->|intent: contact| K[Socials & Direct Email Card]:::client
    F -->|intent: general| L[Pure Chat Completion]:::client
```

---

## Core Features

### 1. Grounded AI Conversational Brain
- **Verified Fact Base**: Grounded on a local knowledge base (`backend/knowledge_base.md`) and instructed to decline unknown questions rather than invent facts.
- **Groq-to-Gemini Failover**: Uses Groq as the primary low-latency JSON inference provider and automatically falls back to Google Gemini if Groq times out, truncates (`finish_reason=length`), returns invalid JSON, or fails.
- **Rate Limiting**: Per-IP rate limiting via `slowapi` (20 requests/minute on `/api/chat`), with `X-Forwarded-For` trusted only when running under Vercel.

### 2. Semantic Intent-Driven UI Dispatcher
- The backend returns a structured JSON payload (`intent`, `ai_text`, `provider`) categorizing the visitor's intent.
- The frontend dynamically routes this intent, embedding interactive React widgets (projects carousel, experience timeline, skills grid, profile card, or contact card) alongside the streaming response.

### 3. Interactive Experience Timeline & Project Modals
- Displays professional milestones with derived period pills and ongoing/completed status indicators.
- Lazy-loaded `ProjectModal` and `InfoModal` with keyboard focus trapping, `Escape` dismissal, and body scroll locking.

### 4. Search Suggestion & Actionable Skill Tags
- **Framer Motion Nav Dock**: A spring-physics magnifying dock provides quick navigation triggers (`Me`, `Projects`, `Experience`, `Skills`, `Contact`).
- **Clickable Skill Tags**: Clicking a skill badge sends a targeted query (e.g., *"Tell me about your experience with FastAPI"*), routed with `general` intent so the skills grid does not re-render.

### 5. Light-First Theme & WebGL Fluid Background
- **Theme Handling**: Defaults to light mode on a first visit and persists any visitor-selected dark/light preference in `localStorage`.
- **WebGL Fluid Simulation**: A lazy-loaded WebGL fluid cursor canvas (skipped on touch devices and `prefers-reduced-motion`).

---

## Project Directory Structure

```text
portfolio/
├── .github/
│   ├── dependabot.yml           # Weekly dependency update PRs (npm, pip, actions)
│   └── workflows/
│       └── ci.yml               # Portfolio CI workflow
├── .gitignore
├── LICENSE
├── README.md
├── SECURITY.md
├── scripts/
│   ├── check_consistency.py     # Validates consistency between frontend data, env, and KB
│   └── generate_og.mjs          # Reproducible 1200x630 Open Graph image generator
├── backend/
│   ├── .env.example             # Backend environment variable template
│   ├── .gitignore
│   ├── knowledge_base.md        # Markdown knowledge base (grounded facts)
│   ├── main.py                  # FastAPI server, Groq->Gemini failover, rate limiter, CORS
│   ├── pytest.ini
│   ├── requirements-dev.txt     # Test dependencies (pytest, httpx)
│   ├── requirements.txt         # Production Python dependencies
│   ├── vercel.json              # Vercel Python serverless function config
│   └── tests/
│       ├── conftest.py          # Rate limiter reset fixture
│       ├── test_chat.py         # Backend API, failover, validation, and prompt tests
│       └── test_consistency.py  # Pytest wrapper for scripts/check_consistency.py
└── frontend/
    ├── .env.example             # Frontend environment variable template
    ├── .gitignore
    ├── README.md
    ├── eslint.config.js
    ├── index.html               # Critical hero HTML/CSS, metadata, and pre-mount theme script
    ├── package-lock.json
    ├── package.json
    ├── tsconfig.app.json
    ├── tsconfig.json
    ├── tsconfig.node.json
    ├── vite.config.ts
    ├── public/
    │   ├── favicon.svg
    │   ├── icons.svg
    │   ├── og.png               # 1200x630 social share image
    │   ├── robots.txt
    │   ├── sitemap.xml
    │   ├── fonts/               # Self-hosted Inter and Playfair Display woff2 files
    │   └── assets/
    │       ├── me/              # Profile picture (WebP/JPG)
    │       ├── memoji/          # Memoji AVIF/WebP/PNG assets
    │       ├── projects/        # Project thumbnails and screenshots
    │       └── screenshots/     # README UI screenshots (landing.webp, chat.webp)
    └── src/
        ├── App.tsx              # Main React layout, routing, markdown, and chat core
        ├── index.css
        ├── main.tsx
        ├── assets/              # Bundled Vite/React SVG assets
        ├── components/          # AnimatedPlaceholderInput, ExperienceTimeline, FluidCursor, ProjectImage, ProjectModal, ProjectsCarousel
        ├── data/                # chips.ts, contact.ts, experience.ts, placeholders.ts, profile.ts, projects.ts, skills.ts
        └── hooks/               # use-FluidCursor.ts, useModalA11y.ts, useTypewriterPlaceholder.ts
```

---

## Environment Variables

### Backend (`backend/.env`)
| Variable | Required | Default | Description |
| :--- | :---: | :--- | :--- |
| `GROQ_API_KEY` | Yes (or Gemini) | — | API key for primary Groq inference |
| `GEMINI_API_KEY` | Yes (fallback) | — | API key for Google Gemini fallback |
| `GROQ_MODEL` | No | `qwen/qwen3.8-27b` | Groq model identifier |
| `GROQ_MAX_TOKENS` | No | `700` | Max completion tokens for Groq responses |
| `GROQ_TIMEOUT` | No | `10.0` | Groq request timeout in seconds |
| `GEMINI_MODEL` | No | `gemini-3.1-flash-lite` | Gemini model identifier |
| `GEMINI_TIMEOUT_MS` | No | `15000` | Gemini request timeout in milliseconds |
| `ALLOWED_ORIGINS` | No | `https://vaibhavarya.is-a.dev,http://localhost:5173` | Comma-separated CORS allowed origins |
| `VERCEL` | No | — | Set automatically by Vercel in production for `X-Forwarded-For` IP extraction |

### Frontend (`frontend/.env`)
| Variable | Required | Default | Description |
| :--- | :---: | :--- | :--- |
| `VITE_API_URL` | Yes (production) | `http://localhost:8000` (in `.env.example`) | Base URL of the deployed FastAPI backend |

---

## Getting Started & Tests

### Prerequisites
- **Node.js**: 22
- **Python**: 3.12
- **API Keys**: `GROQ_API_KEY` and/or `GEMINI_API_KEY`

### 1. Backend Setup & Tests
```bash
cd backend
cp .env.example .env
# Fill in GROQ_API_KEY and GEMINI_API_KEY in backend/.env

python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt -r requirements-dev.txt
```

Run the backend test suite (includes consistency check, no API keys required):
```bash
pytest -q
```

Start the local FastAPI server:
```bash
uvicorn main:app --reload --reload-exclude "venv/*"
```
The backend will run at `http://127.0.0.1:8000`.

### 2. Frontend Setup & Verification
```bash
cd frontend
cp .env.example .env
# Update VITE_API_URL in frontend/.env if pointing to a remote backend

npm ci
npx tsc -b && npm run build
npx eslint src
```

Launch the local development server:
```bash
npm run dev
```
The frontend will run at `http://localhost:5173`.

---

## Quality Checks

GitHub Actions ([ci.yml](.github/workflows/ci.yml)) runs on pull requests and pushes to `main`:
- **Frontend:** TypeScript type-check (`npx tsc -b`), ESLint (`npx eslint src`), and production build (`npm run build`).
- **Backend:** `pytest -q` in a clean Python 3.12 environment with no API keys.
- **Consistency Check:** `python scripts/check_consistency.py` verifying alignment between `frontend/src/data/*`, `backend/.env.example`, `backend/main.py`, and `backend/knowledge_base.md`.
- **Production Dependency Audit:** `npm audit --omit=dev --audit-level=high` in `frontend/`.
- **Dependabot:** Opens weekly update PRs for `npm` (`/frontend`), `pip` (`/backend`), and `github-actions` ([dependabot.yml](.github/dependabot.yml)).

---

## Deployment

The frontend and backend are deployed as **two separate Vercel projects**:
1. **Frontend Project** (`frontend/`): Standard Vite static build with `VITE_API_URL` pointing to the backend Vercel URL.
2. **Backend Project** (`backend/`): Deployed via `backend/vercel.json` as a Vercel Python serverless function (may experience cold starts on idle; configured with sequential Groq -> Gemini timeouts fitting within Vercel's default function limit).

---

## Analytics

Google Analytics (`G-LN93QXZVTT`) is loaded **deferred** after the `load` event and an idle moment (`requestIdleCallback`) or first user interaction, so it never blocks first render. At a high level, it collects standard page-view counts, referral sources, and aggregated device/browser metrics. To remove analytics completely, delete the deferred `gtag` script block near the bottom of `frontend/index.html`.

---

## License

This project is licensed under the [MIT License](LICENSE).
