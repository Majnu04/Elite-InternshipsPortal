import { NextFunction, Request, Response } from 'express';
import { IUser, User, UserRole } from '../models/User';
import { Intern, IIntern } from '../models/Intern';
import { Mentor, IMentor } from '../models/Mentor';
import { verifyAccessToken } from '../utils/jwt';
import { AppError } from '../utils/errors';

declare global {
  namespace Express {
    interface Request {
      user?: IUser;
      internProfile?: IIntern | null;
      mentorProfile?: IMentor | null;
    }
  }
}

function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  if (req.cookies?.accessToken) {
    return req.cookies.accessToken;
  }
  return null;
}

export async function authenticate(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      return next(new AppError(401, 'Authentication required', 'UNAUTHORIZED'));
    }

    let decoded;
    try {
      decoded = verifyAccessToken(token);
    } catch {
      return next(new AppError(401, 'Invalid or expired session token', 'TOKEN_INVALID'));
    }

    const [user, internProfile, mentorProfile] = await Promise.all([
      User.findById(decoded.sub).select('-passwordHash -resetPasswordTokenHash').lean() as Promise<IUser | null>,
      decoded.role === 'STUDENT'
        ? (Intern.findOne({ userId: decoded.sub }).lean() as Promise<IIntern | null>)
        : Promise.resolve(null),
      decoded.role === 'MENTOR'
        ? (Mentor.findOne({ userId: decoded.sub }).lean() as Promise<IMentor | null>)
        : Promise.resolve(null),
    ]);

    if (!user) {
      return next(new AppError(401, 'Account not found', 'UNAUTHORIZED'));
    }

    if (!user.isActive) {
      return next(
        new AppError(403, 'Account has been deactivated. Contact administrator.', 'ACCOUNT_INACTIVE')
      );
    }

    req.user = user;
    if (user.role === 'STUDENT') {
      req.internProfile = internProfile;
    } else if (user.role === 'MENTOR') {
      req.mentorProfile = mentorProfile;
    }

    next();
  } catch (err) {
    next(err);
  }
}

export function authorizeRoles(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError(401, 'Authentication required', 'UNAUTHORIZED'));
    }
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError(403, 'You do not have permission to perform this action', 'FORBIDDEN')
      );
    }
    next();
  };
}

export const ADMIN_ROLES: UserRole[] = ['SUPER_ADMIN', 'ADMIN'];
export const STAFF_ROLES: UserRole[] = ['SUPER_ADMIN', 'ADMIN', 'MENTOR'];
