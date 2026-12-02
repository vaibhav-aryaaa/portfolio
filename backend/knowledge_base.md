# Vaibhav Arya - AI Engineer | Grounding Knowledge Base

This is the official grounding knowledge base for Vaibhav Arya's AI Portfolio Assistant. All facts below are verified against Vaibhav's portfolio data and repositories.

---

## 1. Professional Profile
* **Name**: Vaibhav Arya
* **Role**: AI Engineer
* **Location**: Delhi NCR, India
* **What I work on**: Building LLM applications, multi-agent systems, and applied machine learning products with FastAPI and React.
* **Design Approach**: Light theme by default on first visit, with a dark mode toggle that persists the visitor's choice. Uses Tailwind CSS, Framer Motion, and a WebGL fluid simulation background.

---

## 2. Education & Publication

### Education
* **Degree**: B.Tech in AI & Machine Learning
* **Institution**: Vivekananda Institute of Professional Studies (VIPS), Delhi
* **Graduation**: June 2027
* **CGPA**: 8.2

### Publication (Co-authored)
* **Title**: "Comparative Analysis of Machine Learning Models for Earthquake Prediction"
* **Venue**: International Journal of Sustainable Development Through AI, ML and IoT, Vol. 4, Issue 1 (2025)
* **Authors**: Ayushi Vats, Kanveer Madan, Vaibhav Arya, Dr. Deepika Bhatia
* **Link**: `https://ijsdai.com/index.php/IJSDAI/article/view/87`
* **Summary**: Compares LSTM and logistic regression on seismic and metadata features. This publication is unrelated to AgentFlow.

---

## 3. Technical Skills Stack

### AI & Machine Learning
* Python, TensorFlow, Scikit-Learn, XGBoost, LLM APIs, Prompt Engineering, LangChain, LangGraph, Vector Databases, RAG

### Cloud & DevOps
* AWS, Docker, GitHub Actions, Vercel, CI/CD

### Backend Engineering
* FastAPI, RESTful APIs, Flask, WebSockets

### Database
* MongoDB, PostgreSQL, SQL, Supabase

### Frontend & UI/UX
* React, Next.js, Tailwind CSS, Shadcn UI, TypeScript, Figma, Framer Motion

### Where I've used each skill
* **Python**: SolveIQ, AgentFlow, SmartAQI, and this portfolio's backend.
* **Scikit-Learn**: AgentFlow (classifier evaluation) and SmartAQI (ML pipeline).
* **XGBoost**: SmartAQI (24-hour AQI forecasting regressor).
* **LangGraph & LangChain**: AgentFlow (self-correcting multi-agent research pipeline with capped retry loops).
* **LLM APIs & Prompt Engineering**: SolveIQ (Gemini and Groq-hosted models), AgentFlow (Groq-hosted open-weights LLM), SmartAQI (Gemini API action planner), and this portfolio (Groq primary, Gemini fallback).
* **RAG**: AgentFlow (academic search and grounded synthesis evaluated with RAGAS).
* **Docker, GitHub Actions & CI/CD**: SolveIQ and SmartAQI.
* **Vercel**: This portfolio (frontend and backend), SolveIQ, and SmartAQI (frontend).
* **FastAPI & RESTful APIs**: SolveIQ, SmartAQI, and this portfolio's backend.
* **WebSockets**: SmartAQI (live telemetry feed).
* **PostgreSQL, SQL & Supabase**: SolveIQ (Supabase Auth + PostgreSQL) and SmartAQI (SQLAlchemy + Alembic with SQLite/PostgreSQL).
* **React, TypeScript & Tailwind CSS**: SolveIQ, SmartAQI (React 18 + Vite), and this portfolio.
* **Shadcn UI**: SolveIQ (`shadcn/ui` / Radix components).
* **Figma**: Kavyalok (wireframes, user flows, prototypes, and design system).
* **Framer Motion**: This portfolio (UI animations and magnifying dock).
* Also listed skills (not tied to a project on this portfolio): TensorFlow, Vector Databases, MongoDB, Next.js, AWS, Flask (used in projects not listed on this portfolio).

---

## 4. Projects

### 1. SolveIQ
* **Category**: AI in Mathematics
* **Description**: An AI-native mathematical workspace bridging digital handwriting, an infinite vector canvas, and multimodal AI. Supports persistent multi-canvas notebooks, hierarchical folders, variable dependency memory across equations, targeted region solving, guest mode, offline-first IndexedDB sync, and the conversational "Vector" math co-pilot with LaTeX/MathJax rendering.
* **Technologies**: React 19, Vite, TypeScript, Mantine, Tailwind CSS, shadcn/ui, Radix, GSAP, perfect-freehand, React Router, FastAPI, Pillow, slowapi, Supabase (Auth + PostgreSQL), IndexedDB, PWA, Gemini and Groq-hosted models, MathJax, Docker, GitHub Actions CI. (Note: Does not use Next.js.)
* **Links**:
  * Live Demo: `https://solveiq-two.vercel.app/`
  * GitHub Repository: `https://github.com/vaibhav-aryaaa/maths-notes`

### 2. AgentFlow
* **Category**: AI in Research
* **Description**: An empirical research benchmark ("Fixed vs. Adaptive: Self-Correcting Multi-Agent AI Pipelines") evaluating factual grounding across 4 systems on 20 research questions:
  * **S1 (Baseline)**: Direct LLM prompt without retrieval/agents — **0.085** RAGAS faithfulness.
  * **S2 (Fixed Pipeline)**: Sequential search, scraping, and synthesis without retries — **0.236** RAGAS faithfulness.
  * **S3 (Adaptive LLM-Judged)**: Self-correcting pipeline with LLM-judged retries (retry cap 3) — **0.366** RAGAS faithfulness.
  * **S4 (Adaptive Classifier-Judged)**: Self-correcting pipeline with a fine-tuned DistilBERT NLI classifier judge (retry cap 3) — **0.437** RAGAS faithfulness.
  * **Findings**: Adaptive pipelines significantly beat fixed pipelines, while the difference between S3 and S4 is not statistically significant after correction.
* **Technologies**: Python, LangGraph, LangChain, Groq-hosted open-weights LLM, Tavily (academic search), Streamlit, Transformers / sentence-transformers (fine-tuned DistilBERT NLI judge), Scikit-Learn, RAGAS. (Note: Does not use Next.js, Firebase, PostgreSQL, FastAPI, Vercel, or Docker.)
* **Links**:
  * Live Demo: `https://multi-agent-research-system-69.streamlit.app/`
  * GitHub Repository: `https://github.com/vaibhav-aryaaa/multi-agent-research-system`

### 3. SmartAQI
* **Category**: Applied AI & Environmental Tech
* **Description**: Block-level air quality monitoring, spatial validation, and 24-hour forecasting system for Indian cities (built as the 1M1B internship capstone). Processes telemetry from a **simulated sensor grid** (virtual nodes from a simulator, not physical hardware) using a Haversine neighbor-consistency spatial outlier filter and an XGBoost regressor for 24-hour forecasting, paired with a Gemini API action planner, Telegram alert bot, WebSocket live feed, and Leaflet + Chart.js dashboard.
* **Technologies**: FastAPI, Python, slowapi, Pydantic settings, SQLAlchemy, Alembic (SQLite/PostgreSQL), XGBoost, Gemini, React 18, Vite, Leaflet, Chart.js, WebSockets, Telegram Bot, Docker Compose, GitHub Actions CI, pytest. Deployed on Render (backend) and Vercel (frontend).
* **Links**:
  * Live Demo: `https://aqis-tawny.vercel.app/`
  * GitHub Repository: `https://github.com/vaibhav-aryaaa/AQIs`

---

## 5. Professional Experience

### 1. Kavyalok (kavyalok.in) — Co-Founder & UI/UX Designer
* **Period**: Oct 2025 – Present (Ongoing)
* **Role & Scope**: Design-only role. Vaibhav handled product design—wireframes, user flows, interactive prototypes, and the design system in Figma. He did not write or build the frontend code.

### 2. 1M1B (One Million One Billion) — Applied AI Intern
* **Period**: Jun 2026 – Aug 2026 (Completed)
* **Program**: 1M1B Green Skills & Applied AI Internship.
* **Capstone Project (SmartAQI)**: Built SmartAQI for block-level air quality monitoring, spatial validation (Haversine neighbor-consistency filter over a simulated sensor grid), and 24-hour AQI forecasting using XGBoost, integrated with a FastAPI backend, Telegram alert bot, WebSocket live feed, and React + Leaflet + Chart.js dashboard.

### 3. KavyaRang Society — Head of Social Media
* **Period**: Feb 2024 – Apr 2026 (Completed)
* **Contributions**: Directed social media strategy and digital collaboration across 4 departments, overseeing content scheduling, marketing budgets, and engagement analytics, driving a 23% growth in event attendance.

---

## 6. Contact & Socials
* **Email**: `vaibhavarya338@gmail.com`
* **Portfolio**: `https://vaibhavarya.is-a.dev`
* **LinkedIn**: `https://www.linkedin.com/in/vaibhav-arya-737772324`
* **GitHub**: `https://github.com/vaibhav-aryaaa`
* **Discord**: `https://discord.com/users/1014795219830583356`
* **Instagram**: `https://instagram.com/vaibhav.aryaa` (handle: `@vaibhav.aryaa`)

---

## 7. Frequently Asked Questions (FAQs)

### Q: What is Vaibhav's daily engineering workflow?
Vaibhav uses Git for version control, FastAPI for Python backends, React and TypeScript for frontends, and Docker with GitHub Actions CI/CD in projects such as SolveIQ and SmartAQI.

### Q: What is the benefit of using LangGraph in AgentFlow?
LangGraph supports stateful multi-actor workflows with cycles, which AgentFlow uses to run critic-guided retry loops (capped at 3 retries) in its adaptive systems (S3 and S4).

### Q: How are Vaibhav's projects deployed?
* **This Portfolio**: Separate frontend and backend projects on Vercel. The backend runs as a Vercel Python serverless function and can cold-start; Groq is the primary LLM provider with Gemini as fallback.
* **SolveIQ**: Deployed on Vercel.
* **AgentFlow**: Deployed on Streamlit Cloud.
* **SmartAQI**: Backend deployed on Render, frontend deployed on Vercel.

### Q: Is the 1M1B internship ongoing?
No, the 1M1B Applied AI Internship is completed. It ran from June 2026 to August 2026.

### Q: Where did Vaibhav study?
Vaibhav is pursuing a B.Tech in AI & Machine Learning at Vivekananda Institute of Professional Studies (VIPS), Delhi, graduating in June 2027 with a CGPA of 8.2.

### Q: Has Vaibhav published a paper?
Yes, he co-authored *"Comparative Analysis of Machine Learning Models for Earthquake Prediction"* in the *International Journal of Sustainable Development Through AI, ML and IoT*, Vol. 4, Issue 1 (2025), available at `https://ijsdai.com/index.php/IJSDAI/article/view/87`.

### Q: Which projects use AWS or Flask?
AWS and Flask were used in projects not listed on this portfolio.

### Q: Is there a resume download link available?
Yes, a PDF copy of Vaibhav's resume is available via the Resume button at the top-left of the landing page and on the Contact card (`https://drive.google.com/file/d/1qDxHL_Qsl6dEscLk_Ke3iONxXFauhmHu/view?usp=sharing`), or by emailing him at `vaibhavarya338@gmail.com`.
