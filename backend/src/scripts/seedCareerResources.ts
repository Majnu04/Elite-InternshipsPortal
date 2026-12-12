import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../config/db';
import { CareerResource } from '../models/CareerResource';
import { User } from '../models/User';
import { CAREER_RESOURCES } from './careerResources';

const DEFAULT_CATEGORY_META: Record<
  string,
  {
    estimatedMinutes: number;
    difficulty: 'Starter' | 'Intermediate' | 'Advanced';
    actionChecklist: string[];
    templateText?: string;
  }
> = {
  'Resume Preparation': {
    estimatedMinutes: 15,
    difficulty: 'Starter',
    actionChecklist: [
      'Ensure single-column layout fits cleanly on 1 page',
      'Rewrite at least 3 project bullets using Action Verb + Stack + Metric',
      'Verify GitHub, LinkedIn, and live demo URLs all click through',
      'Export PDF named Firstname_Lastname_Resume.pdf',
    ],
    templateText:
      '[Action Verb] [Feature / System] using [Tech Stack], reducing/improving [Measurable Outcome] by [X% / Y ms] across [Scope].',
  },
  'LinkedIn Improvement': {
    estimatedMinutes: 12,
    difficulty: 'Starter',
    actionChecklist: [
      'Update Headline using Target Role | Top 3 Skills | Domain Proof formula',
      'Rewrite About section in 3 concise paragraphs with live portfolio links',
      'Claim custom LinkedIn URL and pin top 2 project demos in Featured',
    ],
    templateText:
      'Aspiring [Role] | [Skill 1] · [Skill 2] · [Skill 3] | Building production projects at Elite Digital Solutions',
  },
  'Interview Preparation': {
    estimatedMinutes: 20,
    difficulty: 'Intermediate',
    actionChecklist: [
      'Prepare a crisp 60-second self-introduction tailored to your track',
      'Draft 3 STAR stories covering ownership, debugging, and teamwork',
      'Practice speaking aloud through your top capstone architecture',
    ],
  },
  'Technical Questions': {
    estimatedMinutes: 25,
    difficulty: 'Intermediate',
    actionChecklist: [
      'Review core data structures, REST status codes, and database indexing',
      'Explain one security or performance trade-off from your own project',
      'Solve 2 medium domain questions aloud focusing on clarity first',
    ],
  },
  'HR Interview': {
    estimatedMinutes: 15,
    difficulty: 'Starter',
    actionChecklist: [
      'Draft genuine answer for "Why Elite Digital Solutions / this domain?"',
      'Prepare a constructive strength + real growth-area example',
      'List 3 thoughtful questions to ask the interviewer at the end',
    ],
  },
  'Communication Skills': {
    estimatedMinutes: 12,
    difficulty: 'Starter',
    actionChecklist: [
      'Practice summarizing blockers cleanly using Context -> Attempted -> Next Step',
      'Write a crisp end-of-day progress update under 5 bullets',
    ],
    templateText:
      'Update: Completed [Task]. Verified [Test/Check]. Next: Starting [Next Step]. Blocker: [None / Need review on X].',
  },
  'Soft Skills': {
    estimatedMinutes: 12,
    difficulty: 'Starter',
    actionChecklist: [
      'Audit PR/task turnaround reliability and mentor feedback responses',
      'Document assumptions upfront before starting complex features',
    ],
  },
  'Career Roadmaps': {
    estimatedMinutes: 18,
    difficulty: 'Intermediate',
    actionChecklist: [
      'Identify 2 skill gaps between your current stack and target job descriptions',
      'Schedule weekly milestone checkpoints inside your internship period',
    ],
  },
  'Job Preparation': {
    estimatedMinutes: 20,
    difficulty: 'Intermediate',
    actionChecklist: [
      'Shortlist 15 target roles matching your actual projects and skills',
      'Send 3 personalized alumni/engineering outreach messages this week',
      'Track applications, status dates, and follow-ups cleanly',
    ],
    templateText:
      'Hi [Name], I am completing my [Domain] internship at Elite Digital Solutions where I built [Project/Outcome]. I noticed [Team/Role] at [Company] and would value 2 minutes of your perspective on what skills helped you early in your career.',
  },
  'Mentorship Announcements': {
    estimatedMinutes: 8,
    difficulty: 'Starter',
    actionChecklist: [
      'Read announcement dates and checklist requirements carefully',
      'Sync milestones with your assigned mentor ahead of deadline',
    ],
  },
};

export async function runSeedCareerResources(ownerUserId?: mongoose.Types.ObjectId) {
  if (mongoose.connection.readyState === 0) {
    await connectDatabase();
  }

  let resolvedOwnerId = ownerUserId;
  if (!resolvedOwnerId) {
    const adminUser =
      (await User.findOne({ role: 'SUPER_ADMIN', isActive: true })) ||
      (await User.findOne({ role: 'ADMIN', isActive: true }));
    if (!adminUser) {
      throw new Error('No SUPER_ADMIN or ADMIN user found to own career resources.');
    }
    resolvedOwnerId = adminUser._id;
  }

  const summary: Array<{
    title: string;
    category: string;
    updated: boolean;
  }> = [];

  for (const seed of CAREER_RESOURCES) {
    const meta = DEFAULT_CATEGORY_META[seed.category] || {
      estimatedMinutes: 12,
      difficulty: 'Starter' as const,
      actionChecklist: [],
    };
    const existing = await CareerResource.findOne({
      title: seed.title,
      category: seed.category,
    });

    const payload = {
      summary: seed.summary,
      content: seed.content,
      externalUrl: seed.externalUrl,
      targetDomain: seed.targetDomain,
      estimatedMinutes: meta.estimatedMinutes,
      difficulty: meta.difficulty,
      actionChecklist: meta.actionChecklist,
      templateText: meta.templateText || '',
      isPublished: true,
      publishedBy: resolvedOwnerId,
    };

    if (existing) {
      existing.set(payload);
      await existing.save();
    } else {
      await CareerResource.create({
        title: seed.title,
        category: seed.category,
        ...payload,
      });
    }

    summary.push({
      title: seed.title,
      category: seed.category,
      updated: Boolean(existing),
    });
  }

  return {
    resourcesSeeded: summary.length,
    resources: summary,
  };
}

if (require.main === module) {
  runSeedCareerResources()
    .then(async (result) => {
      console.log(JSON.stringify(result, null, 2));
      await disconnectDatabase();
      process.exit(0);
    })
    .catch(async (error) => {
      console.error('Failed to seed career resources:', error);
      await disconnectDatabase();
      process.exit(1);
    });
}
