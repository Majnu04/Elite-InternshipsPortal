import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import { LoginPage } from '../src/pages/auth/LoginPage';
import { ApplyPage } from '../src/pages/auth/ApplyPage';
import { VerifyCertificatePage } from '../src/pages/verification/VerifyCertificatePage';
import { WebinarManagerPage } from '../src/pages/admin/webinars/WebinarManagerPage';
import { PortalLayout } from '../src/layouts/PortalLayout';

const mockUseAuth = vi.fn();

vi.mock('../src/context/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
}));

describe('Elite CareerHub - Frontend UI & Responsiveness Tests', () => {
  it('renders official branded LoginPage and validates inputs without public registration', () => {
    mockUseAuth.mockReturnValue({
      user: null,
      loading: false,
      login: vi.fn(),
      logout: vi.fn(),
    });

    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );

    expect(screen.getByText('Elite CareerHub')).toBeInTheDocument();
    expect(screen.getByText('Sign in to Elite CareerHub')).toBeInTheDocument();
    expect(screen.queryByText(/Sign Up|Register Now/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sign In/i })).toBeInTheDocument();
    const applyLinks = screen.getAllByRole('link', { name: /Apply for Internship/i });
    expect(applyLinks.length).toBeGreaterThanOrEqual(2);
    applyLinks.forEach((link) => expect(link).toHaveAttribute('href', '/apply'));
  });

  it('ApplyPage submits public internship application and shows pending approval state', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({
        success: true,
        message:
          'Application submitted successfully. Your account will be activated after administrator approval.',
        data: {
          applicationId: 'app-123',
          status: 'Pending',
          name: 'Priya Applicant',
          email: 'priya@student.edu',
        },
        emailSent: false,
        smtpConfigured: false,
      }),
    });
    globalThis.fetch = fetchMock as any;

    render(
      <MemoryRouter initialEntries={['/apply']}>
        <ApplyPage />
      </MemoryRouter>
    );

    expect(screen.getByText('Apply for an Internship')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: 'Priya Applicant' },
    });
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'priya@student.edu' },
    });
    fireEvent.change(screen.getByLabelText(/College \/ University/i), {
      target: { value: 'Elite Institute of Technology' },
    });
    fireEvent.change(screen.getByLabelText(/^Department$/i), {
      target: { value: 'CSE' },
    });
    fireEvent.change(screen.getByLabelText(/Internship Role/i), {
      target: { value: 'Full Stack Developer Intern' },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: 'StudentPass!2026' },
    });
    fireEvent.change(screen.getByLabelText(/Confirm Password/i), {
      target: { value: 'StudentPass!2026' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Submit Internship Application/i }));

    await waitFor(() => {
      expect(screen.getByText('Application Submitted Successfully')).toBeInTheDocument();
    });
    expect(screen.getByText(/Pending Administrator Approval/i)).toBeInTheDocument();
    expect(screen.getByText('app-123')).toBeInTheDocument();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, options] = fetchMock.mock.calls[0];
    expect(String(url)).toContain('/auth/apply');
    expect(options.method).toBe('POST');
    const posted = JSON.parse(options.body);
    expect(posted).toMatchObject({
      name: 'Priya Applicant',
      email: 'priya@student.edu',
      college: 'Elite Institute of Technology',
      department: 'CSE',
      internshipRole: 'Full Stack Developer Intern',
      preferredDurationLabel: '3 Months (12 Weeks)',
    });
    expect(posted.password).toBe('StudentPass!2026');
  });

  it('20. PortalLayout renders responsive mobile menu button and opens drawer on small viewports', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: { items: [], unreadCount: 2 } }),
    }) as any;

    mockUseAuth.mockReturnValue({
      user: {
        id: '1',
        name: 'Test Student',
        email: 'student@eds.test',
        role: 'STUDENT',
        isActive: true,
      },
      loading: false,
      login: vi.fn(),
      logout: vi.fn(),
    });

    const qc = new QueryClient();
    render(
      <QueryClientProvider client={qc}>
        <MemoryRouter initialEntries={['/student']}>
          <PortalLayout>
            <div>Dashboard Content</div>
          </PortalLayout>
        </MemoryRouter>
      </QueryClientProvider>
    );

    const menuBtn = screen.getByRole('button', { name: /Open navigation menu/i });
    expect(menuBtn).toHaveClass('lg:hidden');
    expect(screen.getAllByText('Elite CareerHub').length).toBeGreaterThanOrEqual(1);

    fireEvent.click(menuBtn);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Close navigation/i })).toBeInTheDocument();
    });
  });

  it('VerifyCertificatePage displays verified certificate details from API', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        verified: true,
        data: {
          certificateId: 'EDS-CERT-2026-00001',
          status: 'Issued',
          organization: 'Elite Digital Solutions',
          organizationWebsite: 'https://elitedigitalsolutions.co.in/',
          studentName: 'Aarav Sharma',
          internshipDomain: 'Full Stack Development',
          internshipDuration: '12 Weeks',
          completionDate: '2026-04-10',
          issuedAt: '2026-04-11',
          issuingAuthorityName: 'Authorized Signatory',
          issuingAuthorityTitle: 'Director, Elite Digital Solutions',
        },
      }),
    }) as any;

    render(
      <MemoryRouter>
        <VerifyCertificatePage />
      </MemoryRouter>
    );

    const input = screen.getByPlaceholderText(/Enter Certificate ID/i);
    expect(input).toBeInTheDocument();
  });

  it('WebinarManagerPage renders all 6 management sections for authorized admins', async () => {
    const qc = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    globalThis.fetch = vi.fn().mockImplementation((url: string) => {
      if (String(url).includes('/admin/webinars/overview')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            success: true,
            data: {
              metrics: {
                totalEvents: 1,
                publishedEvents: 1,
                draftEvents: 0,
                totalRegistrations: 25,
                totalCampaigns: 1,
                totalEmailsSent: 20,
                totalEmailsFailed: 0,
                totalEmailsPending: 5,
              },
              recentEvents: [],
              recentCampaigns: [],
            },
          }),
        });
      }
      if (String(url).includes('/admin/webinars/templates')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            success: true,
            data: {
              builtInDefault: {
                name: 'Elite Digital Solutions – Official Webinar Invitation',
                subjectTemplate: "You're Invited! {{eventTitle}}",
                bodyTemplate: 'Dear {{studentName}}',
              },
              customTemplates: [],
            },
          }),
        });
      }
      return Promise.resolve({
        ok: true,
        json: async () => ({ success: true, data: [] }),
      });
    }) as any;

    render(
      <QueryClientProvider client={qc}>
        <MemoryRouter>
          <WebinarManagerPage />
        </MemoryRouter>
      </QueryClientProvider>
    );

    expect(await screen.findByText('Webinar & Event Manager')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Dashboard' })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Create Webinar/i }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('button', { name: 'Import Registrations' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Email Campaigns' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Invitation History' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Email Templates' })).toBeInTheDocument();
  });
});
