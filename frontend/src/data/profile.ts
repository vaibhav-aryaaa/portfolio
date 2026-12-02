export interface EducationInfo {
  degree: string;
  institution: string;
  graduation: string;
  cgpa: string;
}

export interface PublicationInfo {
  title: string;
  venue: string;
  volumeIssue: string;
  year: string;
  authors: string;
  url: string;
}

export interface ProfileInfo {
  name: string;
  role: string;
  location: string;
  greeting: string;
  bio: string;
  highlights: string[];
  education: EducationInfo;
  publication: PublicationInfo;
}

export const profileData: ProfileInfo = {
  name: "Vaibhav Arya",
  role: "AI Engineer",
  location: "Delhi NCR, India",
  greeting: "Hey 👋",
  bio: "I'm Vaibhav, an AI Engineer building LLM applications, multi-agent systems, and applied ML products with FastAPI and React.",
  highlights: ["Machine Learning", "FastAPI", "React"],
  education: {
    degree: "B.Tech in AI & Machine Learning",
    institution: "Vivekananda Institute of Professional Studies (VIPS), Delhi",
    graduation: "Graduating June 2027",
    cgpa: "8.2"
  },
  publication: {
    title: "Comparative Analysis of Machine Learning Models for Earthquake Prediction",
    venue: "International Journal of Sustainable Development Through AI, ML and IoT",
    volumeIssue: "Vol. 4, Issue 1",
    year: "2025",
    authors: "Ayushi Vats, Kanveer Madan, Vaibhav Arya, Dr. Deepika Bhatia",
    url: "https://ijsdai.com/index.php/IJSDAI/article/view/87"
  }
};
