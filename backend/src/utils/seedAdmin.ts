import bcrypt from 'bcryptjs';
import { env } from '../config/env';
import { connectDatabase, disconnectDatabase } from '../config/db';
import { User } from '../models/User';
import { Setting } from '../models/Setting';

async function seedAdmin(): Promise<void> {
  if (!env.adminInitialPassword || env.adminInitialPassword.length < 8) {
    throw new Error(
      'Set ADMIN_INITIAL_PASSWORD (min 8 chars) in backend/.env before running seed.'
    );
  }

  await connectDatabase();

  await Setting.findOneAndUpdate(
    { key: 'platform' },
    { $setOnInsert: { key: 'platform' } },
    { upsert: true, new: true }
  );

  const existing = await User.findOne({ email: env.adminEmail.toLowerCase() });
  if (existing) {
    console.log(`Super Admin already exists: ${existing.email}`);
  } else {
    const passwordHash = await bcrypt.hash(env.adminInitialPassword, 12);
    await User.create({
      name: 'Platform Super Admin',
      email: env.adminEmail.toLowerCase(),
      passwordHash,
      role: 'SUPER_ADMIN',
      isActive: true,
    });
    console.log(`Created initial SUPER_ADMIN account: ${env.adminEmail.toLowerCase()}`);
  }

  await disconnectDatabase();
}

seedAdmin().catch((err) => {
  console.error('Seed error:', err.message);
  process.exit(1);
});
