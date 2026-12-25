import { createBrowserRouter, Navigate, Outlet } from 'react-router';
import {
  AccountsPage,
  AnalyticsPage,
  BudgetPage,
  DashboardPage,
  GoalsPage,
  ImportsPage,
  InstrumentPage,
  InvestmentsPage,
  ReportsPage,
  SettingsPage,
  TaxesPage,
  TransactionsPage,
} from './pages';
import { AuthProvider } from '../auth/AuthProvider';
import { ForgotPasswordPage } from '../auth/pages/ForgotPasswordPage';
import { GoogleSignInPage } from '../auth/pages/GoogleSignInPage';
import { LoginPage } from '../auth/pages/LoginPage';
import { RegisterPage } from '../auth/pages/RegisterPage';
import { ResetPasswordPage } from '../auth/pages/ResetPasswordPage';
import { RestoreAccountPage } from '../auth/pages/RestoreAccountPage';
import { UnsubscribePage } from '../auth/pages/UnsubscribePage';
import { VerifyEmailPage } from '../auth/pages/VerifyEmailPage';
import { GuestOnly, RequireAuth } from '../auth/RequireAuth';
import { LandingPage } from '../landing/LandingPage';
import { UkrainianPage } from '../landing/PublicLanguage';
import { LegalPage } from '../legal/LegalPage';
import { AppShell } from '../shell/AppShell';

export const routes = [
  {
    element: (
      <AuthProvider>
        <Outlet />
      </AuthProvider>
    ),
    children: [
      {
        path: '/login',
        element: (
          <GuestOnly>
            <LoginPage />
          </GuestOnly>
        ),
      },
      {
        path: '/register',
        element: (
          <GuestOnly>
            <RegisterPage />
          </GuestOnly>
        ),
      },
      { path: '/forgot-password', element: <ForgotPasswordPage /> },
      // Google sign-in comes back here with a one-time ticket in the fragment
      { path: '/auth/google', element: <GoogleSignInPage /> },
      // Links from emails; they work whether or not someone is signed in.
      { path: '/reset-password', element: <ResetPasswordPage /> },
      { path: '/verify-email', element: <VerifyEmailPage /> },
      { path: '/restore-account', element: <RestoreAccountPage /> },
      { path: '/unsubscribe', element: <UnsubscribePage /> },
      // Open to everyone, signed in or not
      { path: '/privacy', element: <LegalPage page="privacy" /> },
      { path: '/terms', element: <LegalPage page="terms" /> },
      // The address Google Play shows on the listing of the Android app
      { path: '/delete-account', element: <LegalPage page="deletion" /> },
      // The same public pages in Ukrainian, for search engines and links; signed-in people go to the app
      {
        path: '/uk',
        element: (
          <GuestOnly>
            <UkrainianPage>
              <LandingPage />
            </UkrainianPage>
          </GuestOnly>
        ),
      },
      {
        path: '/uk/privacy',
        element: (
          <UkrainianPage>
            <LegalPage page="privacy" />
          </UkrainianPage>
        ),
      },
      {
        path: '/uk/terms',
        element: (
          <UkrainianPage>
            <LegalPage page="terms" />
          </UkrainianPage>
        ),
      },
      {
        element: (
          <RequireAuth home={<LandingPage />}>
            <AppShell />
          </RequireAuth>
        ),
        children: [
          { index: true, element: <DashboardPage /> },
          { path: 'accounts', element: <AccountsPage /> },
          { path: 'transactions', element: <TransactionsPage /> },
          { path: 'budget', element: <BudgetPage /> },
          { path: 'reports', element: <ReportsPage /> },
          { path: 'analytics', element: <AnalyticsPage /> },
          { path: 'goals', element: <GoalsPage /> },
          { path: 'settings', element: <SettingsPage /> },
          { path: 'imports', element: <ImportsPage /> },
          { path: 'investments', element: <InvestmentsPage /> },
          { path: 'investments/instruments/:id', element: <InstrumentPage /> },
          { path: 'taxes', element: <TaxesPage /> },
          { path: '*', element: <Navigate to="/" replace /> },
        ],
      },
    ],
  },
];

export const router = createBrowserRouter(routes);
