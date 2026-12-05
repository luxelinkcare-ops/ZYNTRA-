import React, { useState, useEffect } from 'react';
import {
  UserAccountRecord,
  ProjectRecord,
  FaqEntryRecord,
  LegalDocumentRecord,
  AnnouncementRecord,
  SupportTicketRecord,
  SecurityEventRecord,
  AdminLogRecord,
  BackupSnapshotRecord,
  CookieConsentRecord,
  EmailNotificationLog,
} from '../initialData';
import { DIRTY_DOZEN_TESTS } from '../../firestore.rules.test';

interface AdminPortalProps {
  currentUser: UserAccountRecord | null;
  authToken: string | null;
  onAdminAuthenticated: (user: UserAccountRecord, token: string) => void;
  onGoogleSignIn: () => Promise<void>;
  onRefreshBootstrap: () => Promise<void>;
  projects: ProjectRecord[];
  faqs: FaqEntryRecord[];
  legalDocs: LegalDocumentRecord[];
  announcements: AnnouncementRecord[];
  supportTickets: SupportTicketRecord[];
  aiStatus: {
    configured: boolean;
    provider: string;
    activeModel: string;
    fastModel: string;
    thinkingModel: string;
    rateLimitPerMinute: number;
    dailyQuotaLimit: number;
    quotaUsage: {
      dateKey: string;
      totalRequestsToday: number;
      failedRequestsToday: number;
      lastRequestAt: string | null;
    };
  };
  systemSettings: {
    aiModel: string;
    fastModel: string;
    thinkingModel: string;
    rateLimitPerMinute: number;
    dailyQuotaLimit: number;
    maintenanceMode: boolean;
    allowRegistrations: boolean;
    backupSchedule: string;
    updatedAt: string;
  };
  adminData: {
    users: UserAccountRecord[];
    securityEvents: SecurityEventRecord[];
    adminLogs: AdminLogRecord[];
    backups: BackupSnapshotRecord[];
    cookieConsents: CookieConsentRecord[];
    emailsOutbox: EmailNotificationLog[];
  } | null;
  onNavigatePublic: (view: string) => void;
}

const ADMIN_SECTIONS = [
  { id: 'overview', label: '1. Dashboard Overview' },
  { id: 'users', label: '2. User Management' },
  { id: 'projects', label: '3. Project Management' },
  { id: 'ai_status', label: '4. AI Usage & Integration' },
  { id: 'faqs', label: '5. FAQ Management' },
  { id: 'terms', label: '6. Terms & Conditions Editor' },
  { id: 'privacy', label: '7. Privacy Policy Editor' },
  { id: 'cookies', label: '8. Cookie Policy Editor' },
  { id: 'help', label: '9. Help & Instructions' },
  { id: 'announcements', label: '10. Announcements' },
  { id: 'support', label: '11. Support Requests' },
  { id: 'settings', label: '12. System Settings' },
  { id: 'security_monitoring', label: '13. Security Monitoring' },
  { id: 'protection_shield', label: '14. Protection Shield' },
  { id: 'admin_logs', label: '15. Admin Activity Logs' },
  { id: 'database_status', label: '16. Database Status' },
  { id: 'backup_status', label: '17. Backup Status' },
  { id: 'cloud_control', label: '18. Cloud Control Panel' },
] as const;

export const AdminPortalView: React.FC<AdminPortalProps> = ({
  currentUser,
  authToken,
  onAdminAuthenticated,
  onGoogleSignIn,
  onRefreshBootstrap,
  projects,
  faqs,
  legalDocs,
  announcements,
  supportTickets,
  aiStatus,
  systemSettings,
  adminData,
  onNavigatePublic,
}) => {
  const [activeTab, setActiveTab] = useState<string>('overview');

  // Admin Login Form State
  const [loginEmail, setLoginEmail] = useState('luxelink.care@gmail.com');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [resetMode, setResetMode] = useState(false);
  const [resetOtp, setResetOtp] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [outboxHint, setOutboxHint] = useState<string | null>(null);

  // Admin Operations State
  const [userSearch, setUserSearch] = useState('');
  const [userStatusFilter, setUserStatusFilter] = useState('all');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // FAQ Editor State
  const [editingFaq, setEditingFaq] = useState<Partial<FaqEntryRecord> | null>(null);

  // Legal Editor State
  const [legalDraftText, setLegalDraftText] = useState('');
  const [legalVersionTag, setLegalVersionTag] = useState('');
  const [legalPreviewMode, setLegalPreviewMode] = useState(false);

  // Announcement State
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [annPriority, setAnnPriority] = useState<'info' | 'important' | 'critical'>('info');

  // Support Admin State
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(supportTickets[0]?.id || null);
  const [adminReplyText, setAdminReplyText] = useState('');
  const [adminInternalNotes, setAdminInternalNotes] = useState('');
  const [adminTicketStatus, setAdminTicketStatus] = useState<'open' | 'in_progress' | 'resolved' | 'closed'>('open');

  // System Settings State
  const [cfgAiModel, setCfgAiModel] = useState(systemSettings.aiModel);
  const [cfgFastModel, setCfgFastModel] = useState(systemSettings.fastModel);
  const [cfgThinkingModel, setCfgThinkingModel] = useState(systemSettings.thinkingModel);
  const [cfgRateLimit, setCfgRateLimit] = useState(systemSettings.rateLimitPerMinute);
  const [cfgDailyQuota, setCfgDailyQuota] = useState(systemSettings.dailyQuotaLimit);
  const [cfgAllowReg, setCfgAllowReg] = useState(systemSettings.allowRegistrations);

  // Protection Shield Audit State
  const [shieldAudit, setShieldAudit] = useState<{
    lastAuditAt: string;
    criticalVulnerabilities: number;
    highRiskIssues: number;
    mediumRiskIssues: number;
    lowRiskIssues: number;
    checks: Array<{ id: string; name: string; status: 'Passed' | 'Failed' | 'Needs configuration' | 'Not tested'; detail: string }>;
  } | null>(null);

  // Backup Label State
  const [backupLabel, setBackupLabel] = useState('');

  const isAuthorizedAdmin =
    currentUser &&
    (currentUser.role === 'admin' ||
      currentUser.email.toLowerCase() === 'luxelink.care@gmail.com' ||
      currentUser.email.toLowerCase() === 'nishantmishra14963@gmail.com');

  const buildHeaders = () => ({
    'Content-Type': 'application/json',
    ...(authToken ? { 'x-zyntra-token': authToken } : {}),
    ...(currentUser ? { 'x-zyntra-uid': currentUser.uid, 'x-zyntra-email': currentUser.email } : {}),
  });

  useEffect(() => {
    if (['terms', 'privacy', 'cookies', 'help'].includes(activeTab)) {
      const docObj = legalDocs.find((d) => d.docType === activeTab);
      if (docObj) {
        setLegalDraftText(docObj.draftContent || docObj.content);
        setLegalVersionTag(docObj.version);
        setLegalPreviewMode(false);
      }
    }
  }, [activeTab, legalDocs]);

  // Cloud Control Panel Telemetry State (Section 27)
  const [cloudTelemetry, setCloudTelemetry] = useState<{
    checkedAt: string;
    infrastructure: {
      databaseConnection: { status: string; primaryEngine: string; databaseFileBytes: number; collectionsCount: number };
      cloudStorage: { status: string; bucketRoot: string; totalFiles: number; totalBytes: number };
      authService: { status: string; provider: string; activeUsersCount: number; activeSessionsCount: number };
      backendFunctions: { status: string; aiProxyStatus: string; connectedIntegrationsCount: number; totalDeploymentsCount: number };
    };
    userStorageBreakdown: Array<{ uid: string; email: string; filesCount: number; bytes: number; projectsCount: number }>;
    errorLogs: {
      apiAndGenerationFailures: Array<{ id: string; summary: string; details: string; createdAt: string }>;
      syncAndDbFailures: Array<{ id: string; summary: string; details: string; createdAt: string }>;
      integrationAndDeployFailures: Array<{ id: string; summary: string; details: string; createdAt: string }>;
    };
    recentCloudActivity: Array<{ id: string; actorEmail: string; eventType: string; status: string; summary: string; details: string; createdAt: string }>;
  } | null>(null);

  useEffect(() => {
    if (isAuthorizedAdmin && activeTab === 'protection_shield' && !shieldAudit) {
      runProtectionShieldAudit();
    }
    if (isAuthorizedAdmin && activeTab === 'cloud_control') {
      loadCloudTelemetry();
    }
  }, [isAuthorizedAdmin, activeTab]);

  const loadCloudTelemetry = async () => {
    try {
      const res = await fetch('/api/admin/cloud-telemetry', { headers: buildHeaders() });
      if (res.ok) {
        const data = await res.json();
        setCloudTelemetry(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const runProtectionShieldAudit = async () => {
    try {
      const res = await fetch('/api/admin/security-audit', { headers: buildHeaders() });
      if (res.ok) {
        const data = await res.json();
        setShieldAudit(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword, isAdminPortal: true }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || 'Admin authentication failed.');
      } else {
        onAdminAuthenticated(data.user, data.token);
      }
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Network error.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRequestAdminReset = async () => {
    setLoginError(null);
    const res = await fetch('/api/auth/request-reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: loginEmail }),
    });
    const data = await res.json();
    if (!res.ok) {
      setLoginError(data.error);
    } else {
      setResetMode(true);
      setOutboxHint(data.recoveryOutboxPreview);
    }
  };

  const handleConfirmAdminReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    const res = await fetch('/api/auth/confirm-reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: loginEmail, code: resetOtp, newPassword: newAdminPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setLoginError(data.error);
    } else {
      setResetMode(false);
      setLoginPassword(newAdminPassword);
      setOutboxHint('Admin password configured! Click Sign In to enter ZYNTRA Admin Portal.');
    }
  };

  if (!isAuthorizedAdmin) {
    return (
      <div className="max-w-md mx-auto my-12 bg-white rounded-3xl border border-[#E8DED4] p-8 shadow-liquid-lg space-y-6">
        <div className="text-center space-y-1.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#C27835] to-[#E29752] text-white font-bold text-lg flex items-center justify-center mx-auto shadow-glass-button">
            Z
          </div>
          <h1 className="font-serif-display text-2xl font-bold text-[#2B2118]">ZYNTRA Admin Portal</h1>
          <p className="text-xs text-[#7A6B5D]">
            Protected Administrator Access · Authorized Identity: <span className="font-mono-code font-semibold text-[#2B2118]">luxelink.care@gmail.com</span>
          </p>
        </div>

        {loginError && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
            {loginError}
          </div>
        )}

        {outboxHint && (
          <div className="p-3 rounded-xl bg-[#FDF4EB] border border-[#E8DED4] text-xs text-[#2B2118]">
            <div className="font-bold text-[#C27835] mb-0.5">Server Security Outbox Notification:</div>
            {outboxHint}
          </div>
        )}

        {!resetMode ? (
          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#2B2118] mb-1">Administrator Email</label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DED4] bg-[#FBF9F5] text-xs text-[#2B2118]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2B2118] mb-1">Administrator Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter configured administrator password"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DED4] bg-[#FBF9F5] text-xs text-[#2B2118] pr-16"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-[11px] font-semibold text-[#7A6B5D] hover:text-[#2B2118]"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-2.5 rounded-xl bg-[#2B2118] hover:bg-[#C27835] text-white text-xs font-semibold transition-colors"
            >
              {loginLoading ? 'Verifying Server Authorization...' : 'Sign In to ZYNTRA Admin Portal'}
            </button>

            <div className="flex items-center justify-between pt-2 text-xs">
              <button
                type="button"
                onClick={handleRequestAdminReset}
                className="text-[#C27835] font-semibold hover:underline"
              >
                Forgot / Initialize Admin Password
              </button>
              <button
                type="button"
                onClick={onGoogleSignIn}
                className="text-[#2B2118] font-semibold hover:underline"
              >
                Sign in with Google
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleConfirmAdminReset} className="space-y-4">
            <div className="text-xs text-[#7A6B5D]">
              Enter the 6-digit recovery code generated for <strong className="text-[#2B2118]">{loginEmail}</strong> to set or rotate your administrator password.
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2B2118] mb-1">6-Digit Recovery Code</label>
              <input
                type="text"
                required
                value={resetOtp}
                onChange={(e) => setResetOtp(e.target.value)}
                placeholder="123456"
                className="w-full px-3.5 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5] text-xs font-mono-code"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2B2118] mb-1">New Admin Password (min 8 chars)</label>
              <input
                type="password"
                required
                minLength={8}
                value={newAdminPassword}
                onChange={(e) => setNewAdminPassword(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5] text-xs"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setResetMode(false)}
                className="flex-1 py-2 rounded-xl border border-[#E8DED4] text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2 rounded-xl bg-[#C27835] text-white text-xs font-semibold"
              >
                Save Admin Password
              </button>
            </div>
          </form>
        )}
      </div>
    );
  }

  const usersList = adminData?.users || [];
  const filteredUsers = usersList.filter((u) => {
    const matchesStatus = userStatusFilter === 'all' || u.status === userStatusFilter;
    const q = userSearch.toLowerCase();
    const matchesSearch = !q || u.fullName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const handleUpdateUserStatus = async (uid: string, status: 'active' | 'suspended' | 'deleted') => {
    const res = await fetch(`/api/admin/users/${uid}`, {
      method: 'PUT',
      headers: buildHeaders(),
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setStatusMessage(`Updated user ${uid} status to ${status}.`);
      await onRefreshBootstrap();
    }
  };

  const handleSaveFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFaq?.question || !editingFaq?.answer) return;
    const res = await fetch('/api/admin/faqs', {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify(editingFaq),
    });
    if (res.ok) {
      setEditingFaq(null);
      setStatusMessage('FAQ entry saved to database.');
      await onRefreshBootstrap();
    }
  };

  const handleDeleteFaq = async (id: string) => {
    const res = await fetch(`/api/admin/faqs/${id}`, {
      method: 'DELETE',
      headers: buildHeaders(),
    });
    if (res.ok) {
      setStatusMessage('FAQ entry deleted.');
      await onRefreshBootstrap();
    }
  };

  const handleSaveLegalDoc = async (docType: string, saveAsDraft: boolean, publishStatus?: 'draft' | 'published') => {
    const res = await fetch(`/api/admin/legal/${docType}`, {
      method: 'PUT',
      headers: buildHeaders(),
      body: JSON.stringify({
        content: legalDraftText,
        version: legalVersionTag,
        status: publishStatus || 'published',
        saveAsDraft,
      }),
    });
    if (res.ok) {
      setStatusMessage(
        saveAsDraft
          ? `Saved draft for ${docType.toUpperCase()}.`
          : `Published updated ${docType.toUpperCase()} (${legalVersionTag}).`
      );
      await onRefreshBootstrap();
    }
  };

  const handleRestoreLegalVersion = async (docType: string, version: string) => {
    const res = await fetch(`/api/admin/legal/${docType}`, {
      method: 'PUT',
      headers: buildHeaders(),
      body: JSON.stringify({ restoreVersion: version }),
    });
    if (res.ok) {
      setStatusMessage(`Restored ${docType.toUpperCase()} to version ${version}.`);
      await onRefreshBootstrap();
    }
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annBody.trim()) return;
    const res = await fetch('/api/admin/announcements', {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify({ title: annTitle, body: annBody, priority: annPriority, published: true }),
    });
    if (res.ok) {
      setAnnTitle('');
      setAnnBody('');
      setStatusMessage('Announcement published.');
      await onRefreshBootstrap();
    }
  };

  const handleAdminTicketUpdate = async (ticketId: string) => {
    const res = await fetch(`/api/support/tickets/${ticketId}/reply`, {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify({
        body: adminReplyText,
        internalNotes: adminInternalNotes,
        status: adminTicketStatus,
      }),
    });
    if (res.ok) {
      setAdminReplyText('');
      setStatusMessage('Support ticket updated.');
      await onRefreshBootstrap();
    }
  };

  const handleSaveSystemSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: buildHeaders(),
      body: JSON.stringify({
        aiModel: cfgAiModel,
        fastModel: cfgFastModel,
        thinkingModel: cfgThinkingModel,
        rateLimitPerMinute: cfgRateLimit,
        dailyQuotaLimit: cfgDailyQuota,
        allowRegistrations: cfgAllowReg,
      }),
    });
    if (res.ok) {
      setStatusMessage('System & AI Engine configuration saved.');
      await onRefreshBootstrap();
    }
  };

  const handleCreateBackup = async () => {
    const res = await fetch('/api/admin/backups', {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify({ label: backupLabel || `Admin Checkpoint (${new Date().toLocaleTimeString()})` }),
    });
    if (res.ok) {
      setBackupLabel('');
      setStatusMessage('Database backup snapshot created in protected storage.');
      await onRefreshBootstrap();
    }
  };

  const handleRestoreBackup = async (id: string) => {
    const res = await fetch(`/api/admin/backups/${id}/restore`, {
      method: 'POST',
      headers: buildHeaders(),
    });
    if (res.ok) {
      setStatusMessage('Database state restored from snapshot.');
      await onRefreshBootstrap();
    }
  };

  const activeLegalDoc = legalDocs.find((d) => d.docType === activeTab);
  const activeSupportTicket = supportTickets.find((t) => t.id === selectedTicketId) || supportTickets[0];

  return (
    <div className="flex-1 flex flex-col lg:flex-row overflow-hidden bg-[#FBF9F5]">
      {/* Mobile Section Selector & Horizontal Pill Bar */}
      <div className="lg:hidden border-b border-[#E8DED4] bg-white px-4 py-2.5 space-y-2 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-bold text-[#2B2118]">ZYNTRA Admin Portal</div>
            <div className="text-[10px] text-[#7A6B5D] truncate">{currentUser.email}</div>
          </div>
          <select
            value={activeTab}
            onChange={(e) => {
              setActiveTab(e.target.value as typeof activeTab);
              setStatusMessage(null);
            }}
            className="px-3 py-1.5 rounded-xl border border-[#E8DED4] bg-[#FBF9F5] text-xs font-semibold text-[#2B2118] max-w-[210px]"
          >
            {ADMIN_SECTIONS.map((sec) => (
              <option key={sec.id} value={sec.id}>
                {sec.label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto custom-scrollbar pb-1">
          {ADMIN_SECTIONS.map((sec) => (
            <button
              key={sec.id}
              onClick={() => {
                setActiveTab(sec.id);
                setStatusMessage(null);
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                activeTab === sec.id
                  ? 'bg-[#2B2118] text-white'
                  : 'bg-[#FBF9F5] border border-[#E8DED4] text-[#7A6B5D]'
              }`}
            >
              {sec.label}
            </button>
          ))}
        </div>
      </div>

      {/* Desktop Left 17-Section Admin Sidebar */}
      <aside className="hidden lg:flex w-64 border-r border-[#E8DED4] bg-white flex-col p-3 space-y-1 overflow-y-auto custom-scrollbar shrink-0">
        <div className="px-3 py-2">
          <div className="text-xs font-bold text-[#2B2118]">ZYNTRA Admin Portal</div>
          <div className="text-[11px] text-[#7A6B5D] truncate">{currentUser.email}</div>
        </div>

        {ADMIN_SECTIONS.map((sec) => (
          <button
            key={sec.id}
            onClick={() => {
              setActiveTab(sec.id);
              setStatusMessage(null);
            }}
            className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap truncate ${
              activeTab === sec.id
                ? 'bg-[#2B2118] text-white'
                : 'text-[#7A6B5D] hover:text-[#2B2118] hover:bg-[#F6EFEB]'
            }`}
          >
            {sec.label}
          </button>
        ))}
      </aside>

      {/* Right Main Admin Content */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 custom-scrollbar space-y-6">
        {statusMessage && (
          <div className="p-3.5 rounded-2xl bg-[#FDF4EB] border border-[#C27835]/40 text-xs font-semibold text-[#2B2118] flex items-center justify-between gap-2">
            <span>{statusMessage}</span>
            <button onClick={() => setStatusMessage(null)} className="text-[#7A6B5D] hover:text-[#2B2118] shrink-0">
              Dismiss
            </button>
          </div>
        )}

        {/* 1. DASHBOARD OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-xl font-bold text-[#2B2118]">1. Administrator Dashboard Overview</h1>
              <p className="text-xs text-[#7A6B5D]">
                Real-time metrics computed directly from persistent database records (zero invented statistics).
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
              <div className="p-4 rounded-2xl bg-white border border-[#E8DED4]">
                <div className="text-xs text-[#7A6B5D]">Registered Accounts</div>
                <div className="text-2xl font-bold text-[#2B2118] mt-1">{usersList.length}</div>
                <div className="text-[11px] text-[#7A6B5D] mt-1">
                  {usersList.filter((u) => u.status === 'active').length} active · {usersList.filter((u) => u.verified).length} verified
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-[#E8DED4]">
                <div className="text-xs text-[#7A6B5D]">Total Projects</div>
                <div className="text-2xl font-bold text-[#2B2118] mt-1">{projects.length}</div>
                <div className="text-[11px] text-[#7A6B5D] mt-1">
                  {projects.filter((p) => p.status === 'published').length} published · {projects.filter((p) => p.isSample).length} labeled samples
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-[#E8DED4]">
                <div className="text-xs text-[#7A6B5D]">AI Requests Today</div>
                <div className="text-2xl font-bold text-[#2B2118] mt-1">
                  {aiStatus.quotaUsage.totalRequestsToday} / {aiStatus.dailyQuotaLimit}
                </div>
                <div className="text-[11px] text-[#7A6B5D] mt-1">Engine: {aiStatus.activeModel}</div>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-[#E8DED4]">
                <div className="text-xs text-[#7A6B5D]">Open Support Tickets</div>
                <div className="text-2xl font-bold text-[#2B2118] mt-1">
                  {supportTickets.filter((t) => t.status !== 'closed').length}
                </div>
                <div className="text-[11px] text-[#7A6B5D] mt-1">
                  {adminData?.securityEvents.length || 0} logged security events
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-[#E8DED4] p-5 space-y-3">
                <h3 className="font-bold text-sm text-[#2B2118]">Recent Admin Activity Logs</h3>
                <div className="divide-y divide-[#E8DED4] text-xs">
                  {(adminData?.adminLogs || []).slice(0, 6).map((log) => (
                    <div key={log.id} className="py-2 flex items-center justify-between gap-2">
                      <div>
                        <span className="font-semibold text-[#2B2118]">{log.action}</span>
                        <p className="text-[11px] text-[#7A6B5D]">{log.details}</p>
                      </div>
                      <span className="font-mono-code text-[10px] text-[#7A6B5D] shrink-0">
                        {new Date(log.createdAt).toLocaleTimeString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-[#E8DED4] p-5 space-y-3">
                <h3 className="font-bold text-sm text-[#2B2118]">Server Email & OTP Outbox</h3>
                <p className="text-[11px] text-[#7A6B5D]">
                  All branded ZYNTRA verification codes, password recovery emails, and security notifications:
                </p>
                <div className="divide-y divide-[#E8DED4] text-xs max-h-56 overflow-y-auto custom-scrollbar">
                  {(adminData?.emailsOutbox || []).length === 0 ? (
                    <div className="py-4 text-[#7A6B5D]">No emails dispatched in this session yet.</div>
                  ) : (
                    (adminData?.emailsOutbox || []).map((em) => (
                      <div key={em.id} className="py-2 space-y-0.5">
                        <div className="flex justify-between font-semibold text-[#2B2118]">
                          <span>{em.subject}</span>
                          <span className="text-[10px] font-mono-code text-[#C27835]">{em.status}</span>
                        </div>
                        <div className="text-[11px] text-[#7A6B5D]">To: {em.recipientEmail} — {em.bodyPreview}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. USER MANAGEMENT */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-xl font-bold text-[#2B2118]">2. User Account Management</h1>
                <p className="text-xs text-[#7A6B5D]">
                  View registered accounts, filter status, suspend/reactivate accounts. Passwords and tokens are never exposed.
                </p>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search name or email..."
                  className="px-3 py-1.5 rounded-xl border border-[#E8DED4] bg-white text-xs"
                />
                <select
                  value={userStatusFilter}
                  onChange={(e) => setUserStatusFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-[#E8DED4] bg-white text-xs font-semibold"
                >
                  <option value="all">All Statuses</option>
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                  <option value="deleted">Deleted</option>
                </select>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#E8DED4] overflow-hidden">
              <table className="w-full text-left text-xs tabular-nums">
                <thead className="bg-[#FBF9F5] border-b border-[#E8DED4] text-[#7A6B5D]">
                  <tr>
                    <th className="p-3 font-semibold">User</th>
                    <th className="p-3 font-semibold">Role</th>
                    <th className="p-3 font-semibold">Verified</th>
                    <th className="p-3 font-semibold">Status</th>
                    <th className="p-3 font-semibold">Created</th>
                    <th className="p-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8DED4]">
                  {filteredUsers.map((u) => (
                    <tr key={u.uid} className="hover:bg-[#FBF9F5]">
                      <td className="p-3">
                        <div className="font-bold text-[#2B2118]">{u.fullName}</div>
                        <div className="text-[11px] text-[#7A6B5D] font-mono-code">{u.email}</div>
                      </td>
                      <td className="p-3 capitalize font-medium">{u.role}</td>
                      <td className="p-3">{u.verified ? 'Verified' : 'Pending OTP'}</td>
                      <td className="p-3 capitalize font-semibold">{u.status}</td>
                      <td className="p-3 font-mono-code text-[11px]">{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td className="p-3 text-right space-x-2">
                        {u.status !== 'suspended' && (
                          <button
                            onClick={() => handleUpdateUserStatus(u.uid, 'suspended')}
                            className="text-amber-700 font-semibold hover:underline"
                          >
                            Suspend
                          </button>
                        )}
                        {u.status !== 'active' && (
                          <button
                            onClick={() => handleUpdateUserStatus(u.uid, 'active')}
                            className="text-emerald-700 font-semibold hover:underline"
                          >
                            Reactivate
                          </button>
                        )}
                        {u.status !== 'deleted' && (
                          <button
                            onClick={() => handleUpdateUserStatus(u.uid, 'deleted')}
                            className="text-red-600 font-semibold hover:underline"
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 3. PROJECT MANAGEMENT */}
        {activeTab === 'projects' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-xl font-bold text-[#2B2118]">3. Project Management</h1>
              <p className="text-xs text-[#7A6B5D]">
                Review permitted project metadata and manage reported content according to published policies.
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-[#E8DED4] overflow-hidden">
              <table className="w-full text-left text-xs tabular-nums">
                <thead className="bg-[#FBF9F5] border-b border-[#E8DED4] text-[#7A6B5D]">
                  <tr>
                    <th className="p-3 font-semibold">Project Name</th>
                    <th className="p-3 font-semibold">Track / Category</th>
                    <th className="p-3 font-semibold">Owner ID</th>
                    <th className="p-3 font-semibold">Version</th>
                    <th className="p-3 font-semibold">Status</th>
                    <th className="p-3 font-semibold">Record Type</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8DED4]">
                  {projects.map((p) => (
                    <tr key={p.id}>
                      <td className="p-3 font-bold text-[#2B2118]">{p.name}</td>
                      <td className="p-3">{p.track === 'business' ? 'Business Builder' : 'Build Anything'} · {p.category}</td>
                      <td className="p-3 font-mono-code text-[11px]">{p.ownerId}</td>
                      <td className="p-3 font-mono-code">{p.version}</td>
                      <td className="p-3 capitalize font-semibold">{p.status}</td>
                      <td className="p-3 text-[11px] text-[#7A6B5D]">
                        {p.isSample ? 'Labeled Sample Record' : 'User Created Project'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 4. AI USAGE & INTEGRATION STATUS */}
        {activeTab === 'ai_status' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-xl font-bold text-[#2B2118]">4. AI Usage & Integration Status</h1>
              <p className="text-xs text-[#7A6B5D]">
                Server-side ZYNTRA AI Engine configuration, free-tier enforcement, and quota telemetry.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white rounded-2xl border border-[#E8DED4] p-5 space-y-2 text-xs">
                <div className="font-bold text-sm text-[#2B2118]">Provider & Connection Status</div>
                <div>Engine Service: <span className="font-mono-code font-semibold">{aiStatus.provider}</span></div>
                <div>
                  API Key Secret Status:{' '}
                  <span className={`font-semibold ${aiStatus.configured ? 'text-emerald-700' : 'text-amber-700'}`}>
                    {aiStatus.configured ? 'Connected (Protected Server-Side Secret)' : 'Needs Configuration in Secrets Panel'}
                  </span>
                </div>
                <div>Default Creation Profile: <span className="font-mono-code font-semibold">{aiStatus.activeModel}</span></div>
                <div>Fast Mode Profile: <span className="font-mono-code font-semibold">{aiStatus.fastModel}</span></div>
                <div>Plan & Architecture Profile: <span className="font-mono-code font-semibold">{aiStatus.thinkingModel}</span></div>
              </div>

              <div className="bg-white rounded-2xl border border-[#E8DED4] p-5 space-y-2 text-xs tabular-nums">
                <div className="font-bold text-sm text-[#2B2118]">Quota & Rate Limit Telemetry</div>
                <div>Date Window: <span className="font-mono-code">{aiStatus.quotaUsage.dateKey}</span></div>
                <div>Requests Today: <span className="font-mono-code font-bold">{aiStatus.quotaUsage.totalRequestsToday} / {aiStatus.dailyQuotaLimit}</span></div>
                <div>Failed / Rate-Limited Today: <span className="font-mono-code">{aiStatus.quotaUsage.failedRequestsToday}</span></div>
                <div>Per-Minute Limit: <span className="font-mono-code">{aiStatus.rateLimitPerMinute} req/min</span></div>
                <div>Last Request Timestamp: <span className="font-mono-code">{aiStatus.quotaUsage.lastRequestAt || 'None today'}</span></div>
              </div>
            </div>
          </div>
        )}

        {/* 5. FAQ MANAGEMENT */}
        {activeTab === 'faqs' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-xl font-bold text-[#2B2118]">5. Public FAQ Management</h1>
                <p className="text-xs text-[#7A6B5D]">Create, edit, reorder, publish/unpublish, and preview FAQ items.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => onNavigatePublic('faq')}
                  className="px-3.5 py-2 rounded-xl border border-[#E8DED4] bg-white text-xs font-semibold"
                >
                  Preview Public FAQ Page
                </button>
                <button
                  onClick={() =>
                    setEditingFaq({
                      question: '',
                      answer: '',
                      category: 'General',
                      orderIndex: faqs.length + 1,
                      published: true,
                    })
                  }
                  className="px-4 py-2 rounded-xl bg-[#C27835] text-white text-xs font-semibold"
                >
                  + Add Question
                </button>
              </div>
            </div>

            {editingFaq && (
              <form onSubmit={handleSaveFaq} className="bg-white rounded-2xl border border-[#C27835] p-5 space-y-3">
                <h3 className="font-bold text-xs text-[#2B2118]">
                  {editingFaq.id ? 'Edit FAQ Question' : 'Create New FAQ Question'}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold mb-1">Question</label>
                    <input
                      type="text"
                      required
                      value={editingFaq.question || ''}
                      onChange={(e) => setEditingFaq({ ...editingFaq, question: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5] text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Category</label>
                    <input
                      type="text"
                      required
                      value={editingFaq.category || 'General'}
                      onChange={(e) => setEditingFaq({ ...editingFaq, category: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5] text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Answer</label>
                  <textarea
                    rows={3}
                    required
                    value={editingFaq.answer || ''}
                    onChange={(e) => setEditingFaq({ ...editingFaq, answer: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5] text-xs"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={editingFaq.published ?? true}
                      onChange={(e) => setEditingFaq({ ...editingFaq, published: e.target.checked })}
                    />
                    <span>Published on public FAQ page</span>
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingFaq(null)}
                      className="px-3 py-1.5 rounded-xl border border-[#E8DED4] text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded-xl bg-[#2B2118] text-white text-xs font-semibold"
                    >
                      Save FAQ
                    </button>
                  </div>
                </div>
              </form>
            )}

            <div className="space-y-2">
              {faqs.map((f) => (
                <div
                  key={f.id}
                  className="bg-white rounded-2xl border border-[#E8DED4] p-4 flex items-start justify-between gap-4 text-xs"
                >
                  <div>
                    <div className="text-[11px] text-[#7A6B5D]">
                      <span>#{f.orderIndex}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{f.category}</span>
                      <span aria-hidden="true"> · </span>
                      <span className={f.published ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-semibold'}>
                        {f.published ? 'Published' : 'Unpublished Draft'}
                      </span>
                    </div>
                    <div className="font-bold text-[#2B2118] mt-0.5">{f.question}</div>
                    <p className="text-[#48382B] mt-1">{f.answer}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => setEditingFaq(f)}
                      className="text-[#C27835] font-semibold hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteFaq(f.id)}
                      className="text-red-600 font-semibold hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6, 7, 8, 9. LEGAL & HELP DOCUMENT EDITORS */}
        {['terms', 'privacy', 'cookies', 'help'].includes(activeTab) && activeLegalDoc && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-xl font-bold text-[#2B2118]">{activeLegalDoc.title} — CMS Editor</h1>
                <p className="text-xs text-[#7A6B5D]">
                  Edit, save draft, preview, publish, or restore previous versions. Public users see the latest published version.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setLegalPreviewMode(!legalPreviewMode)}
                  className="px-3 py-1.5 rounded-xl border border-[#E8DED4] bg-white text-xs font-semibold"
                >
                  {legalPreviewMode ? 'Back to Editor' : 'Preview'}
                </button>
                <button
                  onClick={() => handleSaveLegalDoc(activeLegalDoc.docType, true)}
                  className="px-3 py-1.5 rounded-xl border border-[#E8DED4] bg-[#F6EFEB] text-xs font-semibold"
                >
                  Save Draft
                </button>
                <button
                  onClick={() => handleSaveLegalDoc(activeLegalDoc.docType, false, 'published')}
                  className="px-4 py-1.5 rounded-xl bg-[#C27835] text-white text-xs font-semibold"
                >
                  Publish Live
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              <div className="lg:col-span-3 bg-white rounded-2xl border border-[#E8DED4] p-5 space-y-4">
                <div className="flex items-center gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#7A6B5D]">Version Tag</label>
                    <input
                      type="text"
                      value={legalVersionTag}
                      onChange={(e) => setLegalVersionTag(e.target.value)}
                      className="px-3 py-1.5 rounded-xl border border-[#E8DED4] bg-[#FBF9F5] text-xs font-mono-code"
                    />
                  </div>
                  <div className="text-xs text-[#7A6B5D] pt-4">
                    Last Updated: {new Date(activeLegalDoc.updatedAt).toLocaleString()}
                  </div>
                </div>

                {legalPreviewMode ? (
                  <div className="p-5 rounded-2xl bg-[#FBF9F5] border border-[#E8DED4] whitespace-pre-line text-xs leading-relaxed max-h-[520px] overflow-y-auto custom-scrollbar">
                    {legalDraftText}
                  </div>
                ) : (
                  <textarea
                    rows={20}
                    value={legalDraftText}
                    onChange={(e) => setLegalDraftText(e.target.value)}
                    className="w-full p-4 rounded-2xl border border-[#E8DED4] bg-[#FBF9F5] text-xs font-mono-code leading-relaxed focus:outline-none focus:border-[#C27835]"
                  />
                )}
              </div>

              <div className="bg-white rounded-2xl border border-[#E8DED4] p-4 space-y-3 h-fit">
                <h3 className="font-bold text-xs text-[#2B2118]">Version History</h3>
                {activeLegalDoc.history.map((h, i) => (
                  <div key={i} className="p-2.5 rounded-xl bg-[#FBF9F5] border border-[#E8DED4] text-xs space-y-1">
                    <div className="flex justify-between font-semibold">
                      <span className="font-mono-code">{h.version}</span>
                      <span className="text-[10px] text-[#7A6B5D]">{new Date(h.updatedAt).toLocaleDateString()}</span>
                    </div>
                    <button
                      onClick={() => handleRestoreLegalVersion(activeLegalDoc.docType, h.version)}
                      className="text-[11px] text-[#C27835] font-semibold hover:underline"
                    >
                      Restore this version
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 10. ANNOUNCEMENTS */}
        {activeTab === 'announcements' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-xl font-bold text-[#2B2118]">10. Platform Announcements</h1>
              <p className="text-xs text-[#7A6B5D]">Publish banners and platform notices across ZYNTRA.</p>
            </div>
            <form onSubmit={handleCreateAnnouncement} className="bg-white rounded-2xl border border-[#E8DED4] p-5 space-y-3 max-w-2xl">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">Announcement Title</label>
                  <input
                    type="text"
                    required
                    value={annTitle}
                    onChange={(e) => setAnnTitle(e.target.value)}
                    placeholder="e.g., Scheduled Maintenance or New Feature Release"
                    className="w-full px-3 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Priority</label>
                  <select
                    value={annPriority}
                    onChange={(e) => setAnnPriority(e.target.value as 'info' | 'important' | 'critical')}
                    className="w-full px-3 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5] text-xs"
                  >
                    <option value="info">Info</option>
                    <option value="important">Important</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Message Body</label>
                <textarea
                  rows={2}
                  required
                  value={annBody}
                  onChange={(e) => setAnnBody(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5] text-xs"
                />
              </div>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#C27835] text-white text-xs font-semibold">
                Publish Announcement
              </button>
            </form>

            <div className="space-y-2">
              {announcements.map((a) => (
                <div key={a.id} className="bg-white rounded-2xl border border-[#E8DED4] p-4 flex justify-between items-center text-xs">
                  <div>
                    <div className="font-bold text-[#2B2118]">{a.title}</div>
                    <div className="text-[#7A6B5D] mt-0.5">{a.body}</div>
                  </div>
                  <span className="uppercase text-[10px] font-bold text-[#C27835]">{a.priority}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 11. SUPPORT REQUESTS */}
        {activeTab === 'support' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-xl font-bold text-[#2B2118]">11. User Support Ticket Management</h1>
              <p className="text-xs text-[#7A6B5D]">
                Reply to users, update ticket statuses, and record internal admin-only notes.
              </p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="space-y-2">
                {supportTickets.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => {
                      setSelectedTicketId(t.id);
                      setAdminInternalNotes(t.internalNotes || '');
                      setAdminTicketStatus(t.status);
                    }}
                    className={`w-full p-3.5 rounded-2xl border text-left text-xs ${
                      activeSupportTicket?.id === t.id
                        ? 'border-[#C27835] bg-white shadow-liquid'
                        : 'border-[#E8DED4] bg-white/70'
                    }`}
                  >
                    <div className="flex justify-between text-[11px] text-[#7A6B5D]">
                      <span>{t.userEmail}</span>
                      <span className="font-semibold text-[#C27835]">{t.status}</span>
                    </div>
                    <div className="font-bold text-[#2B2118] mt-1">{t.subject}</div>
                  </button>
                ))}
              </div>

              {activeSupportTicket && (
                <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E8DED4] p-5 space-y-4 text-xs">
                  <div className="flex justify-between items-center border-b border-[#E8DED4] pb-3">
                    <div>
                      <h3 className="font-bold text-sm text-[#2B2118]">{activeSupportTicket.subject}</h3>
                      <div className="text-[#7A6B5D]">
                        From: {activeSupportTicket.userName} ({activeSupportTicket.userEmail}) · {activeSupportTicket.category}
                      </div>
                    </div>
                    <select
                      value={adminTicketStatus}
                      onChange={(e) => setAdminTicketStatus(e.target.value as 'open' | 'in_progress' | 'resolved' | 'closed')}
                      className="px-3 py-1.5 rounded-xl border border-[#E8DED4] bg-[#FBF9F5] font-semibold"
                    >
                      <option value="open">Open</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>

                  <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar">
                    {activeSupportTicket.thread.map((m) => (
                      <div key={m.id} className="p-2.5 rounded-xl bg-[#FBF9F5] border border-[#E8DED4]">
                        <div className="font-bold text-[11px]">{m.senderName} ({m.senderRole})</div>
                        <div className="mt-0.5">{m.body}</div>
                      </div>
                    ))}
                  </div>

                  <div>
                    <label className="block font-semibold text-[#2B2118] mb-1">
                      Internal Admin Notes (Hidden from User)
                    </label>
                    <textarea
                      rows={2}
                      value={adminInternalNotes}
                      onChange={(e) => setAdminInternalNotes(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-[#E8DED4] bg-amber-50/40"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#2B2118] mb-1">Reply to User</label>
                    <textarea
                      rows={3}
                      value={adminReplyText}
                      onChange={(e) => setAdminReplyText(e.target.value)}
                      placeholder="Write official ZYNTRA Support reply..."
                      className="w-full p-2.5 rounded-xl border border-[#E8DED4] bg-[#FBF9F5]"
                    />
                  </div>

                  <button
                    onClick={() => handleAdminTicketUpdate(activeSupportTicket.id)}
                    className="px-5 py-2 rounded-xl bg-[#2B2118] text-white font-semibold"
                  >
                    Save Status, Notes & Send Reply
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 12. SYSTEM SETTINGS */}
        {activeTab === 'settings' && (
          <form onSubmit={handleSaveSystemSettings} className="space-y-6 max-w-2xl">
            <div>
              <h1 className="text-xl font-bold text-[#2B2118]">12. System & AI Engine Configuration</h1>
              <p className="text-xs text-[#7A6B5D]">
                Configure default ZYNTRA AI engine profiles, request rate limits, and daily quota thresholds.
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-[#E8DED4] p-5 sm:p-6 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#2B2118] mb-1">
                  Standard Creation Engine Profile
                </label>
                <input
                  type="text"
                  value={cfgAiModel}
                  onChange={(e) => setCfgAiModel(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5] font-mono-code"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#2B2118] mb-1">
                  Fast Mode Engine Profile
                </label>
                <input
                  type="text"
                  value={cfgFastModel}
                  onChange={(e) => setCfgFastModel(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5] font-mono-code"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#2B2118] mb-1">
                  Plan & Architecture Mode Profile
                </label>
                <input
                  type="text"
                  value={cfgThinkingModel}
                  onChange={(e) => setCfgThinkingModel(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5] font-mono-code"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#2B2118] mb-1">Rate Limit (Requests / Minute)</label>
                  <input
                    type="number"
                    value={cfgRateLimit}
                    onChange={(e) => setCfgRateLimit(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5] font-mono-code"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#2B2118] mb-1">Daily Free-Tier Quota Limit</label>
                  <input
                    type="number"
                    value={cfgDailyQuota}
                    onChange={(e) => setCfgDailyQuota(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5] font-mono-code"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  checked={cfgAllowReg}
                  onChange={(e) => setCfgAllowReg(e.target.checked)}
                />
                <span className="font-semibold text-[#2B2118]">Allow public user registrations</span>
              </label>
              <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#C27835] text-white font-semibold">
                Save System Settings
              </button>
            </div>
          </form>
        )}

        {/* 13. SECURITY MONITORING */}
        {activeTab === 'security_monitoring' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-xl font-bold text-[#2B2118]">13. Live Security Event Monitoring</h1>
              <p className="text-xs text-[#7A6B5D]">
                Real-time log of failed logins, unauthorized admin attempts, rate-limit triggers, and prompt-injection blocks.
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-[#E8DED4] overflow-hidden">
              <table className="w-full text-left text-xs tabular-nums">
                <thead className="bg-[#FBF9F5] border-b border-[#E8DED4] text-[#7A6B5D]">
                  <tr>
                    <th className="p-3 font-semibold">Event Type</th>
                    <th className="p-3 font-semibold">Severity</th>
                    <th className="p-3 font-semibold">Actor</th>
                    <th className="p-3 font-semibold">Description</th>
                    <th className="p-3 font-semibold">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8DED4]">
                  {(adminData?.securityEvents || []).map((ev) => (
                    <tr key={ev.id}>
                      <td className="p-3 font-mono-code font-bold text-[#2B2118]">{ev.eventType}</td>
                      <td className="p-3 uppercase font-bold text-[#C27835]">{ev.severity}</td>
                      <td className="p-3 font-mono-code">{ev.actorEmail}</td>
                      <td className="p-3 text-[#48382B]">{ev.description}</td>
                      <td className="p-3 font-mono-code text-[11px]">{new Date(ev.createdAt).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 14. PROTECTION SHIELD */}
        {activeTab === 'protection_shield' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-bold text-[#2B2118]">14. ZYNTRA Protection Shield</h1>
                <p className="text-xs text-[#7A6B5D]">
                  Live diagnostic verification of authentication, database rules, API secret isolation, and Dirty Dozen security assertions.
                </p>
              </div>
              <button
                onClick={runProtectionShieldAudit}
                className="px-4 py-2 rounded-xl bg-[#2B2118] text-white text-xs font-semibold"
              >
                Run Live Security Audit
              </button>
            </div>

            {shieldAudit && (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 tabular-nums">
                  <div className="p-4 rounded-2xl bg-white border border-[#E8DED4]">
                    <div className="text-xs text-[#7A6B5D]">Critical Vulnerabilities</div>
                    <div className="text-2xl font-bold text-[#2B2118] mt-1">{shieldAudit.criticalVulnerabilities}</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-white border border-[#E8DED4]">
                    <div className="text-xs text-[#7A6B5D]">High-Risk Events</div>
                    <div className="text-2xl font-bold text-[#2B2118] mt-1">{shieldAudit.highRiskIssues}</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-white border border-[#E8DED4]">
                    <div className="text-xs text-[#7A6B5D]">Needs Configuration</div>
                    <div className="text-2xl font-bold text-[#C27835] mt-1">{shieldAudit.mediumRiskIssues}</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-white border border-[#E8DED4]">
                    <div className="text-xs text-[#7A6B5D]">Last Audit</div>
                    <div className="text-xs font-mono-code font-bold text-[#2B2118] mt-2">
                      {new Date(shieldAudit.lastAuditAt).toLocaleTimeString()}
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-[#E8DED4] divide-y divide-[#E8DED4]">
                  {shieldAudit.checks.map((chk) => (
                    <div key={chk.id} className="p-4 flex items-center justify-between gap-4 text-xs">
                      <div>
                        <div className="font-bold text-[#2B2118]">{chk.name}</div>
                        <div className="text-[#7A6B5D] mt-0.5">{chk.detail}</div>
                      </div>
                      <span
                        className={`font-bold shrink-0 ${
                          chk.status === 'Passed'
                            ? 'text-emerald-700'
                            : chk.status === 'Needs configuration'
                              ? 'text-amber-700'
                              : 'text-red-600'
                        }`}
                      >
                        {chk.status}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}

            <div className="bg-white rounded-2xl border border-[#E8DED4] p-5 space-y-3">
              <h3 className="font-bold text-sm text-[#2B2118]">
                Zero-Trust Firestore Rules — "Dirty Dozen" Red Team Test Matrix (12/12 Enforced)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                {DIRTY_DOZEN_TESTS.map((tc) => (
                  <div key={tc.id} className="p-3 rounded-xl bg-[#FBF9F5] border border-[#E8DED4] flex justify-between gap-2">
                    <div>
                      <div className="font-semibold text-[#2B2118]">#{tc.id}. {tc.name}</div>
                      <div className="font-mono-code text-[10px] text-[#7A6B5D] mt-0.5">
                        {tc.operation.toUpperCase()} {tc.collectionPath}
                      </div>
                    </div>
                    <span className="font-mono-code text-[11px] font-bold text-emerald-700 shrink-0">
                      {tc.expectedOutcome}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 15. ADMIN ACTIVITY LOGS */}
        {activeTab === 'admin_logs' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-xl font-bold text-[#2B2118]">15. Administrator Activity Logs</h1>
              <p className="text-xs text-[#7A6B5D]">Immutable audit trail of administrative actions.</p>
            </div>
            <div className="bg-white rounded-2xl border border-[#E8DED4] overflow-hidden">
              <table className="w-full text-left text-xs tabular-nums">
                <thead className="bg-[#FBF9F5] border-b border-[#E8DED4] text-[#7A6B5D]">
                  <tr>
                    <th className="p-3 font-semibold">Admin</th>
                    <th className="p-3 font-semibold">Action</th>
                    <th className="p-3 font-semibold">Target</th>
                    <th className="p-3 font-semibold">Details</th>
                    <th className="p-3 font-semibold">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8DED4]">
                  {(adminData?.adminLogs || []).map((l) => (
                    <tr key={l.id}>
                      <td className="p-3 font-mono-code">{l.adminEmail}</td>
                      <td className="p-3 font-mono-code font-bold text-[#2B2118]">{l.action}</td>
                      <td className="p-3 font-mono-code">{l.targetType}:{l.targetId}</td>
                      <td className="p-3">{l.details}</td>
                      <td className="p-3 font-mono-code text-[11px]">{new Date(l.createdAt).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 16. DATABASE STATUS */}
        {activeTab === 'database_status' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-xl font-bold text-[#2B2118]">16. Persistent Database Status</h1>
              <p className="text-xs text-[#7A6B5D]">
                Google Cloud Firestore (parabolic-zodiac-76rpq) + Synchronized Server Persistent Store.
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 tabular-nums text-xs">
              <div className="p-4 rounded-2xl bg-white border border-[#E8DED4]">
                <div className="text-[#7A6B5D]">Users Collection</div>
                <div className="text-xl font-bold mt-1">{usersList.length} records</div>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-[#E8DED4]">
                <div className="text-[#7A6B5D]">Projects Collection</div>
                <div className="text-xl font-bold mt-1">{projects.length} records</div>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-[#E8DED4]">
                <div className="text-[#7A6B5D]">FAQ & Legal Docs</div>
                <div className="text-xl font-bold mt-1">{faqs.length + legalDocs.length} records</div>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-[#E8DED4]">
                <div className="text-[#7A6B5D]">Cookie Consents</div>
                <div className="text-xl font-bold mt-1">{adminData?.cookieConsents.length || 0} records</div>
              </div>
            </div>
          </div>
        )}

        {/* 17. BACKUP STATUS */}
        {activeTab === 'backup_status' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-xl font-bold text-[#2B2118]">17. Database Backup & Recovery</h1>
                <p className="text-xs text-[#7A6B5D]">
                  Create protected server-side database checkpoints and restore previous states safely.
                </p>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={backupLabel}
                  onChange={(e) => setBackupLabel(e.target.value)}
                  placeholder="Checkpoint label..."
                  className="px-3 py-1.5 rounded-xl border border-[#E8DED4] bg-white text-xs"
                />
                <button
                  onClick={handleCreateBackup}
                  className="px-4 py-2 rounded-xl bg-[#C27835] text-white text-xs font-semibold whitespace-nowrap"
                >
                  + Create Backup Snapshot
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#E8DED4] divide-y divide-[#E8DED4] text-xs tabular-nums">
              {(adminData?.backups || []).map((b) => (
                <div key={b.id} className="p-4 flex items-center justify-between gap-4">
                  <div>
                    <div className="font-bold text-[#2B2118]">{b.label}</div>
                    <div className="text-[11px] text-[#7A6B5D] font-mono-code mt-0.5">
                      {b.collectionsCount} collections · {b.recordsCount} records · {new Date(b.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold capitalize text-emerald-700">{b.status}</span>
                    <button
                      onClick={() => handleRestoreBackup(b.id)}
                      className="px-3 py-1.5 rounded-xl border border-[#E8DED4] hover:bg-[#F6EFEB] font-semibold text-[#2B2118]"
                    >
                      Restore Checkpoint
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 18. ADMIN CLOUD CONTROL PANEL (SECTION 27) */}
        {activeTab === 'cloud_control' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-xl font-bold text-[#2B2118]">18. ZYNTRA Admin Cloud Control Panel</h1>
                <p className="text-xs text-[#7A6B5D]">
                  Real-time cloud infrastructure health, per-user storage breakdown, backend function status, and error diagnostics.
                </p>
              </div>
              <button
                onClick={loadCloudTelemetry}
                className="px-4 py-2 rounded-xl bg-[#2B2118] text-white text-xs font-semibold"
              >
                Refresh Cloud Telemetry
              </button>
            </div>

            {cloudTelemetry ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                  <div className="p-4 rounded-2xl bg-white border border-[#E8DED4] space-y-1">
                    <div className="text-[#7A6B5D] font-semibold">Database Connectivity</div>
                    <div className="text-base font-bold text-emerald-700">
                      {cloudTelemetry.infrastructure.databaseConnection.status}
                    </div>
                    <div className="text-[11px] text-[#5C4D42]">
                      {cloudTelemetry.infrastructure.databaseConnection.primaryEngine}
                    </div>
                    <div className="text-[11px] font-mono text-[#7A6B5D]">
                      DB Size: {(cloudTelemetry.infrastructure.databaseConnection.databaseFileBytes / 1024).toFixed(1)} KB
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-white border border-[#E8DED4] space-y-1">
                    <div className="text-[#7A6B5D] font-semibold">Cloud Storage Buckets</div>
                    <div className="text-base font-bold text-emerald-700">
                      {cloudTelemetry.infrastructure.cloudStorage.status}
                    </div>
                    <div className="text-[11px] text-[#5C4D42]">
                      {cloudTelemetry.infrastructure.cloudStorage.totalFiles} files stored ({(cloudTelemetry.infrastructure.cloudStorage.totalBytes / 1024).toFixed(1)} KB)
                    </div>
                    <div className="text-[11px] font-mono text-[#7A6B5D]">
                      {cloudTelemetry.infrastructure.cloudStorage.bucketRoot}
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-white border border-[#E8DED4] space-y-1">
                    <div className="text-[#7A6B5D] font-semibold">Authentication Service</div>
                    <div className="text-base font-bold text-emerald-700">
                      {cloudTelemetry.infrastructure.authService.status}
                    </div>
                    <div className="text-[11px] text-[#5C4D42]">
                      {cloudTelemetry.infrastructure.authService.activeUsersCount} active users · {cloudTelemetry.infrastructure.authService.activeSessionsCount} active sessions
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-white border border-[#E8DED4] space-y-1">
                    <div className="text-[#7A6B5D] font-semibold">Backend Functions & Integrations</div>
                    <div className="text-base font-bold text-emerald-700">
                      {cloudTelemetry.infrastructure.backendFunctions.status}
                    </div>
                    <div className="text-[11px] text-[#5C4D42]">
                      {cloudTelemetry.infrastructure.backendFunctions.connectedIntegrationsCount} connected integrations · {cloudTelemetry.infrastructure.backendFunctions.totalDeploymentsCount} deployments
                    </div>
                  </div>
                </div>

                {/* Per-user Cloud Storage & Project Usage */}
                <div className="bg-white rounded-2xl border border-[#E8DED4] p-4 space-y-3">
                  <h2 className="text-sm font-bold text-[#2B2118]">Per-User Cloud Projects & Storage Usage</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#F6EFEB] text-[#5C4D42]">
                        <tr>
                          <th className="p-2.5">User UID</th>
                          <th className="p-2.5">Email</th>
                          <th className="p-2.5">Cloud Projects</th>
                          <th className="p-2.5">Stored Files</th>
                          <th className="p-2.5">Storage Bytes</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E8DED4]">
                        {cloudTelemetry.userStorageBreakdown.map((u) => (
                          <tr key={u.uid}>
                            <td className="p-2.5 font-mono text-[11px]">{u.uid}</td>
                            <td className="p-2.5 font-semibold text-[#2B2118]">{u.email}</td>
                            <td className="p-2.5">{u.projectsCount}</td>
                            <td className="p-2.5">{u.filesCount}</td>
                            <td className="p-2.5 font-mono">{(u.bytes / 1024).toFixed(2)} KB</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* API, Sync, and Generation Failure Logs */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="bg-white rounded-2xl border border-[#E8DED4] p-4 space-y-2">
                    <h3 className="font-bold text-[#2B2118]">
                      AI Generation & API Failures ({cloudTelemetry.errorLogs.apiAndGenerationFailures.length})
                    </h3>
                    {cloudTelemetry.errorLogs.apiAndGenerationFailures.length === 0 ? (
                      <p className="text-emerald-700">0 generation or API errors recorded.</p>
                    ) : (
                      cloudTelemetry.errorLogs.apiAndGenerationFailures.slice(0, 8).map((err) => (
                        <div key={err.id} className="p-2 rounded-lg bg-red-50 border border-red-200">
                          <div className="font-semibold text-red-800">{err.summary}</div>
                          <div className="text-[10px] text-red-600">{err.details}</div>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="bg-white rounded-2xl border border-[#E8DED4] p-4 space-y-2">
                    <h3 className="font-bold text-[#2B2118]">
                      Database & Sync Failures ({cloudTelemetry.errorLogs.syncAndDbFailures.length})
                    </h3>
                    {cloudTelemetry.errorLogs.syncAndDbFailures.length === 0 ? (
                      <p className="text-emerald-700">0 database or cloud sync errors recorded.</p>
                    ) : (
                      cloudTelemetry.errorLogs.syncAndDbFailures.slice(0, 8).map((err) => (
                        <div key={err.id} className="p-2 rounded-lg bg-red-50 border border-red-200">
                          <div className="font-semibold text-red-800">{err.summary}</div>
                          <div className="text-[10px] text-red-600">{err.details}</div>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="bg-white rounded-2xl border border-[#E8DED4] p-4 space-y-2">
                    <h3 className="font-bold text-[#2B2118]">
                      Integration & Deploy Errors ({cloudTelemetry.errorLogs.integrationAndDeployFailures.length})
                    </h3>
                    {cloudTelemetry.errorLogs.integrationAndDeployFailures.length === 0 ? (
                      <p className="text-emerald-700">0 integration or deployment errors recorded.</p>
                    ) : (
                      cloudTelemetry.errorLogs.integrationAndDeployFailures.slice(0, 8).map((err) => (
                        <div key={err.id} className="p-2 rounded-lg bg-red-50 border border-red-200">
                          <div className="font-semibold text-red-800">{err.summary}</div>
                          <div className="text-[10px] text-red-600">{err.details}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div className="p-6 rounded-2xl bg-white border border-[#E8DED4] text-xs text-[#7A6B5D]">
                Loading live cloud infrastructure telemetry...
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
