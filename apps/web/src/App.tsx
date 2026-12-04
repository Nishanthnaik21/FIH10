import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAppStore } from '@/store/app';
import { Layout } from '@/components/layout/Layout';
import { LoginPage, ForgotPasswordPage, ResetPasswordPage, AcceptInvitePage } from '@/pages/auth/AuthPages';
import { DashboardPage } from '@/pages/Dashboard';
import { DatasetsPage, DatasetDetailPage } from '@/pages/Datasets';
import { FeaturesPage } from '@/pages/Features';
import { ModelsPage, ModelDetailPage, TrainModelPage, ModelComparePage } from '@/pages/Models';
import { ScoringPage } from '@/pages/Scoring';
import { AccountsPage, AccountDetailPage } from '@/pages/Accounts';
import { ApkLibraryPage, ApkUploadPage, ApkDetailPage } from '@/pages/Apk';
import { IocExplorerPage } from '@/pages/Iocs';
import { LinkageConsolePage, LinkageRunPage, LinkageGraphPage } from '@/pages/Linkage';
import { RingsPage, RingDetailPage } from '@/pages/Rings';
import { CasesPage, CaseDetailPage } from '@/pages/Cases';
import { ConfigCenterPage, ConfigEditorPage } from '@/pages/Configs';
import { MonitoringPage } from '@/pages/Monitoring';
import { ReportsPage } from '@/pages/Reports';
import { AdminUsersPage, AuditLogPage } from '@/pages/admin/AdminPages';
import { SettingsPage } from '@/pages/Settings';
import { NotFoundPage, ForbiddenPage } from '@/pages/Utility';

function RequireAuth({ children }: { children: React.ReactNode }) {
  const user = useAppStore(s => s.user);
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function RequireRole({ roles, children }: { roles: string[]; children: React.ReactNode }) {
  const user = useAppStore(s => s.user);
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) return <Navigate to="/403" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/accept-invite" element={<AcceptInvitePage />} />

        <Route element={<RequireAuth><Layout /></RequireAuth>}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/datasets" element={<RequireRole roles={['admin','ml_engineer']}><DatasetsPage /></RequireRole>} />
          <Route path="/datasets/:id" element={<RequireRole roles={['admin','ml_engineer']}><DatasetDetailPage /></RequireRole>} />
          <Route path="/features" element={<RequireRole roles={['admin','ml_engineer']}><FeaturesPage /></RequireRole>} />
          <Route path="/models" element={<RequireRole roles={['admin','ml_engineer']}><ModelsPage /></RequireRole>} />
          <Route path="/models/train" element={<RequireRole roles={['admin','ml_engineer']}><TrainModelPage /></RequireRole>} />
          <Route path="/models/compare" element={<RequireRole roles={['admin','ml_engineer']}><ModelComparePage /></RequireRole>} />
          <Route path="/models/:versionId" element={<RequireRole roles={['admin','ml_engineer']}><ModelDetailPage /></RequireRole>} />
          <Route path="/scoring" element={<ScoringPage />} />
          <Route path="/scoring/batch/:jobId" element={<ScoringPage />} />
          <Route path="/accounts" element={<AccountsPage />} />
          <Route path="/accounts/:accountId" element={<AccountDetailPage />} />
          <Route path="/apk" element={<ApkLibraryPage />} />
          <Route path="/apk/upload" element={<ApkUploadPage />} />
          <Route path="/apk/:sha256" element={<ApkDetailPage />} />
          <Route path="/iocs" element={<IocExplorerPage />} />
          <Route path="/linkage" element={<LinkageConsolePage />} />
          <Route path="/linkage/runs/:runId" element={<LinkageRunPage />} />
          <Route path="/linkage/graph" element={<LinkageGraphPage />} />
          <Route path="/rings" element={<RingsPage />} />
          <Route path="/rings/:ringId" element={<RingDetailPage />} />
          <Route path="/cases" element={<CasesPage />} />
          <Route path="/cases/:caseId" element={<CaseDetailPage />} />
          <Route path="/configs" element={<ConfigCenterPage />} />
          <Route path="/configs/:name" element={<ConfigEditorPage />} />
          <Route path="/monitoring" element={<MonitoringPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/admin/users" element={<RequireRole roles={['admin']}><AdminUsersPage /></RequireRole>} />
          <Route path="/admin/audit" element={<RequireRole roles={['admin']}><AuditLogPage /></RequireRole>} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/403" element={<ForbiddenPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
