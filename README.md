# AI Portfolio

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
├── README.md
├── scripts/
│   └── check_consistency.py     # Validates consistency between frontend data and KB
├── backend/
│   ├── main.py                  # FastAPI server, Groq->Gemini failover, rate limiter, CORS
│   ├── knowledge_base.md        # Markdown knowledge base (grounded facts)
│   ├── requirements.txt         # Production Python dependencies
│   ├── requirements-dev.txt     # Test dependencies (pytest, httpx)
│   ├── pytest.ini
│   ├── vercel.json              # Vercel Python serverless function config
│   └── tests/
│       ├── conftest.py          # Rate limiter reset fixture
│       ├── test_chat.py         # Backend API, failover, validation, and prompt tests
│       └── test_consistency.py  # Pytest wrapper for scripts/check_consistency.py
└── frontend/
    ├── index.html               # Critical hero HTML/CSS and pre-mount theme script
    ├── package.json
    ├── public/
    │   └── assets/
    │       ├── me/              # Profile picture
    │       ├── memoji/          # Memoji AVIF/WebP/PNG assets
    │       ├── projects/        # Project thumbnails and screenshots
    │       └── screenshots/     # README UI screenshots
    └── src/
        ├── App.tsx              # Main React layout, routing, markdown, and chat core
        ├── components/          # AnimatedPlaceholderInput, ExperienceTimeline, FluidCursor, ProjectImage, ProjectModal, ProjectsCarousel
        ├── data/                # contact.ts, experience.ts, placeholders.ts, profile.ts, projects.ts, skills.ts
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
| `GEMINI_MODEL` | No | `gemini-3.1-flash-lite` | Gemini model identifier |
| `GROQ_TIMEOUT` | No | `10.0` | Groq request timeout in seconds |
| `GEMINI_TIMEOUT_MS` | No | `15000` | Gemini request timeout in milliseconds |
| `GROQ_MAX_TOKENS` | No | `1200` | Max tokens for Groq completions |
| `ALLOWED_ORIGINS` | No | `https://vaibhavarya.is-a.dev,http://localhost:5173` | Comma-separated CORS allowed origins |

### Frontend (`frontend/.env`)
| Variable | Required | Description |
| :--- | :---: | :--- |
| `VITE_API_URL` | Yes (production) | Base URL of the deployed FastAPI backend (e.g., `https://your-backend.vercel.app`) |

---

## Getting Started & Tests

### Prerequisites
- **Node.js**: v18.0 or higher
- **Python**: v3.10 or higher
- **API Keys**: `GROQ_API_KEY` and/or `GEMINI_API_KEY`

### 1. Backend Setup & Tests
```bash
cd backend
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

## Deployment

The frontend and backend are deployed as **two separate Vercel projects**:
1. **Frontend Project** (`frontend/`): Standard Vite static build with `VITE_API_URL` pointing to the backend Vercel URL.
2. **Backend Project** (`backend/`): Deployed via `backend/vercel.json` as a Vercel Python serverless function (may experience cold starts on idle; configured with sequential Groq -> Gemini timeouts fitting within Vercel's default function limit).

---

## Analytics

Google Analytics (`G-LN93QXZVTT`) is loaded **deferred** after the `load` event and an idle moment (`requestIdleCallback`) or first user interaction, so it never blocks first render. At a high level, it collects standard page-view counts, referral sources, and aggregated device/browser metrics. To remove analytics completely, delete the deferred `gtag` script block near the bottom of `frontend/index.html`.
