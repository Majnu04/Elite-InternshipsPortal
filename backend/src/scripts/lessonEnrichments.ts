import { CORE_LESSON_ENRICHMENTS } from './lessonEnrichmentsCore';
import { EXTENDED_LESSON_ENRICHMENTS } from './lessonEnrichmentsExtended';

export interface LessonEnrichment {
  videoUrl: string;
  plainEnglishSummary: string;
  keyTakeaways: string[];
  codeExample?: {
    title: string;
    language: string;
    code: string;
    explanation: string;
  };
  practiceTask: string;
}

const ALL_LESSON_ENRICHMENTS: Record<string, LessonEnrichment> = {
  ...CORE_LESSON_ENRICHMENTS,
  ...EXTENDED_LESSON_ENRICHMENTS,
};

const FALLBACK_BY_CATEGORY: Record<string, LessonEnrichment> = {
  'Full Stack Web Development': {
    videoUrl: 'https://www.youtube.com/watch?v=bMknfKXIFA8',
    plainEnglishSummary:
      'Every full-stack web feature connects three clear layers: what the user clicks in React, how Express validates & enforces permissions, and how MongoDB stores records safely.',
    keyTakeaways: [
      'Break UI into small typed React components handling loading, empty, and error states.',
      'Enforce validation and authorization on backend Express APIs—never frontend alone.',
      'Verify full persistence end-to-end before submitting.',
    ],
    practiceTask: 'Walk through the data flow from browser click -> API route -> database record on paper.',
  },
  'Data Engineering': {
    videoUrl: 'https://www.youtube.com/watch?v=r-uOLxNrNk8',
    plainEnglishSummary:
      'Reliable data pipelines treat raw data carefully, enforce automated quality checks, and organize analytics cleanly into Bronze, Silver, and Gold tables.',
    keyTakeaways: [
      'Keep raw ingestion idempotent so re-runs never produce duplicate records.',
      'Separate raw, cleaned, and executive summary layers cleanly.',
      'Use SQL window functions and partitioning for fast readable analytics.',
    ],
    practiceTask: 'Write 3 data quality assertions checking nulls, uniqueness, and valid ranges on a sample CSV.',
  },
  'Cloud Engineering': {
    videoUrl: 'https://www.youtube.com/watch?v=3c-iBn73dDE',
    plainEnglishSummary:
      'Modern cloud infrastructure replaces manual server setup with repeatable containers, declarative IaC files, automated CI/CD checks, and least-privilege network isolation.',
    keyTakeaways: [
      'Containerize apps cleanly with non-root runtime stages.',
      'Automate build and test checks in CI before deployment.',
      'Keep databases inside private networks and secrets outside Git.',
    ],
    practiceTask: 'Inspect your project Dockerfile or deployment config for hardcoded secrets and build optimizations.',
  },
};

export function getLessonEnrichment(
  courseCode: string,
  lessonTitle: string,
  category: string
): LessonEnrichment {
  const exact = ALL_LESSON_ENRICHMENTS[`${courseCode}::${lessonTitle}`];
  if (exact) return exact;

  const fallback = FALLBACK_BY_CATEGORY[category];
  if (fallback) return fallback;

  return {
    videoUrl: 'https://www.youtube.com/watch?v=RGOj5yH7evk',
    plainEnglishSummary:
      'Focus on understanding why this engineering concept exists before memorizing syntax: identify the problem it solves, inspect the worked steps, and apply it immediately in a small local exercise.',
    keyTakeaways: [
      'Read the plain-language objective and watch the guided video walkthrough first.',
      'Write down 2–3 personal study notes in your own words.',
      'Complete the practice exercise and quiz to lock in understanding.',
    ],
    practiceTask: 'Summarize this lesson in 3 clear sentences using a real-world project example.',
  };
}
