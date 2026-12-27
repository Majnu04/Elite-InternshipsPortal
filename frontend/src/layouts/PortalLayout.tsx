import React, { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Briefcase,
  CalendarClock,
  CheckSquare,
  ClipboardCheck,
  ClipboardList,
  FileBadge,
  FileText,
  FolderOpen,
  GraduationCap,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  User as UserIcon,
  UserCheck,
  Users,
  X,
  LucideIcon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  end?: boolean;
}

const ADMIN_NAV: NavItem[] = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Applications', to: '/admin/applications', icon: ClipboardList },
  { label: 'Intern Management', to: '/admin/interns', icon: Users },
  { label: 'Internship Programs', to: '/admin/programs', icon: Briefcase },
  { label: 'Internship Batches', to: '/admin/batches', icon: Layers },
  { label: 'Courses', to: '/admin/courses', icon: BookOpen },
  { label: 'Learning Materials', to: '/admin/materials', icon: FolderOpen },
  { label: 'Assignments', to: '/admin/assignments', icon: CheckSquare },
  { label: 'Submissions', to: '/admin/submissions', icon: FileText },
  { label: 'Evaluations', to: '/admin/evaluations', icon: ClipboardCheck },
  { label: 'Mentors', to: '/admin/mentors', icon: UserCheck },
  { label: 'Career Guidance', to: '/admin/career', icon: GraduationCap },
  { label: 'Webinar & Event Manager', to: '/admin/webinars', icon: CalendarClock },
  { label: 'Documents', to: '/admin/documents', icon: FolderOpen },
  { label: 'Offer Letters', to: '/admin/offer-letters', icon: FileBadge },
  { label: 'Certificates', to: '/admin/certificates', icon: Award },
  { label: 'Analytics', to: '/admin/analytics', icon: BarChart3 },
  { label: 'Notifications', to: '/admin/notifications', icon: Bell },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
  { label: 'Audit Logs', to: '/admin/audit-logs', icon: ShieldCheck },
];

const MENTOR_NAV: NavItem[] = [
  { label: 'Dashboard', to: '/mentor', icon: LayoutDashboard, end: true },
  { label: 'Assigned Interns', to: '/mentor/students', icon: Users },
  { label: 'Assignments', to: '/mentor/assignments', icon: CheckSquare },
  { label: 'Submissions & Reviews', to: '/mentor/submissions', icon: ClipboardCheck },
  { label: 'Career Guidance', to: '/mentor/career', icon: GraduationCap },
  { label: 'Notifications', to: '/mentor/notifications', icon: Bell },
  { label: 'Settings', to: '/mentor/settings', icon: Settings },
];

const STUDENT_NAV: NavItem[] = [
  { label: 'Dashboard', to: '/student', icon: LayoutDashboard, end: true },
  { label: 'My Internship', to: '/student/internship', icon: Briefcase },
  { label: 'My Documents', to: '/student/documents', icon: FolderOpen },
  { label: 'Learning & Courses', to: '/student/courses', icon: BookOpen },
  { label: 'Assignments', to: '/student/assignments', icon: CheckSquare },
  { label: 'Submissions', to: '/student/submissions', icon: FileText },
  { label: 'Career Development', to: '/student/career', icon: GraduationCap },
  { label: 'Notifications', to: '/student/notifications', icon: Bell },
  { label: 'Certificates', to: '/student/certificates', icon: Award },
  { label: 'Profile', to: '/student/profile', icon: UserIcon },
  { label: 'Settings', to: '/student/settings', icon: Settings },
];

export const PortalLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const isAdminUser = user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN';

  const { data: notifData } = useQuery({
    queryKey: ['notifications-unread'],
    queryFn: () =>
      apiRequest<{ data: { unreadCount: number } }>('/notifications'),
    staleTime: 60_000,
    refetchInterval: 90_000,
    enabled: Boolean(user),
  });

  const { data: pendingAppsData } = useQuery({
    queryKey: ['admin-applications-count'],
    queryFn: () =>
      apiRequest<{ data: { counts: { pending: number } } }>('/admin/applications?status=Pending&limit=1'),
    staleTime: 60_000,
    refetchInterval: 90_000,
    enabled: isAdminUser,
  });

  const unreadCount = notifData?.data?.unreadCount || 0;
  const pendingAppCount = pendingAppsData?.data?.counts?.pending || 0;

  const navItems =
    user?.role === 'STUDENT'
      ? STUDENT_NAV
      : user?.role === 'MENTOR'
      ? MENTOR_NAV
      : ADMIN_NAV;

  const notifRoute =
    user?.role === 'STUDENT'
      ? '/student/notifications'
      : user?.role === 'MENTOR'
      ? '/mentor/notifications'
      : '/admin/notifications';

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const renderNavContent = () => (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-[#1E293B] px-4 py-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#1E293B] bg-black">
          <img
            src="/logo.png"
            alt="Elite CareerHub by Elite Digital Solutions"
            className="h-10 w-10 object-contain"
          />
        </div>
        <div className="min-w-0">
          <p className="truncate font-heading text-sm font-bold text-white">
            Elite CareerHub
          </p>
          <p className="truncate text-[11px] font-medium text-[#8BB5FF]">
            By Elite Digital Solutions
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Portal Navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isNotif = item.label === 'Notifications';
          const isApplications = item.label === 'Applications';
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'border border-[#2563EB]/40 bg-[#2563EB]/15 text-white'
                    : 'border border-transparent text-[#9CA3AF] hover:bg-[#0F172A] hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-2.5 truncate">
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {isNotif && unreadCount > 0 && (
                <span className="rounded-full bg-[#2563EB] px-2 py-0.5 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
              {isApplications && pendingAppCount > 0 && (
                <span className="rounded-full bg-[#F59E0B] px-2 py-0.5 text-[10px] font-bold text-black">
                  {pendingAppCount}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-[#1E293B] p-3">
        <div className="mb-3 rounded-xl border border-[#1E293B] bg-[#020617] px-3 py-2.5">
          <p className="truncate text-xs font-semibold text-white">{user?.name}</p>
          <p className="truncate text-[11px] text-[#9CA3AF]">{user?.email}</p>
          <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-[#22C55E]">
            {user?.role?.replace('_', ' ')}
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#1E293B] bg-[#020617] px-3 py-2 text-xs font-semibold text-[#C7CED9] transition hover:border-[#EF4444]/50 hover:text-[#F87171]"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen overflow-x-hidden bg-[#020617] text-[#E5E7EB]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#1E293B] bg-[#0B1220] lg:block">
        <div className="sticky top-0 h-screen">{renderNavContent()}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-[85vw] max-w-72 border-r border-[#1E293B] bg-[#0B1220]">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
              className="absolute right-3 top-4 rounded-lg border border-[#1E293B] p-2 text-[#9CA3AF] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
            {renderNavContent()}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-[#1E293B] bg-[#020617]/95 px-3 py-2.5 backdrop-blur-md sm:px-6 sm:py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#1E293B] bg-[#0B1220] text-[#C7CED9] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex min-w-0 items-center gap-2 lg:hidden">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#1E293B] bg-black">
                <img src="/logo.png" alt="Elite CareerHub by Elite Digital Solutions" className="h-7 w-7 object-contain" />
              </div>
              <span className="truncate font-heading text-sm font-bold text-white">
                Elite CareerHub
              </span>
            </div>
            <div className="hidden items-center gap-2 lg:flex">
              <span className="h-2 w-2 rounded-full bg-[#22C55E]" />
              <span className="text-xs font-medium text-[#9CA3AF]">
                Elite CareerHub · Learn. Build. Grow.
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(notifRoute)}
              aria-label="Notifications"
              className="relative rounded-xl border border-[#1E293B] bg-[#0B1220] p-2 text-[#C7CED9] transition hover:border-[#2563EB] hover:text-white"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#2563EB] px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>
            <a
              href="https://www.elitecareerhub.in/"
              target="_blank"
              rel="noreferrer"
              className="hidden rounded-xl border border-[#1E293B] bg-[#0B1220] px-3 py-1.5 text-xs font-medium text-[#8BB5FF] transition hover:border-[#2563EB] sm:inline-block"
            >
              elitecareerhub.in
            </a>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
};
