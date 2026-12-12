import { ICourseTaskBlueprint } from '../models/Course';
import { IQuizQuestion } from '../models/Lesson';
import { SOFTWARE_TRACK_COURSES } from './tracksSoftware';
import { AI_DATA_TRACK_COURSES } from './tracksAiData';
import { CLOUD_SECURITY_DESIGN_COURSES } from './tracksCloudSecurityDesign';

export interface LessonSeed {
  title: string;
  summary: string;
  durationMinutes: number;
  videoUrl?: string;
  plainEnglishSummary?: string;
  keyTakeaways?: string[];
  codeExample?: {
    title: string;
    language: string;
    code: string;
    explanation: string;
  };
  practiceTask?: string;
  content: string;
  resources: { label: string; url: string; type: 'Link' | 'Document' | 'Video' }[];
  quiz: {
    title: string;
    passingScore: number;
    questions: IQuizQuestion[];
  };
}

export interface ModuleSeed {
  title: string;
  weekLabel: string;
  description: string;
  outcomes: string[];
  lessons: LessonSeed[];
}

export interface CourseSeed {
  code: string;
  title: string;
  category: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedHours: number;
  durationWeeks: number;
  internshipPeriodLabel: string;
  targetDomains: string[];
  description: string;
  objectives: string[];
  taskBlueprints: ICourseTaskBlueprint[];
  modules: ModuleSeed[];
}

export const OFFICIAL_DOMAIN_COURSES: CourseSeed[] = [
  ...SOFTWARE_TRACK_COURSES,
  ...AI_DATA_TRACK_COURSES,
  ...CLOUD_SECURITY_DESIGN_COURSES,
];
