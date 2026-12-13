export const EXAMS = ["UPSC", "SSC", "Railway", "Banking", "State PSC", "Defence", "Other"] as const;

export const SUBJECTS = [
  "History",
  "Geography",
  "Polity",
  "Economy",
  "General Science",
  "Environment",
  "Art & Culture",
  "Current Affairs",
  "Static GK",
  "Quantitative Aptitude",
  "Reasoning",
  "English",
  "Hindi",
  "Computer",
  "Banking Awareness",
  "Comprehension",
  "Other",
] as const;

export const DIFFICULTIES = ["basic", "intermediate", "advanced"] as const;

export type Subject = (typeof SUBJECTS)[number];
export type Difficulty = (typeof DIFFICULTIES)[number];

export const SUBJECT_GROUPS: Record<string, Subject[]> = {
  "General Studies": ["History", "Geography", "Polity", "Economy", "General Science", "Environment", "Art & Culture"],
  "General Awareness": ["Current Affairs", "Static GK", "Banking Awareness"],
  "Aptitude & Reasoning": ["Quantitative Aptitude", "Reasoning", "Comprehension"],
  Language: ["English", "Hindi"],
  Technical: ["Computer"],
  Other: ["Other"],
};

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  basic: "Basic",
  intermediate: "Intermediate",
  advanced: "Advanced",
};
