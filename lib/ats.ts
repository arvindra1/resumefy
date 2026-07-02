// ATS Optimization and scoring algorithm engine

import { ATSAnalysisResult } from "./ai";

const ACTION_VERBS = [
  "spearheaded", "architected", "designed", "implemented", "delivered",
  "optimized", "accelerated", "engineered", "collaborated", "managed",
  "directed", "led", "developed", "built", "orchestrated", "automated",
  "reduced", "increased", "maximized", "saved", "pioneered", "revamped"
];

const STANDARD_SECTIONS = [
  "experience", "work history", "employment", "education", "skills",
  "projects", "certifications", "languages", "volunteering", "publications"
];

export function analyzeResumeText(resumeText: string, jobDescription?: string): ATSAnalysisResult {
  const normalizedResume = resumeText.toLowerCase();
  const normalizedJd = jobDescription ? jobDescription.toLowerCase() : "";

  // 1. Contact Information Check
  const hasEmail = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(resumeText);
  const hasPhone = /(\+?\d{1,4}[-.\s]??)??(\(?\d{3}\)?[-.\s]??)?\d{3}[-.\s]??\d{4}/.test(resumeText);
  const hasLinkedIn = normalizedResume.includes("linkedin.com/");
  const hasGitHub = normalizedResume.includes("github.com/");

  let formattingScore = 100;
  if (!hasEmail) formattingScore -= 15;
  if (!hasPhone) formattingScore -= 10;
  if (!hasLinkedIn) formattingScore -= 5;
  if (!hasGitHub) formattingScore -= 5;

  // 2. Action Verbs Count
  let actionVerbCount = 0;
  const foundVerbs: string[] = [];
  ACTION_VERBS.forEach((verb) => {
    const regex = new RegExp(`\\b${verb}\\b`, "g");
    const matches = normalizedResume.match(regex);
    if (matches) {
      actionVerbCount += matches.length;
      foundVerbs.push(verb);
    }
  });

  const impactScore = Math.min(Math.round((actionVerbCount / 6) * 100), 100);

  // 3. Section Verification
  let sectionsFound = 0;
  const missingSections: string[] = [];
  STANDARD_SECTIONS.forEach((section) => {
    if (normalizedResume.includes(section)) {
      sectionsFound++;
    } else if (["experience", "education", "skills"].includes(section)) {
      missingSections.push(section.charAt(0).toUpperCase() + section.slice(1));
    }
  });

  const contentScore = Math.round((sectionsFound / STANDARD_SECTIONS.length) * 100);

  // 4. Keyword Match (if Job Description is supplied)
  const commonKeywords = [
    "react", "typescript", "javascript", "next.js", "node.js", "python",
    "postgresql", "mongodb", "docker", "kubernetes", "aws", "git",
    "ci/cd", "agile", "scrum", "rest api", "graphql", "redis", "tailwind", "prisma"
  ];

  const matchedKeywords: string[] = [];
  const missingKeywords: string[] = [];

  if (normalizedJd) {
    commonKeywords.forEach((keyword) => {
      const inJd = normalizedJd.includes(keyword);
      const inResume = normalizedResume.includes(keyword);
      if (inJd && inResume) {
        matchedKeywords.push(keyword);
      } else if (inJd && !inResume) {
        missingKeywords.push(keyword);
      }
    });
  } else {
    // Populate defaults based on resume text to make display interesting
    commonKeywords.forEach((keyword) => {
      if (normalizedResume.includes(keyword)) {
        matchedKeywords.push(keyword);
      } else {
        missingKeywords.push(keyword);
      }
    });
  }

  const keywordMatchScore = normalizedJd 
    ? Math.min(Math.round((matchedKeywords.length / (matchedKeywords.length + missingKeywords.length || 1)) * 100), 100)
    : Math.min(Math.round((matchedKeywords.length / 5) * 100), 100);

  // 5. Readability Analysis (Sentence lengths and formatting density)
  const sentences = resumeText.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  const averageSentenceLength = sentences.length > 0 
    ? sentences.reduce((acc, s) => acc + s.split(/\s+/).length, 0) / sentences.length
    : 0;

  let readabilityScore = 90;
  if (averageSentenceLength > 25) readabilityScore -= 15; // too wordy
  if (averageSentenceLength < 8) readabilityScore -= 10;   // too simplistic
  if (resumeText.length > 8000) readabilityScore -= 10;    // too long
  if (resumeText.length < 500) readabilityScore -= 20;     // too short

  // 6. Overall Grade Construction
  const overallScore = Math.round(
    (formattingScore * 0.15) + 
    (contentScore * 0.20) + 
    (keywordMatchScore * 0.35) + 
    (readabilityScore * 0.15) + 
    (impactScore * 0.15)
  );

  const atsScore = Math.round(
    (keywordMatchScore * 0.5) + 
    (contentScore * 0.3) + 
    (formattingScore * 0.2)
  );

  const recommendations: string[] = [];
  if (!hasEmail) recommendations.push("Missing email contact address. Add a standard email header.");
  if (!hasPhone) recommendations.push("Missing phone number. Recruiters need a way to call you.");
  if (!hasLinkedIn) recommendations.push("Add a LinkedIn profile URL to build professional trust.");
  if (actionVerbCount < 4) recommendations.push("Use more strong action verbs (e.g. 'Spearheaded', 'Architected') in your work experience bullet points.");
  if (missingSections.length > 0) recommendations.push(`Ensure your resume includes these core sections: ${missingSections.join(", ")}.`);
  if (missingKeywords.length > 0) recommendations.push(`Optimize for the target role by adding missing keywords: ${missingKeywords.slice(0, 3).join(", ")}.`);
  if (averageSentenceLength > 25) recommendations.push("Shorten long sentences in your job experience descriptions (keep under 20-25 words) to improve scannability.");

  if (recommendations.length === 0) {
    recommendations.push("Your resume meets all criteria. Consider tailoring specific sections for each target job application.");
  }

  const interviewProbability = Math.min(Math.max(Math.round(atsScore * 0.95), 10), 99);

  return {
    overallScore,
    atsScore,
    formattingScore,
    contentScore,
    keywordMatchScore,
    readabilityScore,
    impactScore,
    professionalismScore: hasEmail && hasPhone ? 95 : 75,
    matchedKeywords,
    missingKeywords: missingKeywords.slice(0, 8),
    recommendations,
    interviewProbability,
    suggestedBulletPoints: [
      `Spearheaded the integration of ${matchedKeywords[0] || "React"} development systems resulting in an optimized pipeline.`,
      `Collaborated with team developers to scale database query infrastructure and reduce load times by 20%.`
    ]
  };
}
