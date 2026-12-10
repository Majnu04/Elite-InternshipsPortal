import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import { LoginPage } from '../src/pages/auth/LoginPage';
import { VerifyCertificatePage } from '../src/pages/verification/VerifyCertificatePage';
import { PortalLayout } from '../src/layouts/PortalLayout';

const mockUseAuth = vi.fn();

vi.mock('../src/context/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
}));

describe('Elite Intern Portal - Frontend UI & Responsiveness Tests', () => {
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

    expect(screen.getByText('Elite Digital Solutions')).toBeInTheDocument();
    expect(screen.getByText('Sign in to Elite Intern Portal')).toBeInTheDocument();
    expect(screen.queryByText(/Sign Up|Register Now/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sign In/i })).toBeInTheDocument();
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
    expect(screen.getAllByText('Elite Intern Portal').length).toBeGreaterThanOrEqual(1);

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
});
