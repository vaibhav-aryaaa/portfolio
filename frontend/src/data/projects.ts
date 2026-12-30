export interface Project {
  id: string;
  category: string;
  title: string;
  thumbnail: string;
  description: string;
  technologies: string[];
  links: { label: string; url: string }[];
  screenshots: string[];
}

export const projectsData: Project[] = [
  {
    id: "1",
    category: "AI in Mathematics",
    title: "SolveIQ",
    thumbnail: "/assets/projects/solveiq-thumb.jpg",
    description: "An AI-native mathematical workspace bridging digital handwriting, an infinite vector canvas, and multimodal AI. Features a two-tiered solver (fast path with on-demand step-by-step explanations and answer verification), persistent multi-canvas notebooks with folders and read-only share links, variable memory across equations, offline-first IndexedDB sync with Supabase cloud backup, and the conversational 'Vector' math co-pilot with LaTeX/MathJax rendering.",
    technologies: [
      "React 19",
      "Vite",
      "TypeScript",
      "Tailwind CSS",
      "Mantine",
      "shadcn/ui",
      "GSAP",
      "FastAPI",
      "Supabase",
      "PostgreSQL",
      "IndexedDB",
      "Gemini & Groq AI",
      "MathJax",
      "Docker"
    ],
    links: [
      { label: "Live Demo", url: "https://solveiq-two.vercel.app/" },
      { label: "GitHub Repository", url: "https://github.com/vaibhav-aryaaa/maths-notes" }
    ],
    screenshots: [
      "/assets/projects/solveiq-ss1.jpg",
      "/assets/projects/solveiq-ss2.jpg",
      "/assets/projects/solveiq-ss3.jpg"
    ]
  },
  {
    id: "2",
    category: "AI in Research",
    title: "AgentFlow",
    thumbnail: "/assets/projects/agentflow-thumb.jpg",
    description: "An empirical research benchmark ('Fixed vs. Adaptive: Self-Correcting Multi-Agent AI Pipelines') evaluating factual grounding across 4 systems on 20 research questions: S1 baseline (0.085 RAGAS faithfulness), S2 fixed pipeline (0.236), S3 adaptive LLM-judged retries (0.366), and S4 adaptive DistilBERT NLI classifier-judged retries capped at 3 (0.437). Adaptive pipelines significantly outperform fixed, while S3 vs. S4 is not statistically significant after correction.",
    technologies: [
      "Python",
      "LangGraph",
      "LangChain",
      "Groq-hosted LLM",
      "Tavily",
      "Streamlit",
      "Transformers",
      "DistilBERT NLI",
      "Scikit-Learn",
      "RAGAS"
    ],
    links: [
      { label: "Live Demo", url: "https://multi-agent-research-system-69.streamlit.app/" },
      { label: "GitHub Repository", url: "https://github.com/vaibhav-aryaaa/multi-agent-research-system" }
    ],
    screenshots: [
      "/assets/projects/agentflow-ss1.jpg",
      "/assets/projects/agentflow-ss2.jpg"
    ]
  },
  {
    id: "3",
    category: "Applied AI & Environmental Tech",
    title: "SmartAQI",
    thumbnail: "/assets/projects/smartaqi-thumb.jpg",
    description: "Block-level air quality monitoring, spatial validation, and 24-hour forecasting system for Indian cities (1M1B capstone). Processes telemetry from a simulated sensor grid using a Haversine neighbor-consistency outlier filter and an XGBoost regressor, paired with real-time WebSocket updates, Telegram alerts, and a Leaflet + Chart.js dashboard.",
    technologies: [
      "FastAPI",
      "Python",
      "XGBoost",
      "Gemini",
      "SQLAlchemy",
      "Alembic",
      "PostgreSQL",
      "React 18",
      "Vite",
      "Leaflet",
      "Chart.js",
      "WebSockets",
      "Telegram Bot",
      "Docker",
      "GitHub Actions"
    ],
    links: [
      { label: "Live Demo", url: "https://aqis-tawny.vercel.app/" },
      { label: "GitHub Repository", url: "https://github.com/vaibhav-aryaaa/AQIs" }
    ],
    screenshots: [
      "/assets/projects/smartaqi-ss1.jpg",
      "/assets/projects/smartaqi-ss2.jpg"
    ]
  }
];
