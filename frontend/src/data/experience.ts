export interface Experience {
  id: string;
  company: string;
  role: string;
  startMonth: string;
  endMonth: string;
  ongoing: boolean;
  bullets: string[];
}

export function formatExperiencePeriod(exp: Pick<Experience, 'startMonth' | 'endMonth' | 'ongoing'>): string {
  return `${exp.startMonth} – ${exp.ongoing ? 'Present' : exp.endMonth}`;
}

export const experienceData: Experience[] = [
  {
    id: "1",
    company: "Kavyalok (kavyalok.in)",
    role: "Co-Founder & UI/UX Designer",
    startMonth: "Oct 2025",
    endMonth: "Present",
    ongoing: true,
    bullets: [
      "Leading product design and user experience strategy for kavyalok.in, focusing on intuitive, accessible interfaces across devices.",
      "Created wireframes, user flows, interactive prototypes, and a cohesive design system in Figma."
    ]
  },
  {
    id: "3",
    company: "1M1B (One Million One Billion)",
    role: "Applied AI Intern",
    startMonth: "Jun 2026",
    endMonth: "Aug 2026",
    ongoing: false,
    bullets: [
      "Completed the 1M1B Green Skills & Applied AI Internship, building SmartAQI for block-level air quality monitoring, validation, and 24-hour forecasting across Indian cities.",
      "Built a FastAPI backend with slowapi rate limiting, Pydantic settings, SQLAlchemy/Alembic (SQLite/PostgreSQL), and a Haversine neighbor-consistency spatial outlier filter over a simulated sensor grid.",
      "Trained an XGBoost regressor for 24-hour AQI forecasting and integrated a Telegram alert bot, WebSocket live feed, and React + Leaflet + Chart.js dashboard."
    ]
  },
  {
    id: "2",
    company: "KavyaRang Society",
    role: "Head of Social Media",
    startMonth: "Feb 2024",
    endMonth: "Apr 2026",
    ongoing: false,
    bullets: [
      "Directed social media strategy and digital collaboration across 4 departments.",
      "Oversaw content scheduling, digital marketing budgets, and analytics tracking, driving a 23% growth in event attendance."
    ]
  }
];
