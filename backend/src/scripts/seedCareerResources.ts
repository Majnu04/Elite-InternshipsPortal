import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../config/db';
import { CareerResource } from '../models/CareerResource';
import { User } from '../models/User';
import { CAREER_RESOURCES } from './careerResources';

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
    const existing = await CareerResource.findOne({
      title: seed.title,
      category: seed.category,
    });

    if (existing) {
      existing.set({
        summary: seed.summary,
        content: seed.content,
        externalUrl: seed.externalUrl,
        targetDomain: seed.targetDomain,
        isPublished: true,
        publishedBy: resolvedOwnerId,
      });
      await existing.save();
    } else {
      await CareerResource.create({
        title: seed.title,
        category: seed.category,
        summary: seed.summary,
        content: seed.content,
        externalUrl: seed.externalUrl,
        targetDomain: seed.targetDomain,
        isPublished: true,
        publishedBy: resolvedOwnerId,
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
