import bcrypt from 'bcryptjs';
import { env } from '../config/env';
import { connectDatabase, disconnectDatabase } from '../config/db';
import { User } from '../models/User';
import { Mentor } from '../models/Mentor';
import { Intern } from '../models/Intern';
import { Setting } from '../models/Setting';

async function seedLocalTestAccounts(): Promise<void> {
  if (env.nodeEnv === 'production') {
    throw new Error('Test account seeding is disabled in production.');
  }

  await connectDatabase();

  await Setting.findOneAndUpdate(
    { key: 'platform' },
    { $setOnInsert: { key: 'platform' } },
    { upsert: true, new: true }
  );

  // 1. Super Admin
  let adminUser = await User.findOne({ email: env.adminEmail.toLowerCase() });
  if (!adminUser) {
    adminUser = await User.create({
      name: 'Platform Super Admin',
      email: env.adminEmail.toLowerCase(),
      passwordHash: await bcrypt.hash(env.adminInitialPassword || 'AdminTest@2026', 12),
      role: 'SUPER_ADMIN',
      isActive: true,
    });
  }

  // 2. Test Mentor
  const mentorEmail = 'mentor.test@elitedigitalsolutions.co.in';
  let mentorUser = await User.findOne({ email: mentorEmail });
  if (!mentorUser) {
    mentorUser = await User.create({
      name: 'Test Technical Mentor',
      email: mentorEmail,
      passwordHash: await bcrypt.hash('MentorTest@2026', 12),
      role: 'MENTOR',
      isActive: true,
      createdBy: adminUser._id,
    });
  }

  let mentorProfile = await Mentor.findOne({ userId: mentorUser._id });
  if (!mentorProfile) {
    mentorProfile = await Mentor.create({
      userId: mentorUser._id,
      designation: 'Lead Software Engineer',
      department: 'Engineering',
      specializations: ['Full Stack Development', 'React', 'Node.js'],
      maxInterns: 25,
      isActive: true,
      createdBy: adminUser._id,
    });
  }

  // 3. Test Student Intern
  const studentEmail = 'student.test@elitedigitalsolutions.co.in';
  let studentUser = await User.findOne({ email: studentEmail });
  if (!studentUser) {
    studentUser = await User.create({
      name: 'Test Intern Account',
      email: studentEmail,
      passwordHash: await bcrypt.hash('StudentTest@2026', 12),
      role: 'STUDENT',
      isActive: true,
      createdBy: adminUser._id,
    });
  }

  const existingIntern = await Intern.findOne({ userId: studentUser._id });
  if (!existingIntern) {
    await Intern.create({
      userId: studentUser._id,
      internCode: 'EDS-INT-2026-0001',
      phone: '+91-9000000000',
      college: 'Local Test University',
      department: 'Computer Science',
      degree: 'B.Tech',
      graduationYear: 2026,
      internshipRole: 'Full Stack Developer Intern',
      technologyDomain: 'Full Stack Development',
      mode: 'Remote',
      startDate: new Date('2026-12-01'),
      endDate: new Date('2027-02-28'),
      durationLabel: '12 Weeks',
      mentorId: mentorProfile._id,
      status: 'Active',
    });
  }

  console.log('Seeded local test accounts for SUPER_ADMIN, MENTOR, and STUDENT.');
  await disconnectDatabase();
}

seedLocalTestAccounts().catch((err) => {
  console.error('Failed to seed local test accounts:', err);
  process.exit(1);
});
