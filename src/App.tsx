/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { signInWithPopup, onAuthStateChanged, signOut } from 'firebase/auth';
import {
  auth,
  db,
  googleProvider,
  doc,
  setDoc,
  serverTimestamp,
  OperationType,
  handleFirestoreError,
  testFirestoreConnection,
  sanitizeId,
  truncateString,
  BLUEPRINT_CONSTRAINTS,
} from './firebase';
import {
  UserAccountRecord,
  ProjectRecord,
  StoreProductRecord,
  CustomerInquiryRecord,
  PromotionCouponRecord,
  FaqEntryRecord,
  LegalDocumentRecord,
  AnnouncementRecord,
  SupportTicketRecord,
  SecurityEventRecord,
  AdminLogRecord,
  BackupSnapshotRecord,
  CookieConsentRecord,
  EmailNotificationLog,
  AiBuildExplanationReport,
  CloudStoredFileRecord,
  CloudActivityRecord,
  DeploymentRecord,
  IntegrationConnectorRecord,
  INITIAL_PROJECTS,
  INITIAL_PRODUCTS,
  INITIAL_INQUIRIES,
  INITIAL_PROMOTIONS,
  INITIAL_FAQS,
  INITIAL_LEGAL_DOCS,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_INTEGRATION_CONNECTORS,
} from './initialData';
import {
  FaqPublicView,
  LegalDocumentPublicView,
  SupportCenterView,
} from './components/LegalAndSupportViews';
import { AdminPortalView } from './components/AdminPortalView';
import {
  AiBuildExplanationPanel,
  CloudDashboardView,
  FigmaImportModal,
  GitHubIntegrationModal,
  DeploymentCenterModal,
  IntegrationsMarketplaceView,
} from './components/CloudAndIntegrationsViews';

type ActiveScreen =
  | 'home'
  | 'projects'
  | 'workspace'
  | 'cloud'
  | 'integrations'
  | 'business'
  | 'account'
  | 'faq'
  | 'terms'
  | 'privacy'
  | 'cookies'
  | 'help'
  | 'support'
  | 'admin';

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  modelUsed?: string;
  fileUpdated?: string;
  buildReport?: AiBuildExplanationReport;
  timestamp: string;
}

export default function App() {
  const [activeScreen, setActiveScreen] = useState<ActiveScreen>('home');

  // Auth & User State
  const [currentUser, setCurrentUser] = useState<UserAccountRecord | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(() => localStorage.getItem('zyntra_token'));
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'verify' | 'reset'>('login');
  const [authFullName, setAuthFullName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authConfirmPassword, setAuthConfirmPassword] = useState('');
  const [authAcceptTerms, setAuthAcceptTerms] = useState(false);
  const [authAcceptPrivacy, setAuthAcceptPrivacy] = useState(false);
  const [authOtpCode, setAuthOtpCode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authInfoBanner, setAuthInfoBanner] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // Core Persistent Platform Data
  const [projects, setProjects] = useState<ProjectRecord[]>(INITIAL_PROJECTS);
  const [products, setProducts] = useState<StoreProductRecord[]>(INITIAL_PRODUCTS);
  const [inquiries, setInquiries] = useState<CustomerInquiryRecord[]>(INITIAL_INQUIRIES);
  const [promotions, setPromotions] = useState<PromotionCouponRecord[]>(INITIAL_PROMOTIONS);
  const [faqs, setFaqs] = useState<FaqEntryRecord[]>(INITIAL_FAQS);
  const [legalDocs, setLegalDocs] = useState<LegalDocumentRecord[]>(INITIAL_LEGAL_DOCS);
  const [announcements, setAnnouncements] = useState<AnnouncementRecord[]>(INITIAL_ANNOUNCEMENTS);
  const [supportTickets, setSupportTickets] = useState<SupportTicketRecord[]>([]);
  const [aiStatus, setAiStatus] = useState({
    configured: true,
    provider: 'ZYNTRA Server-Side AI Engine',
    activeModel: 'Standard Engine',
    fastModel: 'Fast Engine',
    thinkingModel: 'Plan Engine',
    rateLimitPerMinute: 15,
    dailyQuotaLimit: 250,
    quotaUsage: {
      dateKey: new Date().toISOString().slice(0, 10),
      totalRequestsToday: 0,
      failedRequestsToday: 0,
      lastRequestAt: null as string | null,
    },
  });
  const [systemSettings, setSystemSettings] = useState({
    aiModel: 'Standard Engine',
    fastModel: 'Fast Engine',
    thinkingModel: 'Plan Engine',
    rateLimitPerMinute: 15,
    dailyQuotaLimit: 250,
    maintenanceMode: false,
    allowRegistrations: true,
    backupSchedule: 'Daily 02:00 UTC + Manual Snapshots',
    updatedAt: new Date().toISOString(),
  });
  const [adminData, setAdminData] = useState<{
    users: UserAccountRecord[];
    securityEvents: SecurityEventRecord[];
    adminLogs: AdminLogRecord[];
    backups: BackupSnapshotRecord[];
    cookieConsents: CookieConsentRecord[];
    emailsOutbox: EmailNotificationLog[];
  } | null>(null);

  // Cloud Backend, Storage, Deployments & Integrations State (Sections 25-35)
  const [cloudFiles, setCloudFiles] = useState<CloudStoredFileRecord[]>([]);
  const [cloudActivity, setCloudActivity] = useState<CloudActivityRecord[]>([]);
  const [deployments, setDeployments] = useState<DeploymentRecord[]>([]);
  const [integrations, setIntegrations] = useState<IntegrationConnectorRecord[]>(INITIAL_INTEGRATION_CONNECTORS);
  const [cloudSaveState, setCloudSaveState] = useState<
    'Saved to cloud' | 'Saving' | 'Syncing' | 'Save failed' | 'Offline'
  >('Saved to cloud');
  const [cloudMetrics, setCloudMetrics] = useState({
    databaseConnected: true,
    firestoreProjectId: 'parabolic-zodiac-76rpq',
    firestoreDatabaseId: 'ai-studio-0f5c4d71-a840-4663-84a1-99bdb97f0cb6',
    storageBucketStatus: 'Online (Private Per-User Vault)',
    totalStorageBytes: 0,
    userStorageBytes: 0,
    totalStoredFiles: 0,
    lastBackupAt: null as string | null,
    backupsCount: 1,
  });
  const [figmaModalOpen, setFigmaModalOpen] = useState(false);
  const [githubModalOpen, setGithubModalOpen] = useState(false);
  const [deployModalOpen, setDeployModalOpen] = useState(false);
  const [modalTargetProject, setModalTargetProject] = useState<ProjectRecord | null>(null);

  // Global Toast Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const notify = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 4000);
  };

  // Cookie Consent State
  const [cookieConsentGiven, setCookieConsentGiven] = useState<boolean>(() =>
    Boolean(localStorage.getItem('zyntra_cookie_consent'))
  );
  const [cookieModalOpen, setCookieModalOpen] = useState(false);
  const [cookiePrefs, setCookiePrefs] = useState({
    essential: true,
    preferences: true,
    analytics: false,
    marketing: false,
  });

  // Home Screen State
  const [homePrompt, setHomePrompt] = useState('');
  const [homeMode, setHomeMode] = useState<'thinking' | 'fast'>('thinking');
  const [homeAttachedName, setHomeAttachedName] = useState<string | null>(null);
  const [homeAttachedBase64, setHomeAttachedBase64] = useState<string | null>(null);
  const [homeAttachedMime, setHomeAttachedMime] = useState<string | null>(null);
  const [homeMicActive, setHomeMicActive] = useState(false);
  const [createProjectModalOpen, setCreateProjectModalOpen] = useState(false);
  const [newProjName, setNewProjName] = useState('');
  const [newProjDesc, setNewProjDesc] = useState('');
  const [newProjCategory, setNewProjCategory] = useState('Online Store');
  const [newProjTrack, setNewProjTrack] = useState<'business' | 'anything'>('business');
  const [modalCategoryFilter, setModalCategoryFilter] = useState<'all' | 'business' | 'anything'>('all');

  // Projects Screen State
  const [projectsViewLayout, setProjectsViewLayout] = useState<'grid' | 'list'>('grid');
  const [projectsFilterCat, setProjectsFilterCat] = useState<'all' | 'business' | 'anything' | 'published' | 'draft'>('all');
  const [projectsSearch, setProjectsSearch] = useState('');
  const [projectsSort, setProjectsSort] = useState<'recent' | 'name' | 'published'>('recent');
  const [openMenuProjectId, setOpenMenuProjectId] = useState<string | null>(null);
  const [renameTargetProject, setRenameTargetProject] = useState<ProjectRecord | null>(null);
  const [renameInputValue, setRenameInputValue] = useState('');

  // Mobile Navigation & Workspace Pane State
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileWorkspacePane, setMobileWorkspacePane] = useState<'chat' | 'stage'>('stage');
  const [isMobileInputFocused, setIsMobileInputFocused] = useState(false);

  // Creation Workspace State
  const [activeProjectId, setActiveProjectId] = useState<string>('');
  const [workspaceTab, setWorkspaceTab] = useState<'preview' | 'code' | '3d'>('preview');
  const [previewBreakpoint, setPreviewBreakpoint] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [previewIframeKey, setPreviewIframeKey] = useState(0);
  const [projectDropdownOpen, setProjectDropdownOpen] = useState(false);
  const [workspacePrompt, setWorkspacePrompt] = useState('');
  const [ workspaceMode, setWorkspaceMode ] = useState<'thinking' | 'fast'>('thinking');
  const [ aiEngineChoice, setAiEngineChoice ] = useState<'dual' | 'agent' | 'standard'>('dual');
  const [ agentPipelineStage, setAgentPipelineStage ] = useState<'ui' | 'coding' | null>(null);
  const [ targetPlatformChoice, setTargetPlatformChoice ] = useState<'web' | 'android'>('web');
  const [ agentRetrySeconds, setAgentRetrySeconds ] = useState<number>(0);
  const [ workspaceMicActive, setWorkspaceMicActive ] = useState(false);
  const [ speechInterimTranscript, setSpeechInterimTranscript ] = useState('');
  const [ speechLang, setSpeechLang ] = useState<'en-US' | 'en-IN' | 'hi-IN' | 'es-ES'>('en-US');
  const [ speechAutoExecute, setSpeechAutoExecute ] = useState<boolean>(true);
  const [ speechStatusNotice, setSpeechStatusNotice ] = useState<string | null>(null);
  const wsRecognitionRef = useRef<{
    stop: () => void;
    abort: () => void;
  } | null>(null);
  const speechAutoRunTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const speechAccumulatedRef = useRef<string>('');
  const [ workspaceGenerating, setWorkspaceGenerating ] = useState(false);
  const [ workspaceError, setWorkspaceError ] = useState<string | null>(null);
  const [ wsAttachedName, setWsAttachedName ] = useState<string | null>(null);
  const [ wsAttachedBase64, setWsAttachedBase64 ] = useState<string | null>(null);
  const [ wsAttachedMime, setWsAttachedMime ] = useState<string | null>(null);
  const [ selectedCodeFileIdx, setSelectedCodeFileIdx ] = useState(0);
  const [ versionDrawerOpen, setVersionDrawerOpen ] = useState(false);
  const [ shareModalOpen, setShareModalOpen ] = useState(false);
  const [ inviteEmail, setInviteEmail ] = useState('');
  const [ inviteSent, setInviteSent ] = useState(false);
  const [ publishModalOpen, setPublishModalOpen ] = useState(false);
  const [ releaseNoteInput, setReleaseNoteInput ] = useState('v1.0 - Published in ZYNTRA Creation Workspace');
  const [ publishSuccess, setPublishSuccess ] = useState(false);
  const [ chatHistory, setChatHistory ] = useState<ChatMessage[]>([]);

  // Business Management Suite State
  const [suiteView, setSuiteView] = useState<'overview' | 'products' | 'inquiries' | 'promotions' | 'profile' | 'settings'>('overview');
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Partial<StoreProductRecord> | null>(null);
  const [inquiryFilter, setInquiryFilter] = useState('all');
  const [replyingInquiryId, setReplyingInquiryId] = useState<string | null>(null);
  const [inquiryReplyText, setInquiryReplyText] = useState('');
  const [newInquiryModalOpen, setNewInquiryModalOpen] = useState(false);
  const [newInqName, setNewInqName] = useState('');
  const [newInqEmail, setNewInqEmail] = useState('');
  const [newInqCategory, setNewInqCategory] = useState('Customer Lead');
  const [newInqMessage, setNewInqMessage] = useState('');
  const [businessProfileForm, setBusinessProfileForm] = useState({
    businessName: 'ZYNTRA Storefront',
    tagline: 'Live Commerce & Client Workspace powered by ZYNTRA',
    currency: 'USD',
    supportEmail: 'support@zyntra.app',
    customDomain: 'store.zyntra.app',
  });
  const [newPromoCode, setNewPromoCode] = useState('');
  const [newPromoDesc, setNewPromoDesc] = useState('');
  const [newPromoDiscount, setNewPromoDiscount] = useState(15);
  const [promoModalOpen, setPromoModalOpen] = useState(false);

  // Account & Preferences State
  const [accountTab, setAccountTab] = useState<'profile' | 'appearance' | 'notifications' | 'security' | 'integrations'>('profile');
  const [profileNameInput, setProfileNameInput] = useState('');
  const [profileBioInput, setProfileBioInput] = useState('');
  const [themePreference, setThemePreference] = useState<'light' | 'dark' | 'system'>('light');
  const [notifyInquiries, setNotifyInquiries] = useState(true);
  const [notifyDeployments, setNotifyDeployments] = useState(true);
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmNewPasswordInput, setConfirmNewPasswordInput] = useState('');

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) || projects[0],
    [projects, activeProjectId]
  );

  // Build a real, working, clickable HTTP URL for any project
  const getFullPublishedUrl = (proj?: ProjectRecord | null): string => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    if (!proj) return `${origin}/hosted/live-app`;
    const raw = (proj.publishedUrl || '').trim();
    if (raw.startsWith('http://') || raw.startsWith('https://')) {
      return raw;
    }
    const slugPath = raw.startsWith('/hosted/')
      ? raw
      : `/hosted/${proj.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || proj.id}`;
    return `${origin}${slugPath}`;
  };

  // Automatically hide mobile bottom dock when typing in any input/textarea (prevents soft keyboard overlap)
  useEffect(() => {
    const handleFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const tag = target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || target.isContentEditable) {
        setIsMobileInputFocused(true);
      }
    };
    const handleFocusOut = () => {
      setTimeout(() => {
        const active = document.activeElement as HTMLElement | null;
        const tag = active?.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA' && !active?.isContentEditable) {
          setIsMobileInputFocused(false);
        }
      }, 120);
    };
    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('focusout', handleFocusOut);
    return () => {
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('focusout', handleFocusOut);
    };
  }, []);

  // Apply Dark / Light Theme to documentElement
  useEffect(() => {
    const root = document.documentElement;
    if (themePreference === 'dark') {
      root.classList.add('dark');
    } else if (themePreference === 'light') {
      root.classList.remove('dark');
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.toggle('dark', prefersDark);
    }
  }, [themePreference]);

  // Helper headers for API calls
  const getHeaders = (overrideToken?: string | null, overrideUser?: UserAccountRecord | null) => {
    const tok = overrideToken !== undefined ? overrideToken : authToken;
    const usr = overrideUser !== undefined ? overrideUser : currentUser;
    return {
      'Content-Type': 'application/json',
      ...(tok ? { 'x-zyntra-token': tok } : {}),
      ...(usr ? { 'x-zyntra-uid': usr.uid, 'x-zyntra-email': usr.email } : {}),
    };
  };

  // Load Bootstrap Data from Server
  const fetchBootstrapData = async (overrideToken?: string | null, overrideUser?: UserAccountRecord | null) => {
    try {
      const res = await fetch('/api/bootstrap', {
        headers: getHeaders(overrideToken, overrideUser),
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.projects) setProjects(data.projects);
      if (data.products) setProducts(data.products);
      if (data.inquiries) setInquiries(data.inquiries);
      if (data.promotions) setPromotions(data.promotions);
      if (data.businessProfile) {
        setBusinessProfileForm({
          businessName: data.businessProfile.businessName || 'ZYNTRA Storefront',
          tagline: data.businessProfile.tagline || '',
          currency: data.businessProfile.currency || 'USD',
          supportEmail: data.businessProfile.supportEmail || 'support@zyntra.app',
          customDomain: data.businessProfile.customDomain || 'store.zyntra.app',
        });
      }
      if (data.faqs) setFaqs(data.faqs);
      if (data.legalDocs) setLegalDocs(data.legalDocs);
      if (data.announcements) setAnnouncements(data.announcements);
      if (data.supportTickets) setSupportTickets(data.supportTickets);
      if (data.aiStatus) setAiStatus(data.aiStatus);
      if (data.systemSettings) setSystemSettings(data.systemSettings);
      if (data.adminData !== undefined) setAdminData(data.adminData);
      if (data.cloudFiles) setCloudFiles(data.cloudFiles);
      if (data.cloudActivity) setCloudActivity(data.cloudActivity);
      if (data.deployments) setDeployments(data.deployments);
      if (data.integrations) setIntegrations(data.integrations);
      if (data.cloudMetrics) setCloudMetrics(data.cloudMetrics);
      setCloudSaveState(navigator.onLine ? 'Saved to cloud' : 'Offline');
    } catch (err) {
      console.error('Bootstrap sync error:', err);
      setCloudSaveState(navigator.onLine ? 'Save failed' : 'Offline');
    }
  };

  // Listen for real-time customer inquiries submitted inside any Live Preview iframe
  useEffect(() => {
    const handleIframeMessage = async (event: MessageEvent) => {
      if (event.data && event.data.type === 'ZYNTRA_LIVE_INQUIRY' && event.data.payload) {
        const { customerName, customerEmail, category, message } = event.data.payload;
        try {
          const res = await fetch('/api/inquiries', {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({ customerName, customerEmail, category, message }),
          });
          if (res.ok) {
            await fetchBootstrapData();
            notify(`New live inquiry from ${customerName} saved to Business Suite Inbox!`);
          }
        } catch (err) {
          console.error('Failed to record live preview inquiry:', err);
        }
      }
    };
    window.addEventListener('message', handleIframeMessage);
    return () => window.removeEventListener('message', handleIframeMessage);
  }, [authToken, currentUser]);

  // Reset native window scroll position cleanly when switching top-level screens
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [activeScreen]);

  // Mandatory Firestore Connection Check + Firebase Auth State Listener on Boot
  useEffect(() => {
    testFirestoreConnection();
    fetchBootstrapData();

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser && fbUser.email) {
        try {
          const res = await fetch('/api/auth/oauth-sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              uid: fbUser.uid,
              email: fbUser.email,
              fullName: fbUser.displayName || fbUser.email.split('@')[0],
              emailVerified: fbUser.emailVerified,
            }),
          });
          if (res.ok) {
            const syncData = await res.json();
            setCurrentUser(syncData.user);
            setAuthToken(syncData.token);
            localStorage.setItem('zyntra_token', syncData.token);
            setProfileNameInput(syncData.user.fullName);
            setProfileBioInput(syncData.user.bio);
            setThemePreference(syncData.user.theme || 'light');
            await fetchBootstrapData(syncData.token, syncData.user);

            // Also sync verified profile to Firestore with defensive constraints
            if (fbUser.emailVerified) {
              const safeUid = sanitizeId(fbUser.uid);
              try {
                await setDoc(
                  doc(db, 'users', safeUid),
                  {
                    uid: safeUid,
                    fullName: truncateString(
                      syncData.user.fullName || 'ZYNTRA Creator',
                      BLUEPRINT_CONSTRAINTS.USER_FULLNAME_MAX
                    ),
                    email: truncateString(fbUser.email, BLUEPRINT_CONSTRAINTS.EMAIL_MAX_LENGTH),
                    bio: truncateString(syncData.user.bio || 'Creator', BLUEPRINT_CONSTRAINTS.USER_BIO_MAX),
                    role: syncData.user.role === 'admin' ? 'admin' : 'user',
                    status: 'active',
                    verified: true,
                    plan: syncData.user.plan || 'Free Tier',
                    theme: syncData.user.theme || 'light',
                    notifyInquiries: true,
                    notifyDeployments: true,
                    createdAt: serverTimestamp(),
                    updatedAt: serverTimestamp(),
                  },
                  { merge: true }
                );
              } catch (fsErr) {
                // Only throw handleFirestoreError if unexpected permission error
                console.warn('Firestore profile sync warning:', fsErr);
              }
            }
          }
        } catch (err) {
          console.error('OAuth sync error:', err);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  // Google Sign-In via Firebase Popup
  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      setAuthModalOpen(false);
      notify('Welcome to ZYNTRA! Signed in with Google.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google Sign-In was cancelled or failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  // Standard Email/Password Auth Handlers
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthInfoBanner(null);
    setAuthLoading(true);

    try {
      if (authMode === 'register') {
        if (authPassword !== authConfirmPassword) {
          setAuthError('Passwords do not match.');
          setAuthLoading(false);
          return;
        }
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullName: authFullName,
            email: authEmail,
            password: authPassword,
            acceptTerms: authAcceptTerms,
            acceptPrivacy: authAcceptPrivacy,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setAuthError(data.error);
        } else {
          setCurrentUser(data.user);
          setAuthToken(data.token);
          localStorage.setItem('zyntra_token', data.token);
          setProfileNameInput(data.user.fullName);
          setProfileBioInput(data.user.bio);
          await fetchBootstrapData(data.token, data.user);
          if (data.verificationRequired) {
            setAuthMode('verify');
            setAuthInfoBanner(
              `${data.message} (${data.verificationOutboxPreview})`
            );
          } else {
            setAuthModalOpen(false);
            notify(data.message);
          }
        }
      } else if (authMode === 'verify') {
        const res = await fetch('/api/auth/verify-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: authEmail, code: authOtpCode }),
        });
        const data = await res.json();
        if (!res.ok) {
          setAuthError(data.error);
        } else {
          setCurrentUser(data.user);
          setAuthModalOpen(false);
          notify(data.message);
          await fetchBootstrapData();
        }
      } else if (authMode === 'login') {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: authEmail, password: authPassword }),
        });
        const data = await res.json();
        if (!res.ok) {
          setAuthError(data.error);
        } else {
          setCurrentUser(data.user);
          setAuthToken(data.token);
          localStorage.setItem('zyntra_token', data.token);
          setProfileNameInput(data.user.fullName);
          setProfileBioInput(data.user.bio);
          setThemePreference(data.user.theme || 'light');
          setAuthModalOpen(false);
          notify(data.message);
          await fetchBootstrapData(data.token, data.user);
        }
      } else if (authMode === 'reset') {
        if (!authOtpCode) {
          const res = await fetch('/api/auth/request-reset', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: authEmail }),
          });
          const data = await res.json();
          if (!res.ok) {
            setAuthError(data.error);
          } else {
            setAuthInfoBanner(`${data.message} (${data.recoveryOutboxPreview})`);
          }
        } else {
          const res = await fetch('/api/auth/confirm-reset', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: authEmail,
              code: authOtpCode,
              newPassword: authPassword,
            }),
          });
          const data = await res.json();
          if (!res.ok) {
            setAuthError(data.error);
          } else {
            setAuthMode('login');
            setAuthOtpCode('');
            setAuthInfoBanner(data.message);
          }
        }
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication request failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch {
      // Ignore if not signed into Firebase popup
    }
    setCurrentUser(null);
    setAuthToken(null);
    localStorage.removeItem('zyntra_token');
    notify('You have been logged out of ZYNTRA.');
    setActiveScreen('home');
  };

  // Cookie Consent Handler
  const saveCookieConsentChoice = async (prefs: typeof cookiePrefs) => {
    setCookiePrefs(prefs);
    setCookieConsentGiven(true);
    setCookieModalOpen(false);
    localStorage.setItem('zyntra_cookie_consent', JSON.stringify({ ...prefs, updatedAt: new Date().toISOString() }));

    try {
      await fetch('/api/cookies/consent', {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ ...prefs, policyVersion: 'v1.4' }),
      });

      if (auth.currentUser?.emailVerified) {
        const consentId = sanitizeId(`consent_${auth.currentUser.uid}`);
        await setDoc(doc(db, 'cookie_consents', consentId), {
          id: consentId,
          userId: sanitizeId(auth.currentUser.uid),
          essential: true,
          preferences: Boolean(prefs.preferences),
          analytics: Boolean(prefs.analytics),
          marketing: Boolean(prefs.marketing),
          policyVersion: 'v1.4',
          userAgent: truncateString(navigator.userAgent, 300),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      console.warn('Cookie consent sync notice:', err);
    }
    notify('Your ZYNTRA cookie consent preferences have been recorded.');
  };

  // File Attachment Reader Helper
  const handleFileAttachmentRead = (
    file: File,
    setName: (n: string) => void,
    setB64: (b: string) => void,
    setMime: (m: string) => void
  ) => {
    const allowed = ['image/png', 'image/jpeg', 'image/webp', 'text/plain', 'text/html', 'application/json'];
    if (!allowed.includes(file.type)) {
      notify('Security Shield: Only PNG, JPG, WEBP, TXT, HTML, or JSON files are permitted.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      notify('Security Shield: File size must be under 4 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setName(file.name);
      setB64(String(reader.result || ''));
      setMime(file.type);
    };
    reader.readAsDataURL(file);
  };

  // Countdown timer for HTTP 429 Retry-After on AI Agent
  useEffect(() => {
    if (agentRetrySeconds <= 0) return;
    const timer = setInterval(() => {
      setAgentRetrySeconds((prev) => {
        if (prev <= 1) {
          setWorkspaceError(null);
          return 0;
        }
        setWorkspaceError(`Agent is busy — try again in ${prev - 1}s`);
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [agentRetrySeconds]);

  // Cleanup Web Speech API instance on unmount
  useEffect(() => {
    return () => {
      if (speechAutoRunTimerRef.current) {
        clearTimeout(speechAutoRunTimerRef.current);
      }
      if (wsRecognitionRef.current) {
        try {
          wsRecognitionRef.current.stop();
        } catch {
          // ignore stop error on unmount
        }
      }
    };
  }, []);

  // Server-Side AI Generation Handler (Supports Dual Agent [UI Agent -> Coding Agent], Coding Agent, and Standard AI)
  const executeGeminiGeneration = async (params: {
    promptText: string;
    mode: 'thinking' | 'fast';
    engineOverride?: 'dual' | 'agent' | 'standard';
    platformOverride?: 'web' | 'android';
    targetProject?: ProjectRecord;
    createNewProject?: boolean;
    imageBase64?: string | null;
    imageMimeType?: string | null;
  }) => {
    const proj = params.createNewProject ? undefined : params.targetProject || activeProject;
    const selectedEngine = params.engineOverride || aiEngineChoice;
    const selectedPlatform = params.platformOverride || targetPlatformChoice;
    setWorkspaceGenerating(true);
    setWorkspaceError(null);
    setWorkspaceTab('preview');
    setMobileWorkspacePane('stage');
    setCloudSaveState('Saving');

    const userMsg: ChatMessage = {
      id: `msg_${Date.now()}_u`,
      sender: 'user',
      text: params.promptText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setChatHistory((prev) => [...prev, userMsg]);

    const isAgentPipeline = selectedEngine === 'dual' || selectedEngine === 'agent';
    const endpoint = isAgentPipeline ? '/api/agent/chat' : '/api/ai/generate';

    let stageTimer: ReturnType<typeof setTimeout> | null = null;
    if (selectedEngine === 'dual') {
      setAgentPipelineStage('ui');
      stageTimer = setTimeout(() => {
        setAgentPipelineStage('coding');
      }, 1800);
    } else if (selectedEngine === 'agent') {
      setAgentPipelineStage('coding');
    } else {
      setAgentPipelineStage(null);
    }

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          prompt: params.promptText,
          mode: params.mode,
          agentWorkflow: selectedEngine === 'dual' ? 'dual' : selectedEngine === 'agent' ? 'coding_only' : 'standard',
          targetPlatform: selectedPlatform,
          projectId: proj?.id,
          projectName: proj?.name || params.promptText.slice(0, 38),
          category:
            selectedPlatform === 'android'
              ? 'Android Mobile App (.APK)'
              : proj?.category || 'Web Applications',
          track: proj?.track || 'anything',
          imageBase64: params.imageBase64,
          imageMimeType: params.imageMimeType,
          currentHtml: proj?.htmlContent,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (res.status === 429) {
          const retryHeader = Number(res.headers.get('Retry-After') || data.retryAfterSeconds || 15);
          const waitSec = Number.isFinite(retryHeader) && retryHeader > 0 ? retryHeader : 15;
          setAgentRetrySeconds(waitSec);
          setWorkspaceError(`Agent is busy — try again in ${waitSec}s`);
        } else {
          setWorkspaceError(data.error || 'AI generation failed.');
        }
        setCloudSaveState('Save failed');
        if (data.preservedPrompt) {
          setWorkspacePrompt(data.preservedPrompt);
        }
      } else {
        if (data.project?.id) {
          setActiveProjectId(data.project.id);
        }

        const aiMsg: ChatMessage = {
          id: `msg_${Date.now()}_ai`,
          sender: 'ai',
          text: data.summary,
          modelUsed:
            selectedEngine === 'dual'
              ? 'UI Design Agent → Coding Agent'
              : selectedEngine === 'agent'
              ? 'AI Coding Agent'
              : 'Standard AI',
          fileUpdated: data.componentFileName,
          buildReport: data.buildReport,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setChatHistory((prev) => [...prev, aiMsg]);
        setWorkspaceTab('preview');
        setMobileWorkspacePane('stage');
        setPreviewIframeKey((prev) => prev + 1);
        await fetchBootstrapData();
        setCloudSaveState('Saved to cloud');

        const syncedProj: ProjectRecord | undefined = data.project || proj;
        // Persist user-owned project to Firestore if authenticated & verified
        if (auth.currentUser?.emailVerified && syncedProj && syncedProj.ownerId === auth.currentUser.uid) {
          const safeProjId = sanitizeId(syncedProj.id);
          try {
            await setDoc(
              doc(db, 'projects', safeProjId),
              {
                id: safeProjId,
                ownerId: sanitizeId(auth.currentUser.uid),
                name: truncateString(syncedProj.name, BLUEPRINT_CONSTRAINTS.PROJECT_NAME_MAX),
                description: truncateString(syncedProj.description, BLUEPRINT_CONSTRAINTS.PROJECT_DESC_MAX),
                category: truncateString(syncedProj.category, BLUEPRINT_CONSTRAINTS.PROJECT_CAT_MAX),
                track: syncedProj.track,
                status: syncedProj.status,
                version: truncateString(syncedProj.version, BLUEPRINT_CONSTRAINTS.PROJECT_VERSION_MAX),
                htmlContent: truncateString(data.htmlContent, BLUEPRINT_CONSTRAINTS.PROJECT_HTML_MAX),
                codeFilesJson: truncateString(JSON.stringify(syncedProj.codeFiles), BLUEPRINT_CONSTRAINTS.PROJECT_CODE_MAX),
                publishedUrl: truncateString(syncedProj.publishedUrl, BLUEPRINT_CONSTRAINTS.PROJECT_URL_MAX),
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              },
              { merge: true }
            );
          } catch (fsErr) {
            console.warn('Firestore project sync notice:', fsErr);
          }
        }
      }
    } catch (err) {
      setWorkspaceError(err instanceof Error ? err.message : 'Network error during AI generation.');
      setCloudSaveState('Save failed');
    } finally {
      if (stageTimer) clearTimeout(stageTimer);
      setAgentPipelineStage(null);
      setWorkspaceGenerating(false);
    }
  };

  // Launch Prompt from Home Screen into Creation Workspace & Automatically Run the New Project
  const handleLaunchHomePrompt = async (promptOverride?: string) => {
    const combinedText = (
      typeof promptOverride === 'string' ? promptOverride : `${homePrompt} ${speechInterimTranscript}`
    ).trim();
    if (!combinedText || workspaceGenerating) return;

    if (speechAutoRunTimerRef.current) {
      clearTimeout(speechAutoRunTimerRef.current);
      speechAutoRunTimerRef.current = null;
    }
    if (wsRecognitionRef.current) {
      try {
        wsRecognitionRef.current.stop();
      } catch {
        // ignore
      }
      wsRecognitionRef.current = null;
    }
    setHomeMicActive(false);
    setWorkspaceMicActive(false);
    setSpeechInterimTranscript('');
    speechAccumulatedRef.current = '';

    setHomePrompt('');
    setChatHistory([]);
    setWorkspaceTab('preview');
    setMobileWorkspacePane('stage');
    setActiveScreen('workspace');

    await executeGeminiGeneration({
      promptText: combinedText,
      mode: homeMode,
      createNewProject: true,
      imageBase64: homeAttachedBase64,
      imageMimeType: homeAttachedMime,
    });
    setHomeAttachedName(null);
    setHomeAttachedBase64(null);
    setHomeAttachedMime(null);
  };

  // Web Speech API Live Dictation Handler (Translates speech into text & automatically runs project)
  const toggleLiveSpeechRecognition = (target: 'workspace' | 'home', langOverride?: 'en-US' | 'en-IN' | 'hi-IN' | 'es-ES') => {
    const isCurrentlyActive = target === 'workspace' ? workspaceMicActive : homeMicActive;

    if (speechAutoRunTimerRef.current) {
      clearTimeout(speechAutoRunTimerRef.current);
      speechAutoRunTimerRef.current = null;
    }

    // If already listening, stop recognition and if text was spoken, automatically execute it!
    if (isCurrentlyActive) {
      if (wsRecognitionRef.current) {
        try {
          wsRecognitionRef.current.stop();
        } catch {
          // ignore
        }
        wsRecognitionRef.current = null;
      }
      const pendingText = (
        target === 'home'
          ? `${homePrompt} ${speechInterimTranscript}`
          : `${workspacePrompt} ${speechInterimTranscript}`
      ).trim();

      setWorkspaceMicActive(false);
      setHomeMicActive(false);
      setSpeechInterimTranscript('');
      setSpeechStatusNotice(null);

      if (pendingText && speechAutoExecute && !workspaceGenerating) {
        if (target === 'home') {
          void handleLaunchHomePrompt(pendingText);
        } else {
          setWorkspacePrompt('');
          void executeGeminiGeneration({
            promptText: pendingText,
            mode: workspaceMode,
            targetProject: activeProject,
            imageBase64: wsAttachedBase64,
            imageMimeType: wsAttachedMime,
          });
        }
      }
      return;
    }

    // Stop any existing session before starting a fresh one
    if (wsRecognitionRef.current) {
      try {
        wsRecognitionRef.current.abort();
      } catch {
        // ignore
      }
      wsRecognitionRef.current = null;
    }

    interface BrowserSpeechRecognitionResult {
      isFinal: boolean;
      0: { transcript: string; confidence: number };
      length: number;
    }
    interface BrowserSpeechRecognitionEvent {
      resultIndex: number;
      results: {
        length: number;
        [index: number]: BrowserSpeechRecognitionResult;
      };
    }
    interface BrowserSpeechRecognitionErrorEvent {
      error: string;
      message?: string;
    }
    interface BrowserSpeechRecognitionInstance {
      continuous: boolean;
      interimResults: boolean;
      lang: string;
      start: () => void;
      stop: () => void;
      abort: () => void;
      onstart: (() => void) | null;
      onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
      onerror: ((event: BrowserSpeechRecognitionErrorEvent) => void) | null;
      onend: (() => void) | null;
    }

    const speechWindow = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => BrowserSpeechRecognitionInstance;
    };
    const SpeechRecognitionCtor = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) {
      const msg = 'Web Speech API is not supported in this browser. Please use Chrome, Edge, or Safari for live voice dictation.';
      if (target === 'workspace') {
        setWorkspaceError(msg);
      } else {
        setToastMessage(msg);
      }
      return;
    }

    try {
      const recognition = new SpeechRecognitionCtor();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = langOverride || speechLang || navigator.language || 'en-US';
      speechAccumulatedRef.current = target === 'home' ? homePrompt.trim() : workspacePrompt.trim();

      const scheduleAutoExecution = (latestFullPrompt: string) => {
        if (!speechAutoExecute || !latestFullPrompt.trim() || workspaceGenerating) return;
        if (speechAutoRunTimerRef.current) {
          clearTimeout(speechAutoRunTimerRef.current);
        }
        speechAutoRunTimerRef.current = setTimeout(() => {
          const textToRun = latestFullPrompt.trim();
          if (!textToRun || workspaceGenerating) return;
          try {
            recognition.stop();
          } catch {
            // ignore
          }
          wsRecognitionRef.current = null;
          setWorkspaceMicActive(false);
          setHomeMicActive(false);
          setSpeechInterimTranscript('');
          setSpeechStatusNotice(null);

          if (target === 'home') {
            void handleLaunchHomePrompt(textToRun);
          } else {
            setWorkspacePrompt('');
            void executeGeminiGeneration({
              promptText: textToRun,
              mode: workspaceMode,
              targetProject: activeProject,
              imageBase64: wsAttachedBase64,
              imageMimeType: wsAttachedMime,
            });
          }
        }, 2000);
      };

      recognition.onstart = () => {
        setWorkspaceError(null);
        setSpeechInterimTranscript('');
        setSpeechStatusNotice(
          speechAutoExecute
            ? 'Listening live — speaking translates into text & automatically runs your project when you pause'
            : 'Listening live — speak your instructions into text'
        );
        if (target === 'workspace') {
          setWorkspaceMicActive(true);
          setHomeMicActive(false);
        } else {
          setHomeMicActive(true);
          setWorkspaceMicActive(false);
        }
      };

      recognition.onresult = (event: BrowserSpeechRecognitionEvent) => {
        let finalChunk = '';
        let interimChunk = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          const transcriptText = String(result[0]?.transcript || '');
          if (result.isFinal) {
            finalChunk += transcriptText + ' ';
          } else {
            interimChunk += transcriptText;
          }
        }

        const cleanInterim = interimChunk.trim();
        setSpeechInterimTranscript(cleanInterim);

        if (finalChunk.trim()) {
          const cleanedFinal = finalChunk.trim();
          const handsFreeMatch = /\b(build now|send prompt|run agent|generate now|run project)\s*[.!?]*$/i.exec(
            cleanedFinal
          );
          const strippedChunk = handsFreeMatch
            ? cleanedFinal.slice(0, handsFreeMatch.index).trim()
            : cleanedFinal;

          const updatedText = speechAccumulatedRef.current
            ? `${speechAccumulatedRef.current}${strippedChunk ? ' ' + strippedChunk : ''}`
            : strippedChunk;
          speechAccumulatedRef.current = updatedText;

          if (target === 'workspace') {
            setWorkspacePrompt(updatedText);
          } else {
            setHomePrompt(updatedText);
          }

          if (handsFreeMatch && updatedText.trim()) {
            scheduleAutoExecution(updatedText);
          } else if (updatedText.trim()) {
            scheduleAutoExecution(updatedText);
          }
        } else if (cleanInterim) {
          const previewCombined = speechAccumulatedRef.current
            ? `${speechAccumulatedRef.current} ${cleanInterim}`
            : cleanInterim;
          scheduleAutoExecution(previewCombined);
        }
      };

      recognition.onerror = (event: BrowserSpeechRecognitionErrorEvent) => {
        if (speechAutoRunTimerRef.current) {
          clearTimeout(speechAutoRunTimerRef.current);
          speechAutoRunTimerRef.current = null;
        }
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          const permMsg = 'Microphone access was denied. Please allow microphone permissions in your browser to use voice commands.';
          if (target === 'workspace') setWorkspaceError(permMsg);
          else setToastMessage(permMsg);
          setSpeechStatusNotice(permMsg);
        } else if (event.error === 'no-speech') {
          setSpeechStatusNotice('No speech detected — tap the microphone to speak again.');
        } else if (event.error !== 'aborted') {
          setSpeechStatusNotice(`Voice input notice: ${event.error}`);
        }
        setWorkspaceMicActive(false);
        setHomeMicActive(false);
        setSpeechInterimTranscript('');
      };

      recognition.onend = () => {
        setWorkspaceMicActive(false);
        setHomeMicActive(false);
        setSpeechInterimTranscript('');
        wsRecognitionRef.current = null;
      };

      wsRecognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      setWorkspaceMicActive(false);
      setHomeMicActive(false);
      setWorkspaceError(err instanceof Error ? err.message : 'Unable to start Web Speech API recognition.');
    }
  };

  // Create New Project Handler
  const handleCreateNewProject = async (
    nameOverride?: string,
    descOverride?: string,
    catOverride?: string,
    trackOverride?: 'business' | 'anything'
  ) => {
    const finalName = (nameOverride || newProjName || 'Untitled ZYNTRA Project').trim();
    const finalDesc = (descOverride || newProjDesc || 'Created with ZYNTRA AI Platform').trim();
    const finalCat = catOverride || newProjCategory;
    const finalTrack = trackOverride || newProjTrack;

    const res = await fetch('/api/projects', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({
        name: finalName,
        description: finalDesc,
        category: finalCat,
        track: finalTrack,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      await fetchBootstrapData();
      setActiveProjectId(data.project.id);
      setCreateProjectModalOpen(false);
      setNewProjName('');
      setNewProjDesc('');
      setActiveScreen('workspace');
      notify(`Created project "${finalName}" in ZYNTRA Creation Workspace.`);
    }
  };

  // Filtered Projects for Projects Screen
  const displayedProjects = useMemo(() => {
    const q = projectsSearch.trim().toLowerCase();
    const filtered = projects.filter((p) => {
      if (projectsFilterCat === 'business' && p.track !== 'business') return false;
      if (projectsFilterCat === 'anything' && p.track !== 'anything') return false;
      if (projectsFilterCat === 'published' && p.status !== 'published') return false;
      if (projectsFilterCat === 'draft' && p.status !== 'draft') return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.category.toLowerCase().includes(q) &&
        !p.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (projectsSort === 'name') return a.name.localeCompare(b.name);
      if (projectsSort === 'published') return a.status === 'published' ? -1 : 1;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }, [projects, projectsFilterCat, projectsSearch, projectsSort]);

  const handleRenameProject = async () => {
    if (!renameTargetProject || !renameInputValue.trim()) return;
    await fetch(`/api/projects/${renameTargetProject.id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ name: renameInputValue.trim() }),
    });
    setRenameTargetProject(null);
    await fetchBootstrapData();
    notify('Project renamed.');
  };

  const handleDuplicateProject = async (proj: ProjectRecord) => {
    await handleCreateNewProject(
      `${proj.name} (Copy)`,
      proj.description,
      proj.category,
      proj.track
    );
    setOpenMenuProjectId(null);
  };

  const handleDeleteProject = async (id: string) => {
    await fetch(`/api/projects/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    setOpenMenuProjectId(null);
    await fetchBootstrapData();
    notify('Project deleted from database.');
  };

  const handleSaveProductModal = async () => {
    if (!editingProduct?.title) return;
    await fetch('/api/products', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(editingProduct),
    });
    setProductModalOpen(false);
    setEditingProduct(null);
    await fetchBootstrapData();
    notify('Product saved to ZYNTRA Business Suite catalog.');
  };

  const handleReplyInquiry = async (id: string) => {
    if (!inquiryReplyText.trim()) return;
    await fetch(`/api/inquiries/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ status: 'replied', replyText: inquiryReplyText.trim() }),
    });
    setReplyingInquiryId(null);
    setInquiryReplyText('');
    await fetchBootstrapData();
    notify('Inquiry reply sent and saved.');
  };

  const handleCreatePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPromoCode.trim()) return;
    await fetch('/api/promotions', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({
        code: newPromoCode,
        description: newPromoDesc || `${newPromoDiscount}% promotional discount`,
        discountPercent: newPromoDiscount,
      }),
    });
    setNewPromoCode('');
    setNewPromoDesc('');
    setPromoModalOpen(false);
    await fetchBootstrapData();
    notify('Promotional coupon created.');
  };

  const handleSaveAccountProfile = async () => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    const res = await fetch('/api/auth/profile', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({
        fullName: profileNameInput,
        bio: profileBioInput,
        theme: themePreference,
        notifyInquiries,
        notifyDeployments,
        ...(newPasswordInput ? { newPassword: newPasswordInput } : {}),
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setCurrentUser(data.user);
      setNewPasswordInput('');
      setConfirmNewPasswordInput('');
      notify('Your ZYNTRA account settings have been saved.');
    } else {
      notify(data.error || 'Could not update profile.');
    }
  };

  const handleDeleteOwnAccount = async () => {
    const res = await fetch('/api/auth/account', {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (res.ok) {
      setCurrentUser(null);
      setAuthToken(null);
      localStorage.removeItem('zyntra_token');
      setActiveScreen('home');
      notify('Your ZYNTRA account and workspaces have been permanently deleted.');
    }
  };

  const handlePublishProject = async () => {
    if (!activeProject) return;
    const versionTag = releaseNoteInput.split(' ')[0] || 'v1.0';
    const res = await fetch(`/api/projects/${activeProject.id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({
        status: 'published',
        version: versionTag,
        releaseNote: releaseNoteInput,
      }),
    });
    await fetch('/api/deployments', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({
        projectId: activeProject.id,
        provider: 'zyntra_cloud',
        environment: 'production',
        versionTag,
      }),
    }).catch(() => {});
    if (res.ok) {
      setPublishSuccess(true);
      await fetchBootstrapData();
      notify(`Published ${activeProject.name} to live URL: ${getFullPublishedUrl(activeProject)}`);
    }
  };

  const handleDownloadProjectCode = () => {
    if (!activeProject) return;
    const blob = new Blob([activeProject.htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeProject.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.html`;
    a.click();
    URL.revokeObjectURL(url);
    notify(`Downloaded ${activeProject.name} HTML bundle.`);
  };

  const handleDownloadAndroidApk = (proj?: ProjectRecord | null) => {
    const target = proj || activeProject;
    const idOrSlug = target ? target.id : 'zyntra_android_app';
    const a = document.createElement('a');
    a.href = `/api/projects/${encodeURIComponent(idOrSlug)}/download-apk`;
    a.download = `${(target?.name || 'zyntra-app').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.apk`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    notify(`Downloading Android package (.APK) for ${target?.name || 'your app'}...`);
  };

  const handleSaveBusinessProfile = async () => {
    const res = await fetch('/api/business-profile', {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(businessProfileForm),
    });
    if (res.ok) {
      await fetchBootstrapData();
      notify('Business profile & domain settings persisted to ZYNTRA database.');
    }
  };

  const handleCreateManualInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInqName.trim() || !newInqEmail.trim() || !newInqMessage.trim()) return;
    const res = await fetch('/api/inquiries', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({
        customerName: newInqName.trim(),
        customerEmail: newInqEmail.trim(),
        category: newInqCategory.trim() || 'General Inquiry',
        message: newInqMessage.trim(),
      }),
    });
    if (res.ok) {
      setNewInqName('');
      setNewInqEmail('');
      setNewInqMessage('');
      setNewInquiryModalOpen(false);
      await fetchBootstrapData();
      notify('Customer inquiry saved to database.');
    }
  };

  const unreadInquiriesCount = inquiries.filter((i) => i.status === 'unread').length;

  return (
    <div
      className={`${
        activeScreen === 'workspace' && activeProject ? 'h-dvh overflow-hidden' : 'min-h-dvh'
      } flex flex-col bg-[#FBF9F5] dark:bg-[#1C1510] text-[#2B2118] dark:text-[#F6EFEB]`}
    >
      {/* =====================================================================
          TOP GLOBAL HEADER — iOS 27 SPATIAL LIQUID GLASS FLOATING BAR
         ===================================================================== */}
      <div className="px-2 sm:px-4 pt-2 pb-1 z-30 shrink-0 sticky top-0">
        <header className="h-13 sm:h-14 ios27-liquid-header rounded-full px-2.5 sm:px-4 flex items-center justify-between gap-2 sm:gap-3">
          {/* Left: Back Button (in Workspace) + Brand Wordmark + Project Selector Pill */}
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            {activeScreen === 'workspace' && (
              <button
                onClick={() => setActiveScreen('home')}
                title="Back to Home Dashboard"
                className="w-8 h-8 rounded-full ios-liquid-capsule flex items-center justify-center text-[#7A6B5D] hover:text-[#2B2118] transition-all cursor-pointer shrink-0"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </button>
            )}

            <button
              onClick={() => {
                setActiveScreen('home');
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full ios-liquid-capsule group whitespace-nowrap shrink-0 cursor-pointer"
            >
              <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#C27835] to-[#E29752] flex items-center justify-center text-white font-bold text-xs shadow-glass-button">
                Z
              </div>
              <span className="font-bold text-xs sm:text-sm tracking-tight text-[#2B2118] dark:text-[#F6EFEB]">
                ZYNTRA
              </span>
            </button>

            {/* iOS 27 Liquid Glass Project Selector Pill when inside Creation Workspace */}
            {activeScreen === 'workspace' && activeProject && (
              <div className="relative min-w-0">
                <button
                  onClick={() => setProjectDropdownOpen(!projectDropdownOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full ios-liquid-capsule hover:border-[#C27835]/50 transition-all text-xs cursor-pointer max-w-[165px] sm:max-w-[250px]"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                  <span className="font-semibold text-[#2B2118] dark:text-[#F6EFEB] truncate">
                    {activeProject.name}
                  </span>
                  <span className="hidden xl:inline text-[#7A6B5D] truncate">· {activeProject.category}</span>
                  <svg className="w-3.5 h-3.5 text-[#7A6B5D] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {projectDropdownOpen && (
                  <div className="absolute top-full left-0 mt-2 w-72 ios27-liquid-popover rounded-3xl p-2 z-50">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-[#7A6B5D] px-3 py-1">
                      Switch Active Project
                    </div>
                    {projects.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => {
                          setActiveProjectId(p.id);
                          setSelectedCodeFileIdx(0);
                          setProjectDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-full flex items-center justify-between text-xs transition-all ${
                          p.id === activeProject.id
                            ? 'ios-liquid-tab-active font-bold text-[#2B2118]'
                            : 'hover:bg-white/60 text-[#2B2118]'
                        }`}
                      >
                        <span className="truncate">{p.name}</span>
                        <span className="text-[10px] text-[#7A6B5D] font-mono-code shrink-0 ml-2">{p.version}</span>
                      </button>
                    ))}
                    <div className="border-t border-[#E8DED4]/80 my-1.5" />
                    <button
                      onClick={() => {
                        setProjectDropdownOpen(false);
                        setCreateProjectModalOpen(true);
                      }}
                      className="w-full px-3 py-2 rounded-full text-xs font-semibold text-[#C27835] hover:bg-white/70 text-left flex items-center gap-1.5"
                    >
                      <span>+ Create New Project...</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Center: iOS 27 Liquid Glass Segmented Capsule (Workspace Switchers OR Global Navigation) */}
          {activeScreen === 'workspace' && activeProject ? (
            <div className="hidden md:flex items-center gap-1 ios-liquid-capsule p-1 rounded-full">
              <button
                onClick={() => {
                  setWorkspaceTab('preview');
                  setMobileWorkspacePane('stage');
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  workspaceTab === 'preview'
                    ? 'ios-liquid-tab-active font-bold text-[#2B2118]'
                    : 'text-[#7A6B5D] hover:text-[#2B2118]'
                }`}
              >
                <svg className="w-3.5 h-3.5 text-[#C27835]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <span>Live Preview</span>
              </button>
              <button
                onClick={() => {
                  setWorkspaceTab('code');
                  setMobileWorkspacePane('stage');
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  workspaceTab === 'code'
                    ? 'ios-liquid-tab-active font-bold text-[#2B2118]'
                    : 'text-[#7A6B5D] hover:text-[#2B2118]'
                }`}
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                </svg>
                <span>View Code</span>
              </button>
              <button
                onClick={() => {
                  setWorkspaceTab('3d');
                  setMobileWorkspacePane('stage');
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  workspaceTab === '3d'
                    ? 'ios-liquid-tab-active font-bold text-[#2B2118]'
                    : 'text-[#7A6B5D] hover:text-[#2B2118]'
                }`}
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" />
                </svg>
                <span>3D Scene</span>
              </button>
            </div>
          ) : (
            <nav className="hidden md:flex items-center gap-1 p-1 rounded-full ios-liquid-capsule text-xs font-semibold text-[#7A6B5D]">
              {[
                { id: 'home', label: 'Home' },
                { id: 'projects', label: `Projects (${projects.length})` },
                { id: 'workspace', label: 'Workspace' },
                { id: 'cloud', label: 'Cloud' },
                { id: 'integrations', label: 'Integrations' },
                { id: 'business', label: 'Business Suite' },
                { id: 'faq', label: 'FAQ' },
              ].map((nav) => (
                <button
                  key={nav.id}
                  onClick={() => setActiveScreen(nav.id as ActiveScreen)}
                  className={`px-3 py-1.5 rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    activeScreen === nav.id
                      ? 'ios-liquid-tab-active font-bold text-[#2B2118]'
                      : 'hover:text-[#2B2118] dark:hover:text-white'
                  }`}
                >
                  {nav.label}
                </button>
              ))}
            </nav>
          )}

          {/* Right: iOS 27 Liquid Glass Action Pills + Account Avatar + Mobile Menu */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {activeScreen === 'workspace' && activeProject ? (
              <>
                <button
                  onClick={() => setVersionDrawerOpen(!versionDrawerOpen)}
                  className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full ios-liquid-capsule text-xs font-semibold text-[#2B2118] dark:text-white transition-all cursor-pointer"
                  title="Version History & Instant Rollback"
                >
                  <svg className="w-3.5 h-3.5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>{activeProject.version} (Saved)</span>
                </button>

                <button
                  onClick={() => {
                    setInviteSent(false);
                    setShareModalOpen(true);
                  }}
                  className="px-3 py-1.5 rounded-full ios-liquid-capsule text-xs font-semibold text-[#2B2118] dark:text-white flex items-center gap-1.5 cursor-pointer"
                >
                  <svg className="w-3.5 h-3.5 text-[#7A6B5D]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                  </svg>
                  <span className="hidden sm:inline">Share</span>
                </button>

                <button
                  onClick={() => {
                    setPublishSuccess(false);
                    setPublishModalOpen(true);
                  }}
                  className="btn-liquid-glass px-3.5 py-1.5 rounded-full text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                  </svg>
                  <span>Publish</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setActiveScreen('cloud')}
                  title="Cloud Synchronization Status — Click to open ZYNTRA Cloud Dashboard"
                  className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full ios-liquid-capsule text-[11px] font-semibold text-[#2B2118] dark:text-white cursor-pointer"
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      cloudSaveState === 'Saved to cloud'
                        ? 'bg-emerald-500'
                        : cloudSaveState === 'Saving' || cloudSaveState === 'Syncing'
                          ? 'bg-amber-500 animate-pulse'
                          : 'bg-red-500'
                    }`}
                  />
                  <span>{cloudSaveState}</span>
                </button>

                <button
                  onClick={() => setCreateProjectModalOpen(true)}
                  className="btn-liquid-glass px-3.5 sm:px-4 py-1.5 rounded-full text-white text-xs font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>+ New Project</span>
                </button>
              </>
            )}

            {currentUser ? (
              <button
                onClick={() => setActiveScreen('account')}
                title={`Signed in as ${currentUser.fullName} (${currentUser.email})`}
                className="w-8 h-8 rounded-full ios-liquid-capsule flex items-center justify-center text-xs font-bold text-[#C27835] shrink-0 cursor-pointer"
              >
                {currentUser.fullName
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
              </button>
            ) : (
              <button
                onClick={() => {
                  setAuthMode('login');
                  setAuthModalOpen(true);
                }}
                className="px-3.5 py-1.5 rounded-full ios-liquid-capsule text-xs font-semibold text-[#2B2118] dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign In
              </button>
            )}

            {/* Mobile Menu Drawer Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Open Navigation Menu"
              className="md:hidden w-8 h-8 rounded-full ios-liquid-capsule flex items-center justify-center text-[#2B2118] dark:text-white shrink-0"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </header>
      </div>

      {/* Mobile iOS 27 Liquid Glass Floating Navigation Sheet */}
      {mobileMenuOpen && (
        <div className="md:hidden mx-2 sm:mx-4 mb-2 ios27-liquid-popover rounded-3xl px-3.5 py-3 z-30 space-y-2 shrink-0">
          <div className="grid grid-cols-2 gap-1.5 text-xs font-semibold">
            {[
              { id: 'home', label: 'Home Dashboard' },
              { id: 'projects', label: `Projects (${projects.length})` },
              { id: 'workspace', label: 'Creation Workspace' },
              { id: 'cloud', label: 'ZYNTRA Cloud' },
              { id: 'integrations', label: 'Integrations Marketplace' },
              { id: 'business', label: 'Business Suite' },
              { id: 'account', label: 'Account Settings' },
              { id: 'faq', label: 'FAQ Page' },
              { id: 'help', label: 'Help & Guides' },
              { id: 'support', label: 'Support Center' },
              { id: 'terms', label: 'Terms & Conditions' },
              { id: 'privacy', label: 'Privacy Policy' },
              { id: 'cookies', label: 'Cookie Policy' },
              { id: 'admin', label: 'ZYNTRA Admin Portal' },
            ].map((navItem) => (
              <button
                key={navItem.id}
                onClick={() => {
                  setActiveScreen(navItem.id as ActiveScreen);
                  setMobileMenuOpen(false);
                }}
                className={`px-3 py-2 rounded-full text-left truncate transition-all ${
                  activeScreen === navItem.id
                    ? 'ios-liquid-tab-active font-bold'
                    : 'ios-liquid-capsule text-[#2B2118] dark:text-[#F6EFEB]'
                }`}
              >
                {navItem.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Global Toast Notification Banner */}
      {toastMessage && (
        <div className="bg-[#2B2118] text-white px-4 sm:px-6 py-2 text-xs font-medium flex items-center justify-between gap-2 shrink-0 z-40">
          <span className="truncate">{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="text-[#E29752] font-semibold shrink-0">
            Dismiss
          </button>
        </div>
      )}

      {/* =====================================================================
          SCREEN 1: HOME DASHBOARD (Clean Top Hero Without Welcome Banner)
         ===================================================================== */}
      {activeScreen === 'home' && (
        <main className="flex-1 pb-24 md:pb-0">

          {/* HERO PROMPT LAUNCHER SECTION */}
          <section className="relative hero-glow pt-7 sm:pt-10 pb-8 sm:pb-12 px-4 sm:px-6 flex flex-col items-center text-center">
            <div className="text-xs font-semibold text-[#C27835] mb-2.5">
              ZYNTRA · Business-First & Unbounded Digital Creation Platform
            </div>

            <h1 className="font-serif-display text-2xl sm:text-4xl lg:text-5xl text-[#2B2118] dark:text-[#F6EFEB] max-w-2xl leading-tight">
              What would you like to <span className="italic text-[#C27835]">create today?</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#7A6B5D] max-w-lg mt-2 leading-relaxed">
              Describe any business storefront, custom web app, dashboard, or interactive game. ZYNTRA designs and builds it in real time.
            </p>

            {/* PROMPT COMPOSER BOX */}
            <div
              className={`w-full max-w-2xl mt-6 sm:mt-8 bg-white dark:bg-[#241B15] rounded-2xl border p-3 shadow-liquid-lg text-left transition-all ${
                homeMicActive
                  ? 'border-red-400 ring-2 ring-red-200/70'
                  : 'border-[#E8DED4] dark:border-[#48382B] focus-within:ring-2 focus-within:ring-[#C27835]/20 focus-within:border-[#C27835]'
              }`}
            >
              {homeMicActive && (
                <div className="mb-2.5 p-2.5 rounded-xl bg-red-50/90 border border-red-200 text-xs text-[#2B2118] space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping shrink-0" />
                      <span className="font-bold text-red-800 text-[11px] truncate">
                        Voice to Text & Auto-Run Active — Speak your project idea
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSpeechAutoExecute((prev) => !prev)}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold border cursor-pointer whitespace-nowrap ${
                          speechAutoExecute
                            ? 'bg-emerald-700 text-white border-emerald-700'
                            : 'bg-white text-[#7A6B5D] border-red-200'
                        }`}
                        title="Automatically open Workspace and run project after speaking"
                      >
                        Auto-Run: {speechAutoExecute ? 'ON' : 'OFF'}
                      </button>
                      <select
                        value={speechLang}
                        onChange={(e) => {
                          const nextLang = e.target.value as 'en-US' | 'en-IN' | 'hi-IN' | 'es-ES';
                          setSpeechLang(nextLang);
                          if (wsRecognitionRef.current) {
                            try {
                              wsRecognitionRef.current.stop();
                            } catch {
                              // ignore
                            }
                          }
                          setTimeout(() => toggleLiveSpeechRecognition('home', nextLang), 120);
                        }}
                        className="px-1.5 py-0.5 rounded bg-white border border-red-200 text-[10px] font-semibold text-[#2B2118] focus:outline-none"
                        title="Voice Language"
                      >
                        <option value="en-US">EN (US)</option>
                        <option value="en-IN">EN (IN)</option>
                        <option value="hi-IN">Hindi</option>
                        <option value="es-ES">Español</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => toggleLiveSpeechRecognition('home')}
                        className="px-2 py-0.5 rounded bg-red-600 hover:bg-red-700 text-white text-[10px] font-bold cursor-pointer whitespace-nowrap"
                      >
                        {homePrompt.trim() || speechInterimTranscript.trim() ? 'Done & Run →' : 'Stop Mic'}
                      </button>
                    </div>
                  </div>
                  {speechInterimTranscript ? (
                    <div className="px-2.5 py-1.5 rounded-lg bg-white border border-red-100 text-xs text-[#2B2118] font-medium">
                      “{speechInterimTranscript}...”
                    </div>
                  ) : (
                    <div className="text-[11px] text-red-700/90">
                      {speechStatusNotice ||
                        'Speak what you want to build — your voice translates to text and automatically launches the Workspace & runs the project.'}
                    </div>
                  )}
                </div>
              )}

              <textarea
                rows={3}
                value={
                  homeMicActive && speechInterimTranscript
                    ? `${homePrompt}${homePrompt && !homePrompt.endsWith(' ') ? ' ' : ''}${speechInterimTranscript}`
                    : homePrompt
                }
                onChange={(e) => setHomePrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    void handleLaunchHomePrompt();
                  }
                }}
                placeholder={
                  homeMicActive
                    ? 'Listening live... speak your app or website idea (translates to text & automatically runs project)...'
                    : 'Build a boutique ceramic artisan store with product tasting flights, soft cream tones, and Stripe checkout...'
                }
                className="w-full bg-transparent text-xs sm:text-sm text-[#2B2118] dark:text-[#F6EFEB] placeholder-[#7A6B5D] resize-none focus:outline-none custom-scrollbar leading-relaxed"
              />

              {homeAttachedName && (
                <div className="pb-2 pt-1 flex items-center gap-2">
                  <div className="flex items-center gap-1.5 bg-[#F6EFEB] border border-[#E8DED4] px-2.5 py-1 rounded-lg text-xs text-[#2B2118] max-w-full">
                    <span className="truncate">Attached: {homeAttachedName}</span>
                    <button
                      onClick={() => {
                        setHomeAttachedName(null);
                        setHomeAttachedBase64(null);
                        setHomeAttachedMime(null);
                      }}
                      className="text-[#7A6B5D] hover:text-red-600 ml-1 shrink-0"
                    >
                      ×
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-[#E8DED4] dark:border-[#48382B]">
                <div className="flex flex-wrap items-center gap-1.5">
                  <label
                    title="Attach Reference Image or File"
                    className="p-2 rounded-lg text-[#7A6B5D] hover:text-[#2B2118] hover:bg-[#F6EFEB] transition-colors cursor-pointer shrink-0"
                  >
                    <input
                      type="file"
                      accept="image/*,.txt,.html,.json"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          handleFileAttachmentRead(
                            f,
                            setHomeAttachedName,
                            setHomeAttachedBase64,
                            setHomeAttachedMime
                          );
                        }
                      }}
                    />
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                  </label>

                  <button
                    type="button"
                    onClick={() => toggleLiveSpeechRecognition('home')}
                    title={
                      homeMicActive
                        ? 'Tap to finish speaking & automatically run project'
                        : 'Tap Mic: Speak to translate into text & automatically run project'
                    }
                    className={`px-2.5 py-1.5 rounded-lg transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                      homeMicActive
                        ? 'text-white bg-red-600 shadow-xs animate-pulse'
                        : 'text-[#2B2118] bg-[#F6EFEB] hover:bg-[#E8DED4] border border-[#E8DED4]'
                    }`}
                  >
                    <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                    </svg>
                    <span className="text-[11px] font-semibold whitespace-nowrap">
                      {homeMicActive ? 'Listening (Auto-Run)...' : '🎤 Tap Mic to Speak'}
                    </span>
                  </button>

                  {/* Engine Switcher: Dual Agent (UI -> Code), Coding Agent, or Standard AI */}
                  <div className="flex items-center bg-[#F6EFEB] rounded-lg p-0.5 border border-[#E8DED4] shrink-0">
                    <button
                      type="button"
                      onClick={() => setAiEngineChoice('dual')}
                      title="Stage 1: UI Design Agent creates UI first -> Stage 2: Coding Agent builds Full-Stack App"
                      className={`px-2.5 py-1 rounded text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                        aiEngineChoice === 'dual'
                          ? 'bg-[#2B2118] text-white shadow-xs'
                          : 'text-[#7A6B5D] hover:text-[#2B2118]'
                      }`}
                    >
                      🎨⚡ UI → Code Agents
                    </button>
                    <button
                      type="button"
                      onClick={() => setAiEngineChoice('agent')}
                      title="Full-Stack Coding Agent"
                      className={`px-2 py-1 rounded text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                        aiEngineChoice === 'agent'
                          ? 'bg-[#2B2118] text-white shadow-xs'
                          : 'text-[#7A6B5D] hover:text-[#2B2118]'
                      }`}
                    >
                      ⚡ Coding Agent
                    </button>
                    <button
                      type="button"
                      onClick={() => setAiEngineChoice('standard')}
                      className={`px-2 py-1 rounded text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                        aiEngineChoice === 'standard'
                          ? 'bg-white text-[#2B2118] shadow-xs'
                          : 'text-[#7A6B5D] hover:text-[#2B2118]'
                      }`}
                    >
                      Standard
                    </button>
                  </div>

                  {/* Target Platform Switcher: Web App vs Android .APK */}
                  <div className="flex items-center bg-[#F6EFEB] rounded-lg p-0.5 border border-[#E8DED4] shrink-0">
                    <button
                      type="button"
                      onClick={() => setTargetPlatformChoice('web')}
                      className={`px-2 py-1 rounded text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                        targetPlatformChoice === 'web'
                          ? 'bg-white text-[#2B2118] shadow-xs'
                          : 'text-[#7A6B5D] hover:text-[#2B2118]'
                      }`}
                    >
                      🌐 Web
                    </button>
                    <button
                      type="button"
                      onClick={() => setTargetPlatformChoice('android')}
                      className={`px-2 py-1 rounded text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                        targetPlatformChoice === 'android'
                          ? 'bg-emerald-700 text-white shadow-xs'
                          : 'text-[#7A6B5D] hover:text-[#2B2118]'
                      }`}
                    >
                      🤖 Android .APK
                    </button>
                  </div>

                  {/* Plan / Fast Toggle */}
                  <div className="flex items-center bg-[#F6EFEB] rounded-lg p-0.5 border border-[#E8DED4] shrink-0">
                    <button
                      type="button"
                      onClick={() => setHomeMode('thinking')}
                      className={`px-2.5 py-1 rounded text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                        homeMode === 'thinking'
                          ? 'bg-white text-[#2B2118] shadow-xs'
                          : 'text-[#7A6B5D] hover:text-[#2B2118]'
                      }`}
                    >
                      Plan
                    </button>
                    <button
                      type="button"
                      onClick={() => setHomeMode('fast')}
                      className={`px-2.5 py-1 rounded text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                        homeMode === 'fast'
                          ? 'bg-white text-[#2B2118] shadow-xs'
                          : 'text-[#7A6B5D] hover:text-[#2B2118]'
                      }`}
                    >
                      Fast
                    </button>
                  </div>
                </div>

                <button
                  onClick={() => void handleLaunchHomePrompt()}
                  className="btn-liquid-glass px-4 sm:px-5 py-2.5 rounded-xl text-white text-xs font-semibold flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer shrink-0 w-full sm:w-auto"
                >
                  <span>
                    {aiEngineChoice === 'dual'
                      ? targetPlatformChoice === 'android'
                        ? 'Design UI & Build Android .APK'
                        : 'Design UI → Build Full-Stack App'
                      : aiEngineChoice === 'agent'
                      ? targetPlatformChoice === 'android'
                        ? 'Build Android App with Coding Agent'
                        : 'Build with Coding Agent'
                      : 'Generate Project'}
                  </span>
                </button>
              </div>
            </div>

            {/* Quick Prompt Suggestion Buttons (Automatically opens Workspace & runs project on click) */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 max-w-2xl">
              <span className="text-[11px] text-[#7A6B5D] font-medium">Instant Launch:</span>
              <button
                onClick={() =>
                  void handleLaunchHomePrompt(
                    'Single-Origin Roastery & Chocolate Cafe with flight tasting booking and artisan menu'
                  )
                }
                className="text-[11px] px-3 py-1.5 rounded-lg bg-white border border-[#E8DED4] hover:border-[#C27835] text-[#2B2118] transition-all cursor-pointer"
              >
                ⚡ Artisan Chocolate Roastery
              </button>
              <button
                onClick={() =>
                  void handleLaunchHomePrompt(
                    'Modern Real Estate marketplace app like EstateHub with architectural property search'
                  )
                }
                className="text-[11px] px-3 py-1.5 rounded-lg bg-white border border-[#E8DED4] hover:border-[#C27835] text-[#2B2118] transition-all cursor-pointer"
              >
                ⚡ EstateHub Marketplace
              </button>
              <button
                onClick={() =>
                  void handleLaunchHomePrompt(
                    'SaaS analytics metrics dashboard with filterable conversion table and revenue KPIs'
                  )
                }
                className="text-[11px] px-3 py-1.5 rounded-lg bg-white border border-[#E8DED4] hover:border-[#C27835] text-[#2B2118] transition-all cursor-pointer"
              >
                ⚡ SaaS Analytics Dashboard
              </button>
            </div>
          </section>

          {/* MAIN CREATION EXPERIENCES: BUSINESS BUILDER VS BUILD ANYTHING */}
          <section className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-10">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="text-lg font-bold text-[#2B2118] dark:text-[#F6EFEB]">Creation Experiences</h2>
                  <p className="text-xs text-[#7A6B5D]">
                    Choose your foundation: business commerce or unrestricted digital prototyping
                  </p>
                </div>
                <span className="text-xs text-[#7A6B5D]">
                  11 Creation Categories · Natural Language Prompting
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* CARD 1: BUSINESS BUILDER */}
                <div className="bg-white dark:bg-[#241B15] rounded-3xl border border-[#E8DED4] dark:border-[#48382B] p-5 sm:p-6 shadow-liquid flex flex-col justify-between">
                  <div>
                    <div>
                      <div className="text-xs font-semibold text-emerald-700">Primary Commercial Track</div>
                      <h3 className="font-bold text-base text-[#2B2118] dark:text-[#F6EFEB] mt-0.5">
                        Business Builder
                      </h3>
                      <p className="text-xs text-[#7A6B5D] mt-0.5">
                        Restaurants, cafes, clothing/grocery/electronics stores, product catalogs, service websites & business dashboards
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-5">
                      {[
                        { title: 'Online Store', sub: 'Products, cart, payments, inventory' },
                        { title: 'Business Website', sub: 'Landing pages, leads, showcase' },
                        { title: 'Restaurant & Cafe', sub: 'Menu, bookings, takeout ordering' },
                        { title: 'Product Catalog', sub: 'Wholesale, retail, spec sheets' },
                      ].map((item) => (
                        <button
                          key={item.title}
                          onClick={() =>
                            handleCreateNewProject(
                              `New ${item.title}`,
                              item.sub,
                              item.title,
                              'business'
                            )
                          }
                          className="p-3 rounded-xl border border-[#E8DED4] hover:border-emerald-600 hover:bg-emerald-50/30 transition-all text-left cursor-pointer"
                        >
                          <div className="font-bold text-xs text-[#2B2118] dark:text-[#F6EFEB]">
                            {item.title}
                          </div>
                          <p className="text-[11px] text-[#7A6B5D] mt-0.5">{item.sub}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#E8DED4] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <span className="text-xs text-[#7A6B5D]">
                      Includes inventory, promotions & customer inbox
                    </span>
                    <button
                      onClick={() => setActiveScreen('business')}
                      className="px-4 py-2 rounded-xl bg-[#F6EFEB] hover:bg-emerald-700 hover:text-white text-xs font-semibold text-[#2B2118] transition-all cursor-pointer shrink-0"
                    >
                      Open Business Suite
                    </button>
                  </div>
                </div>

                {/* CARD 2: BUILD ANYTHING */}
                <div className="bg-white dark:bg-[#241B15] rounded-3xl border border-[#E8DED4] dark:border-[#48382B] p-5 sm:p-6 shadow-liquid flex flex-col justify-between">
                  <div>
                    <div>
                      <div className="text-xs font-semibold text-blue-700">Unbounded Digital Creation</div>
                      <h3 className="font-bold text-base text-[#2B2118] dark:text-[#F6EFEB] mt-0.5">
                        Build Anything
                      </h3>
                      <p className="text-xs text-[#7A6B5D] mt-0.5">
                        Custom websites, SaaS web apps, admin dashboards, productivity tools, booking systems, educational apps & 2D/3D games
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-5">
                      {[
                        { title: 'Web Applications', sub: 'SaaS tools, calculators, forms' },
                        { title: 'Android Mobile Apps (.APK)', sub: 'Installable Android APK & mobile UI' },
                        { title: '2D Game Workspace', sub: 'Arcade games, canvas physics' },
                        { title: '3D Game Prototypes', sub: 'WebGL scenes, 3D orbits' },
                      ].map((item) => (
                        <button
                          key={item.title}
                          onClick={() =>
                            handleCreateNewProject(
                              `New ${item.title}`,
                              item.sub,
                              item.title,
                              'anything'
                            )
                          }
                          className="p-3 rounded-xl border border-[#E8DED4] hover:border-blue-600 hover:bg-blue-50/30 transition-all text-left cursor-pointer"
                        >
                          <div className="font-bold text-xs text-[#2B2118] dark:text-[#F6EFEB]">
                            {item.title}
                          </div>
                          <p className="text-[11px] text-[#7A6B5D] mt-0.5">{item.sub}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#E8DED4] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <span className="text-xs text-[#7A6B5D]">
                      Includes live code editor & file tree explorer
                    </span>
                    <button
                      onClick={() => setActiveScreen('workspace')}
                      className="px-4 py-2 rounded-xl bg-[#F6EFEB] hover:bg-blue-700 hover:text-white text-xs font-semibold text-[#2B2118] transition-all cursor-pointer shrink-0"
                    >
                      Launch Creation IDE
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* RECENT ACTIVE PROJECTS SECTION */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="text-lg font-bold text-[#2B2118] dark:text-[#F6EFEB]">Recent Projects</h2>
                  <p className="text-xs text-[#7A6B5D]">
                    Jump right back into editing or view published production links
                  </p>
                </div>
                <button
                  onClick={() => setActiveScreen('projects')}
                  className="text-xs font-semibold text-[#C27835] hover:underline cursor-pointer"
                >
                  View All Projects ({projects.length})
                </button>
              </div>

              {projects.length === 0 ? (
                <div className="bg-white dark:bg-[#241B15] rounded-3xl border border-[#E8DED4] dark:border-[#48382B] p-8 text-center space-y-3 shadow-xs">
                  <div className="text-sm font-bold text-[#2B2118] dark:text-[#F6EFEB]">
                    No projects created yet
                  </div>
                  <p className="text-xs text-[#7A6B5D] max-w-md mx-auto">
                    Your workspace is 100% clean with zero pre-seeded mock projects. Describe an idea in the prompt box above or click below to create your first real project.
                  </p>
                  <button
                    onClick={() => setCreateProjectModalOpen(true)}
                    className="btn-liquid-glass px-4 py-2 rounded-full text-white text-xs font-semibold cursor-pointer"
                  >
                    + Create Your First Project
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {projects.slice(0, 3).map((proj) => (
                    <div
                      key={proj.id}
                      className="bg-white dark:bg-[#241B15] rounded-2xl border border-[#E8DED4] dark:border-[#48382B] p-4 shadow-xs hover:shadow-liquid transition-all flex flex-col justify-between group"
                    >
                      <div>
                        <div className="h-32 rounded-xl bg-gradient-to-tr from-[#FFF8F0] to-[#F4E8D8] border border-[#E8DED4]/60 flex items-center justify-center text-4xl mb-3 relative overflow-hidden">
                          <span>{proj.icon || '🛍️'}</span>
                        </div>
                        <div className="text-[11px] text-[#7A6B5D]">
                          <span>{proj.category}</span>
                          <span aria-hidden="true"> · </span>
                          <span className="capitalize">{proj.status}</span>
                          <span aria-hidden="true"> · </span>
                          <span className="font-mono-code">{proj.version}</span>
                        </div>
                        <h3 className="font-bold text-sm text-[#2B2118] dark:text-[#F6EFEB] group-hover:text-[#C27835] transition-colors mt-1">
                          {proj.name}
                        </h3>
                        <p className="text-xs text-[#7A6B5D] mt-1 leading-normal line-clamp-2">
                          {proj.description}
                        </p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-[#E8DED4] flex items-center justify-between gap-2">
                        <span className="text-[11px] text-[#7A6B5D] font-mono-code">
                          Updated {new Date(proj.updatedAt).toLocaleDateString()}
                        </span>
                        <button
                          onClick={() => {
                            setActiveProjectId(proj.id);
                            setActiveScreen('workspace');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#F6EFEB] hover:bg-[#C27835] hover:text-white text-xs font-semibold text-[#2B2118] transition-all cursor-pointer shrink-0"
                        >
                          Open Workspace
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* BUSINESS QUICK TOOLS BAR */}
            <div className="bg-[#F6EFEB]/70 dark:bg-[#241B15] rounded-3xl border border-[#E8DED4] dark:border-[#48382B] p-5 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white border border-[#E8DED4] flex items-center justify-center text-2xl shadow-xs shrink-0">
                  💼
                </div>
                <div>
                  <h3 className="font-bold text-sm text-[#2B2118] dark:text-[#F6EFEB]">
                    Manage Your Live Store Operations
                  </h3>
                  <p className="text-xs text-[#7A6B5D] mt-0.5">
                    Check unread customer leads, manage product catalog, or create seasonal discount codes.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
                <button
                  onClick={() => {
                    setSuiteView('inquiries');
                    setActiveScreen('business');
                  }}
                  className="px-4 py-2 rounded-xl bg-white border border-[#E8DED4] hover:border-[#C27835] text-xs font-semibold text-[#2B2118] transition-all cursor-pointer"
                >
                  Inbox ({unreadInquiriesCount} unread)
                </button>
                <button
                  onClick={() => setActiveScreen('business')}
                  className="px-4 py-2 rounded-xl bg-[#2B2118] hover:bg-[#C27835] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Business Suite
                </button>
              </div>
            </div>
          </section>

          {/* GLOBAL FOOTER WITH LEGAL, HELP, COOKIE SETTINGS & ADMIN PORTAL LINKS */}
          <footer className="border-t border-[#E8DED4] bg-white dark:bg-[#241B15] px-4 sm:px-6 py-8 mt-10">
            <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6 text-xs text-[#7A6B5D]">
              <div className="space-y-1">
                <div className="font-bold text-sm text-[#2B2118] dark:text-[#F6EFEB]">ZYNTRA</div>
                <p>Full-Stack AI Business Builder & Unbounded Application Platform.</p>
              </div>
              <div className="flex flex-wrap items-center gap-4 sm:gap-5 font-medium">
                <button onClick={() => setActiveScreen('faq')} className="hover:text-[#2B2118] cursor-pointer">
                  FAQ
                </button>
                <button onClick={() => setActiveScreen('help')} className="hover:text-[#2B2118] cursor-pointer">
                  Help & Instructions
                </button>
                <button onClick={() => setActiveScreen('terms')} className="hover:text-[#2B2118] cursor-pointer">
                  Terms & Conditions
                </button>
                <button onClick={() => setActiveScreen('privacy')} className="hover:text-[#2B2118] cursor-pointer">
                  Privacy Policy
                </button>
                <button onClick={() => setActiveScreen('cookies')} className="hover:text-[#2B2118] cursor-pointer">
                  Cookie Policy
                </button>
                <button onClick={() => setCookieModalOpen(true)} className="hover:text-[#2B2118] cursor-pointer">
                  Cookie Settings
                </button>
                <button onClick={() => setActiveScreen('support')} className="hover:text-[#2B2118] cursor-pointer">
                  Support Center
                </button>
                <button
                  onClick={() => setActiveScreen('admin')}
                  className="text-[#C27835] font-semibold hover:underline cursor-pointer"
                >
                  ZYNTRA Admin Portal
                </button>
              </div>
            </div>
          </footer>
        </main>
      )}

      {/* =====================================================================
          SCREEN 2: PROJECTS WORKSPACE (Preserving drewof_projects_dashboard_6edc0d50.html)
         ===================================================================== */}
      {activeScreen === 'projects' && (
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 md:pb-10">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-[#2B2118]">Projects Workspace</h1>
                <p className="text-xs text-[#7A6B5D] mt-0.5">
                  Manage, duplicate, edit, and publish your ZYNTRA digital creations.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center bg-[#F6EFEB] rounded-xl p-1 border border-[#E8DED4]">
                  <button
                    onClick={() => setProjectsViewLayout('grid')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                      projectsViewLayout === 'grid'
                        ? 'bg-white text-[#2B2118] shadow-xs'
                        : 'text-[#7A6B5D] hover:text-[#2B2118]'
                    }`}
                  >
                    Grid
                  </button>
                  <button
                    onClick={() => setProjectsViewLayout('list')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                      projectsViewLayout === 'list'
                        ? 'bg-white text-[#2B2118] shadow-xs'
                        : 'text-[#7A6B5D] hover:text-[#2B2118]'
                    }`}
                  >
                    List
                  </button>
                </div>

                <select
                  value={projectsSort}
                  onChange={(e) => setProjectsSort(e.target.value as 'recent' | 'name' | 'published')}
                  className="px-3 py-1.5 rounded-xl border border-[#E8DED4] bg-white text-xs font-semibold text-[#2B2118] focus:outline-none"
                >
                  <option value="recent">Recently Modified</option>
                  <option value="name">Name (A-Z)</option>
                  <option value="published">Status: Published First</option>
                </select>
              </div>
            </div>

            {/* FILTER & SEARCH BAR */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-[#E8DED4] shadow-xs">
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#FBF9F5] border border-[#E8DED4] flex-1 max-w-md">
                <svg className="w-4 h-4 text-[#7A6B5D]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  value={projectsSearch}
                  onChange={(e) => setProjectsSearch(e.target.value)}
                  placeholder="Search projects by name, category, or description..."
                  className="w-full bg-transparent text-xs text-[#2B2118] placeholder-[#7A6B5D] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto custom-scrollbar">
                {[
                  { id: 'all', label: `All (${projects.length})` },
                  { id: 'business', label: `Business (${projects.filter((p) => p.track === 'business').length})` },
                  { id: 'anything', label: `Build Anything (${projects.filter((p) => p.track === 'anything').length})` },
                  { id: 'published', label: `Published (${projects.filter((p) => p.status === 'published').length})` },
                  { id: 'draft', label: `Drafts (${projects.filter((p) => p.status === 'draft').length})` },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setProjectsFilterCat(tab.id as typeof projectsFilterCat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                      projectsFilterCat === tab.id
                        ? 'bg-[#2B2118] text-white'
                        : 'text-[#7A6B5D] hover:text-[#2B2118] hover:bg-[#F6EFEB]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* PROJECTS GRID OR LIST */}
            {displayedProjects.length === 0 ? (
              <div className="bg-white rounded-3xl border border-[#E8DED4] p-10 text-center space-y-3">
                <div className="text-base font-bold text-[#2B2118]">No projects found</div>
                <p className="text-xs text-[#7A6B5D] max-w-md mx-auto">
                  Create a new Business Builder or Build Anything project to start building and saving real versions.
                </p>
                <button
                  onClick={() => setCreateProjectModalOpen(true)}
                  className="btn-liquid-glass px-4 py-2 rounded-full text-white text-xs font-semibold"
                >
                  + Create New Project
                </button>
              </div>
            ) : (
              <div
                className={
                  projectsViewLayout === 'grid'
                    ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
                    : 'grid grid-cols-1 gap-3'
                }
              >
                {displayedProjects.map((proj) => (
                  <div
                    key={proj.id}
                    className="bg-white rounded-3xl border border-[#E8DED4] p-5 shadow-xs hover:shadow-liquid transition-all flex flex-col justify-between group"
                  >
                    <div>
                      <div className="h-36 rounded-2xl bg-gradient-to-tr from-[#FFF8F0] to-[#F4E8D8] border border-[#E8DED4] flex items-center justify-center text-4xl mb-4 relative overflow-hidden">
                        <span>{proj.icon || '🛍️'}</span>
                      </div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[11px] text-[#7A6B5D]">
                            <span>{proj.category}</span>
                            <span aria-hidden="true"> · </span>
                            <span className="capitalize font-semibold text-[#C27835]">{proj.status}</span>
                          </div>
                          <h3 className="font-bold text-sm text-[#2B2118] group-hover:text-[#C27835] transition-colors mt-0.5">
                            {proj.name}
                          </h3>
                        </div>

                        <div className="relative">
                          <button
                            onClick={() =>
                              setOpenMenuProjectId(openMenuProjectId === proj.id ? null : proj.id)
                            }
                            className="p-1.5 rounded-lg hover:bg-[#F6EFEB] text-[#7A6B5D]"
                          >
                            •••
                          </button>
                          {openMenuProjectId === proj.id && (
                            <div className="absolute right-0 top-full mt-1 w-36 bg-white border border-[#E8DED4] rounded-xl shadow-liquid-lg p-1.5 z-20 text-xs">
                              <button
                                onClick={() => {
                                  setRenameTargetProject(proj);
                                  setRenameInputValue(proj.name);
                                  setOpenMenuProjectId(null);
                                }}
                                className="w-full text-left px-2.5 py-1.5 rounded hover:bg-[#F6EFEB]"
                              >
                                Rename
                              </button>
                              <button
                                onClick={() => handleDuplicateProject(proj)}
                                className="w-full text-left px-2.5 py-1.5 rounded hover:bg-[#F6EFEB]"
                              >
                                Duplicate
                              </button>
                              <button
                                onClick={() => handleDeleteProject(proj.id)}
                                className="w-full text-left px-2.5 py-1.5 rounded text-red-600 hover:bg-red-50"
                              >
                                Delete
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-[#7A6B5D] mt-2 leading-relaxed">{proj.description}</p>
                    </div>

                    <div className="mt-5 pt-3 border-t border-[#E8DED4] flex items-center justify-between">
                      <span className="text-[11px] text-[#7A6B5D] font-mono-code">
                        {proj.version} · {new Date(proj.updatedAt).toLocaleDateString()}
                      </span>
                      <button
                        onClick={() => {
                          setActiveProjectId(proj.id);
                          setActiveScreen('workspace');
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-[#F6EFEB] hover:bg-[#8B6248] hover:text-white text-xs font-semibold text-[#2B2118] transition-all cursor-pointer"
                      >
                        Open
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      )}

      {/* =====================================================================
          SCREEN 3: CREATION WORKSPACE (Empty State when 0 Projects exist)
         ===================================================================== */}
      {activeScreen === 'workspace' && !activeProject && (
        <main className="flex-1 p-6 flex items-center justify-center pb-24 md:pb-8">
          <div className="max-w-xl w-full bg-white dark:bg-[#241B15] rounded-3xl border border-[#E8DED4] p-6 sm:p-8 shadow-liquid-lg text-center space-y-5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#C27835] to-[#E29752] text-white font-bold text-lg flex items-center justify-center mx-auto shadow-glass-button">
              Z
            </div>
            <div className="space-y-1.5">
              <h1 className="font-serif-display text-2xl font-bold text-[#2B2118] dark:text-[#F6EFEB]">
                Start Your First Real Project
              </h1>
              <p className="text-xs text-[#7A6B5D] leading-relaxed">
                There are no pre-loaded fake projects in your workspace. Describe what you want to build below to generate a live project with real version history, or create a project scaffold directly.
              </p>
            </div>

            <div className="text-left space-y-2">
              <textarea
                rows={3}
                value={workspacePrompt}
                onChange={(e) => setWorkspacePrompt(e.target.value)}
                placeholder="Describe your business website, online store, SaaS dashboard, or interactive app..."
                className="w-full p-3 rounded-2xl border border-[#E8DED4] bg-[#FBF9F5] text-xs text-[#2B2118] focus:outline-none focus:border-[#C27835]"
              />
              {workspaceError && (
                <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                  {workspaceError}
                </div>
              )}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setCreateProjectModalOpen(true)}
                  className="px-4 py-2 rounded-full ios-liquid-capsule text-xs font-semibold text-[#2B2118]"
                >
                  + Create Project Scaffold
                </button>
                <button
                  type="button"
                  disabled={workspaceGenerating || !workspacePrompt.trim()}
                  onClick={() => {
                    if (!workspacePrompt.trim() || workspaceGenerating) return;
                    const q = workspacePrompt.trim();
                    setWorkspacePrompt('');
                    executeGeminiGeneration({
                      promptText: q,
                      mode: workspaceMode,
                    });
                  }}
                  className="btn-liquid-glass px-5 py-2 rounded-full text-white text-xs font-semibold disabled:opacity-50"
                >
                  {workspaceGenerating ? 'Generating Real Project...' : 'Generate with ZYNTRA AI'}
                </button>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* =====================================================================
          SCREEN 3: CREATION WORKSPACE (Matching Desktop Reference Layout + Mobile Responsive)
         ===================================================================== */}
      {activeScreen === 'workspace' && activeProject && (
        <div className="flex-1 flex flex-col overflow-hidden min-h-0 pb-14 md:pb-0">
          {/* Mobile-only Workspace Sub-Toolbar (Desktop uses Top Global Header) */}
          <div className="md:hidden min-h-11 ios-liquid-nav px-3 py-1.5 flex items-center justify-between gap-1.5 shrink-0 z-20 border-b border-[#E8DED4]">
            <div className="flex items-center gap-1 bg-[#F6EFEB] p-0.5 rounded-xl border border-[#E8DED4]">
              <button
                onClick={() => setMobileWorkspacePane('chat')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                  mobileWorkspacePane === 'chat'
                    ? 'bg-white text-[#2B2118] shadow-xs'
                    : 'text-[#7A6B5D]'
                }`}
              >
                Co-pilot
              </button>
              <button
                onClick={() => {
                  setWorkspaceTab('preview');
                  setMobileWorkspacePane('stage');
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                  workspaceTab === 'preview' && mobileWorkspacePane === 'stage'
                    ? 'bg-white text-[#2B2118] shadow-xs'
                    : 'text-[#7A6B5D]'
                }`}
              >
                Preview
              </button>
              <button
                onClick={() => {
                  setWorkspaceTab('code');
                  setMobileWorkspacePane('stage');
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                  workspaceTab === 'code' && mobileWorkspacePane === 'stage'
                    ? 'bg-white text-[#2B2118] shadow-xs'
                    : 'text-[#7A6B5D]'
                }`}
              >
                Code
              </button>
              <button
                onClick={() => {
                  setWorkspaceTab('3d');
                  setMobileWorkspacePane('stage');
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                  workspaceTab === '3d' && mobileWorkspacePane === 'stage'
                    ? 'bg-white text-[#2B2118] shadow-xs'
                    : 'text-[#7A6B5D]'
                }`}
              >
                3D
              </button>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setFigmaModalOpen(true)}
                className="px-2 py-1 rounded-lg bg-[#F6EFEB] border border-[#E8DED4] text-[11px] font-semibold text-[#2B2118]"
              >
                Figma
              </button>
              <button
                onClick={() => {
                  setModalTargetProject(activeProject);
                  setGithubModalOpen(true);
                }}
                className="px-2 py-1 rounded-lg bg-[#F6EFEB] border border-[#E8DED4] text-[11px] font-semibold text-[#2B2118]"
              >
                GitHub
              </button>
              <button
                onClick={() => {
                  setModalTargetProject(activeProject);
                  setDeployModalOpen(true);
                }}
                className="px-2 py-1 rounded-lg bg-[#F6EFEB] border border-[#E8DED4] text-[11px] font-semibold text-[#2B2118]"
              >
                Deploy
              </button>
            </div>
          </div>

          {/* SPLIT PANE WORKSPACE BODY */}
          <div className="flex-1 flex overflow-hidden min-h-0">
            {/* LEFT SIDEBAR: AI CO-PILOT & CONVERSATIONAL PROMPT STREAM */}
            <aside
              className={`${
                mobileWorkspacePane === 'chat' ? 'flex w-full' : 'hidden'
              } md:flex md:w-96 lg:w-[420px] bg-white border-r border-[#E8DED4] flex-col shrink-0 min-h-0 z-10`}
            >
              {/* Chat Sub-header */}
              <div className="p-3 border-b border-[#E8DED4] flex items-center justify-between bg-[#FBF9F5]/60">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                  <span className="text-xs font-semibold text-[#2B2118] truncate">ZYNTRA Co-pilot</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => setMobileWorkspacePane('stage')}
                    className="md:hidden text-[11px] font-semibold text-[#C27835] px-2 py-0.5 rounded bg-[#FDF4EB]"
                  >
                    Live Preview →
                  </button>
                  {chatHistory.length > 0 && (
                    <button
                      onClick={() => setChatHistory([])}
                      className="text-[11px] text-[#7A6B5D] hover:text-[#2B2118] px-2 py-0.5 rounded hover:bg-[#F6EFEB] transition-colors cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* Conversation Stream */}
              <div className="flex-1 overflow-y-auto min-h-0 overscroll-contain p-4 space-y-4 custom-scrollbar text-xs">
                {chatHistory.length === 0 && !workspaceGenerating && (
                  <div className="h-full flex flex-col items-center justify-center text-center py-10 px-4 text-[#7A6B5D] space-y-2">
                    <div className="w-9 h-9 rounded-2xl bg-[#F6EFEB] border border-[#E8DED4] flex items-center justify-center text-[#C27835]">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                    </div>
                    <div className="font-semibold text-[#2B2118]">No previous messages</div>
                    <p className="text-[11px] max-w-xs leading-relaxed">
                      Enter a prompt below to build or modify your project in real time.
                    </p>
                  </div>
                )}

                {chatHistory.map((msg) =>
                  msg.sender === 'user' ? (
                    <div key={msg.id} className="flex gap-2.5 items-start justify-end">
                      <div className="bg-[#C27835] text-white p-3 rounded-2xl rounded-tr-none max-w-[85%] shadow-xs">
                        <p className="whitespace-pre-line">{msg.text}</p>
                      </div>
                      <div className="w-6 h-6 rounded-full bg-[#2B2118] text-white flex items-center justify-center text-[10px] font-bold shrink-0 mt-1">
                        {(currentUser?.fullName || 'ZU')
                          .split(' ')
                          .map((n) => n[0])
                          .join('')
                          .slice(0, 2)
                          .toUpperCase()}
                      </div>
                    </div>
                  ) : (
                    <div key={msg.id} className="flex gap-2.5 items-start">
                      <div className="w-6 h-6 rounded-lg bg-[#F6EFEB] border border-[#E8DED4] flex items-center justify-center text-[#C27835] shrink-0 mt-1">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                      </div>
                      <div className="space-y-2 max-w-[88%]">
                        <div className="flex items-center gap-2 text-[11px] text-[#7A6B5D]">
                          <svg className="w-3.5 h-3.5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>
                            {msg.fileUpdated ? `Applied changes (${msg.fileUpdated})` : `ZYNTRA Co-pilot · ${msg.timestamp}`}
                          </span>
                        </div>

                        <div className="bg-white border border-[#E8DED4] rounded-xl p-3 space-y-2 shadow-liquid">
                          <p className="text-[#2B2118] leading-relaxed whitespace-pre-line">{msg.text}</p>
                          {msg.fileUpdated && (
                            <div
                              onClick={() => {
                                setWorkspaceTab('code');
                                setMobileWorkspacePane('stage');
                              }}
                              className="p-2 rounded-lg bg-[#FBF9F5] border border-[#E8DED4] flex items-center justify-between cursor-pointer hover:border-[#C27835] transition-colors"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                                <div className="truncate">
                                  <div className="font-semibold text-[#2B2118] text-[11px] truncate">
                                    {msg.fileUpdated}
                                  </div>
                                  <div className="text-[10px] text-[#7A6B5D]">Ready in preview canvas</div>
                                </div>
                              </div>
                              <span className="text-[10px] font-mono-code text-[#C27835] font-medium shrink-0 ml-2">
                                &lt;/&gt; View Code
                              </span>
                            </div>
                          )}
                        </div>

                        {msg.buildReport && (
                          <AiBuildExplanationPanel report={msg.buildReport} compact />
                        )}
                      </div>
                    </div>
                  )
                )}

                {workspaceGenerating && (
                  <div className="p-3.5 rounded-xl bg-[#F6EFEB] border border-[#E8DED4] text-xs text-[#2B2118] space-y-2">
                    <div className="flex items-center gap-2.5">
                      <span className="w-2 h-2 rounded-full bg-[#C27835] animate-ping shrink-0" />
                      <span className="font-semibold">
                        {agentPipelineStage === 'ui'
                          ? 'Stage 1: UI Design Agent (Agent #2) is designing your User Interface...'
                          : agentPipelineStage === 'coding'
                          ? 'Stage 2: Full-Stack Coding Agent (Agent #1) received the UI & is coding the app...'
                          : 'Generating your full-stack project & updating live preview...'}
                      </span>
                    </div>
                    {aiEngineChoice === 'dual' && (
                      <div className="grid grid-cols-2 gap-1.5 pt-1 text-[10px]">
                        <div
                          className={`px-2 py-1 rounded-lg border flex items-center gap-1.5 font-semibold ${
                            agentPipelineStage === 'ui'
                              ? 'bg-amber-50 border-amber-300 text-amber-900'
                              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          }`}
                        >
                          <span>{agentPipelineStage === 'ui' ? '🎨' : '✓'}</span>
                          <span className="truncate">1. UI Design Agent</span>
                        </div>
                        <div
                          className={`px-2 py-1 rounded-lg border flex items-center gap-1.5 font-semibold ${
                            agentPipelineStage === 'coding'
                              ? 'bg-amber-50 border-amber-300 text-amber-900'
                              : 'bg-white/70 border-[#E8DED4] text-[#7A6B5D]'
                          }`}
                        >
                          <span>⚡</span>
                          <span className="truncate">2. Coding Agent</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {workspaceError && (
                  <div className="p-3 rounded-xl border bg-red-50 border-red-200 text-red-700 text-xs space-y-1">
                    <div className="font-bold">Generation Notice</div>
                    <p className="font-medium">{workspaceError}</p>
                  </div>
                )}
              </div>

              {/* Lovable-Inspired Prompt Composer at Bottom */}
              <div className="p-3 border-t border-[#E8DED4] bg-white">
                {wsAttachedName && (
                  <div className="pb-2">
                    <div className="flex items-center justify-between bg-[#F6EFEB] border border-[#E8DED4] px-2.5 py-1.5 rounded-lg text-xs">
                      <span className="font-medium text-[#2B2118] truncate max-w-[240px]">
                        {wsAttachedName}
                      </span>
                      <button
                        onClick={() => {
                          setWsAttachedName(null);
                          setWsAttachedBase64(null);
                          setWsAttachedMime(null);
                        }}
                        className="text-[#7A6B5D] hover:text-red-600 ml-2"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                )}

                {workspaceMicActive && (
                  <div className="mb-2 p-2.5 rounded-xl bg-red-50/90 border border-red-200 text-xs text-[#2B2118] space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping shrink-0" />
                        <span className="font-bold text-red-800 text-[11px] truncate">
                          Voice to Text & Auto-Execute Active
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setSpeechAutoExecute((prev) => !prev)}
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold border cursor-pointer whitespace-nowrap ${
                            speechAutoExecute
                              ? 'bg-emerald-700 text-white border-emerald-700'
                              : 'bg-white text-[#7A6B5D] border-red-200'
                          }`}
                          title="Automatically run AI agents when you finish speaking"
                        >
                          Auto-Run: {speechAutoExecute ? 'ON' : 'OFF'}
                        </button>
                        <select
                          value={speechLang}
                          onChange={(e) => {
                            const nextLang = e.target.value as 'en-US' | 'en-IN' | 'hi-IN' | 'es-ES';
                            setSpeechLang(nextLang);
                            if (wsRecognitionRef.current) {
                              try {
                                wsRecognitionRef.current.stop();
                              } catch {
                                // ignore
                              }
                            }
                            setTimeout(() => toggleLiveSpeechRecognition('workspace', nextLang), 120);
                          }}
                          className="px-1.5 py-0.5 rounded bg-white border border-red-200 text-[10px] font-semibold text-[#2B2118] focus:outline-none"
                          title="Speech Recognition Language"
                        >
                          <option value="en-US">EN (US)</option>
                          <option value="en-IN">EN (IN)</option>
                          <option value="hi-IN">Hindi</option>
                          <option value="es-ES">Español</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => toggleLiveSpeechRecognition('workspace')}
                          className="px-2 py-0.5 rounded bg-red-600 hover:bg-red-700 text-white text-[10px] font-bold cursor-pointer whitespace-nowrap"
                        >
                          {workspacePrompt.trim() || speechInterimTranscript.trim() ? 'Done & Run →' : 'Stop Mic'}
                        </button>
                      </div>
                    </div>
                    {speechInterimTranscript ? (
                      <div className="px-2 py-1 rounded-lg bg-white/90 border border-red-100 text-[11px] text-[#2B2118] italic">
                        “{speechInterimTranscript}...”
                      </div>
                    ) : (
                      <div className="text-[10px] text-red-700/90">
                        {speechStatusNotice || 'Speak your instructions — translates into text and automatically executes when you pause.'}
                      </div>
                    )}
                  </div>
                )}

                <div className={`prompt-composer border rounded-2xl bg-[#FBF9F5] transition-all p-2.5 ${
                  workspaceMicActive ? 'border-red-400 ring-2 ring-red-200/60' : 'border-[#E8DED4] focus-within:border-[#C27835]'
                }`}>
                  <textarea
                    rows={2}
                    value={
                      workspaceMicActive && speechInterimTranscript
                        ? `${workspacePrompt}${workspacePrompt && !workspacePrompt.endsWith(' ') ? ' ' : ''}${speechInterimTranscript}`
                        : workspacePrompt
                    }
                    onChange={(e) => setWorkspacePrompt(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        if (!workspacePrompt.trim() || workspaceGenerating) return;
                        if (workspaceMicActive) {
                          toggleLiveSpeechRecognition('workspace');
                        }
                        const q = workspacePrompt.trim();
                        setWorkspacePrompt('');
                        executeGeminiGeneration({
                          promptText: q,
                          mode: workspaceMode,
                          targetProject: activeProject,
                          imageBase64: wsAttachedBase64,
                          imageMimeType: wsAttachedMime,
                        });
                        setWsAttachedName(null);
                        setWsAttachedBase64(null);
                        setWsAttachedMime(null);
                      }
                    }}
                    placeholder={
                      workspaceMicActive
                        ? 'Listening live via Web Speech API... speak your full-stack app or UI instructions (or say "build now" to auto-send)...'
                        : 'Ask ZYNTRA to build a full-stack app, change design, add products, or connect APIs...'
                    }
                    className="w-full bg-transparent text-xs text-[#2B2118] placeholder-[#7A6B5D] resize-none focus:outline-none custom-scrollbar leading-relaxed"
                  />

                  {/* Composer Action Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E8DED4]/60">
                    {/* Left: Upload, Image, Voice, Engine Switcher & Mode Switcher */}
                    <div className="flex flex-wrap items-center gap-1">
                      <label
                        title="Upload File (Images, CSV, PDF, JSON)"
                        className="w-7 h-7 rounded-lg text-[#7A6B5D] hover:text-[#2B2118] hover:bg-[#F6EFEB] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                      >
                        <input
                          type="file"
                          accept="image/*,.txt,.html,.json"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              handleFileAttachmentRead(
                                f,
                                setWsAttachedName,
                                setWsAttachedBase64,
                                setWsAttachedMime
                              );
                            }
                          }}
                        />
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                      </label>

                      <button
                        type="button"
                        onClick={() => toggleLiveSpeechRecognition('workspace')}
                        title={
                          workspaceMicActive
                            ? 'Stop Live Voice Dictation (Web Speech API)'
                            : 'Start Hands-Free Voice Dictation (Web Speech API)'
                        }
                        className={`h-7 px-2 rounded-lg flex items-center justify-center gap-1 transition-all cursor-pointer shrink-0 ${
                          workspaceMicActive
                            ? 'text-white bg-red-600 shadow-xs animate-pulse'
                            : 'text-[#7A6B5D] hover:text-[#2B2118] hover:bg-[#F6EFEB]'
                        }`}
                      >
                        <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                        </svg>
                        <span className="text-[10px] font-semibold whitespace-nowrap">
                          {workspaceMicActive ? 'Listening...' : 'Voice'}
                        </span>
                      </button>

                      {/* Dual Agent (UI -> Code) vs Coding Agent vs Standard AI Switcher */}
                      <div className="flex items-center bg-[#F6EFEB] rounded-md p-0.5 border border-[#E8DED4] shrink-0">
                        <button
                          type="button"
                          onClick={() => setAiEngineChoice('dual')}
                          title="Stage 1: UI Agent creates UI -> Stage 2: Coding Agent builds Full-Stack App"
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                            aiEngineChoice === 'dual'
                              ? 'bg-[#2B2118] text-white shadow-xs'
                              : 'text-[#7A6B5D] hover:text-[#2B2118]'
                          }`}
                        >
                          🎨⚡ UI→Code
                        </button>
                        <button
                          type="button"
                          onClick={() => setAiEngineChoice('agent')}
                          title="Full-Stack Coding Agent"
                          className={`px-1.5 py-0.5 rounded text-[10px] font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                            aiEngineChoice === 'agent'
                              ? 'bg-[#2B2118] text-white shadow-xs'
                              : 'text-[#7A6B5D] hover:text-[#2B2118]'
                          }`}
                        >
                          ⚡ Code
                        </button>
                        <button
                          type="button"
                          onClick={() => setAiEngineChoice('standard')}
                          className={`px-1.5 py-0.5 rounded text-[10px] font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                            aiEngineChoice === 'standard'
                              ? 'bg-white text-[#2B2118] shadow-xs'
                              : 'text-[#7A6B5D] hover:text-[#2B2118]'
                          }`}
                        >
                          Standard
                        </button>
                      </div>

                      {/* Target Platform: Web vs Android APK */}
                      <div className="flex items-center bg-[#F6EFEB] rounded-md p-0.5 border border-[#E8DED4] shrink-0">
                        <button
                          type="button"
                          onClick={() => setTargetPlatformChoice('web')}
                          className={`px-1.5 py-0.5 rounded text-[10px] font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                            targetPlatformChoice === 'web'
                              ? 'bg-white text-[#2B2118] shadow-xs'
                              : 'text-[#7A6B5D] hover:text-[#2B2118]'
                          }`}
                        >
                          Web
                        </button>
                        <button
                          type="button"
                          onClick={() => setTargetPlatformChoice('android')}
                          className={`px-1.5 py-0.5 rounded text-[10px] font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                            targetPlatformChoice === 'android'
                              ? 'bg-emerald-700 text-white shadow-xs'
                              : 'text-[#7A6B5D] hover:text-[#2B2118]'
                          }`}
                        >
                          .APK
                        </button>
                      </div>

                      {/* Plan vs Fast Mode Toggle */}
                      <div className="flex items-center bg-[#F6EFEB] rounded-md p-0.5 border border-[#E8DED4] shrink-0">
                        <button
                          type="button"
                          onClick={() => setWorkspaceMode('thinking')}
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                            workspaceMode === 'thinking'
                              ? 'bg-white text-[#2B2118] shadow-xs'
                              : 'text-[#7A6B5D] hover:text-[#2B2118]'
                          }`}
                        >
                          Plan
                        </button>
                        <button
                          type="button"
                          onClick={() => setWorkspaceMode('fast')}
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                            workspaceMode === 'fast'
                              ? 'bg-white text-[#2B2118] shadow-xs'
                              : 'text-[#7A6B5D] hover:text-[#2B2118]'
                          }`}
                        >
                          Fast
                        </button>
                      </div>
                    </div>

                    {/* Right: Upward Arrow Send Button */}
                    <button
                      disabled={
                        workspaceGenerating ||
                        agentRetrySeconds > 0 ||
                        (!workspacePrompt.trim() && !speechInterimTranscript.trim())
                      }
                      onClick={() => {
                        const combinedPrompt = `${workspacePrompt} ${speechInterimTranscript}`.trim();
                        if (!combinedPrompt || workspaceGenerating || agentRetrySeconds > 0) return;
                        if (workspaceMicActive) {
                          toggleLiveSpeechRecognition('workspace');
                        }
                        setWorkspacePrompt('');
                        setSpeechInterimTranscript('');
                        executeGeminiGeneration({
                          promptText: combinedPrompt,
                          mode: workspaceMode,
                          targetProject: activeProject,
                          imageBase64: wsAttachedBase64,
                          imageMimeType: wsAttachedMime,
                        });
                        setWsAttachedName(null);
                        setWsAttachedBase64(null);
                        setWsAttachedMime(null);
                      }}
                      title="Send Prompt (Enter)"
                      className="px-3 h-7 rounded-lg bg-[#2B2118] hover:bg-[#C27835] disabled:opacity-40 text-white text-[11px] font-semibold flex items-center justify-center gap-1 shadow-xs transition-colors cursor-pointer shrink-0"
                    >
                      <span>{aiEngineChoice === 'dual' ? 'UI→Code' : aiEngineChoice === 'agent' ? 'Run Agent' : 'Build'}</span>
                      <svg className="w-3 h-3 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                      </svg>
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[10px] text-[#7A6B5D] mt-1.5 px-1">
                  <span>Powered by our fastest, most capable coding agent</span>
                  <span className="flex items-center gap-1 shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span>{aiEngineChoice === 'agent' ? 'AI Agent Active' : 'Standard Engine'}</span>
                  </span>
                </div>
              </div>
            </aside>

            {/* RIGHT MAIN VIEWPORT: INTERACTIVE LIVE PREVIEW & CODE WORKSPACE (FULL-SCREEN BORDERLESS) */}
            <main
              className={`${
                mobileWorkspacePane === 'stage' ? 'flex w-full' : 'hidden'
              } md:flex flex-1 flex-col bg-[#FBF9F5] overflow-hidden min-h-0 relative`}
            >
              {/* Preview Control Bar */}
              <div className="min-h-11 border-b border-[#E8DED4] bg-white/95 backdrop-blur-xs px-2.5 sm:px-4 py-1 flex flex-wrap items-center justify-between gap-2 shrink-0">
                {/* Left: Reload + Real Working URL Bar */}
                <div className="flex items-center gap-2 flex-1 min-w-[180px] max-w-md">
                  <button
                    onClick={() => {
                      setPreviewIframeKey((prev) => prev + 1);
                      notify('Reloaded live application preview.');
                    }}
                    title="Reload Preview"
                    className="p-1.5 rounded-md text-[#7A6B5D] hover:text-[#2B2118] hover:bg-[#F6EFEB] transition-colors cursor-pointer shrink-0"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                  </button>

                  <div className="flex-1 bg-[#FBF9F5] border border-[#E8DED4] rounded-lg px-2.5 py-1 flex items-center justify-between gap-2 text-[11px] text-[#7A6B5D] min-w-0">
                    <div className="flex items-center gap-1.5 truncate min-w-0">
                      <svg className="w-3 h-3 text-emerald-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                      <a
                        href={getFullPublishedUrl(activeProject)}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Click to open live working URL in a new tab"
                        className="truncate font-mono-code text-[#2B2118] hover:text-[#C27835] hover:underline"
                      >
                        {getFullPublishedUrl(activeProject)}
                      </a>
                    </div>
                    <button
                      onClick={() => {
                        navigator.clipboard?.writeText(getFullPublishedUrl(activeProject));
                        notify('Copied live working URL to clipboard.');
                      }}
                      className="text-[#C27835] hover:underline font-medium shrink-0 cursor-pointer"
                    >
                      Copy
                    </button>
                  </div>
                </div>

                {/* Center: Device Breakpoint Switcher (Desktop Full-Screen, Tablet 768px, Mobile 390px) */}
                <div className="flex items-center gap-1 bg-[#F6EFEB] p-1 rounded-lg border border-[#E8DED4] shrink-0">
                  <button
                    onClick={() => setPreviewBreakpoint('desktop')}
                    title="Full-Screen Desktop View (100%)"
                    className={`p-1 rounded transition-all cursor-pointer ${
                      previewBreakpoint === 'desktop'
                        ? 'bg-white text-[#2B2118] shadow-xs'
                        : 'text-[#7A6B5D] hover:text-[#2B2118]'
                    }`}
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => setPreviewBreakpoint('tablet')}
                    title="Tablet View (768px)"
                    className={`p-1 rounded transition-all cursor-pointer ${
                      previewBreakpoint === 'tablet'
                        ? 'bg-white text-[#2B2118] shadow-xs'
                        : 'text-[#7A6B5D] hover:text-[#2B2118]'
                    }`}
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => setPreviewBreakpoint('mobile')}
                    title="Mobile View (390px)"
                    className={`p-1 rounded transition-all cursor-pointer ${
                      previewBreakpoint === 'mobile'
                        ? 'bg-white text-[#2B2118] shadow-xs'
                        : 'text-[#7A6B5D] hover:text-[#2B2118]'
                    }`}
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                  </button>
                </div>

                {/* Right: Quick Tools (Download .APK, Figma, GitHub, Deploy) & Open Live URL in New Tab */}
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => handleDownloadAndroidApk(activeProject)}
                    title="Download Installable Android .APK Package"
                    className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>🤖 Download .APK</span>
                  </button>
                  <button
                    onClick={() => setFigmaModalOpen(true)}
                    title="Import from Figma"
                    className="hidden lg:inline-flex px-2.5 py-1 rounded-lg bg-[#FBF9F5] hover:bg-[#F6EFEB] border border-[#E8DED4] text-[11px] font-semibold text-[#2B2118] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Figma
                  </button>
                  <button
                    onClick={() => {
                      setModalTargetProject(activeProject);
                      setGithubModalOpen(true);
                    }}
                    title="Sync with GitHub Repository"
                    className="hidden lg:inline-flex px-2.5 py-1 rounded-lg bg-[#FBF9F5] hover:bg-[#F6EFEB] border border-[#E8DED4] text-[11px] font-semibold text-[#2B2118] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    GitHub
                  </button>
                  <button
                    onClick={() => {
                      setModalTargetProject(activeProject);
                      setDeployModalOpen(true);
                    }}
                    title="Open Cloud Deployment Center"
                    className="hidden xl:inline-flex px-2.5 py-1 rounded-lg bg-[#FBF9F5] hover:bg-[#F6EFEB] border border-[#E8DED4] text-[11px] font-semibold text-[#2B2118] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Deploy
                  </button>
                  <a
                    href={getFullPublishedUrl(activeProject)}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open Live Published Site in New Tab"
                    className="px-2.5 py-1 rounded-lg bg-[#2B2118] hover:bg-[#C27835] text-white transition-colors inline-flex items-center gap-1 text-[11px] font-semibold whitespace-nowrap shrink-0"
                  >
                    <span>Open Live</span>
                    <svg className="w-3 h-3 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                </div>
              </div>

              {workspaceTab === 'preview' && (
                <div className="flex-1 w-full h-full overflow-auto flex items-center justify-center p-0 m-0 border-0 custom-scrollbar">
                  <div
                    className="h-full w-full bg-white m-0 p-0 border-0 rounded-none overflow-hidden transition-all duration-200"
                    style={{
                      maxWidth:
                        previewBreakpoint === 'desktop'
                          ? '100%'
                          : previewBreakpoint === 'tablet'
                            ? '768px'
                            : '390px',
                    }}
                  >
                    <iframe
                      key={`${activeProject.id}_${previewIframeKey}`}
                      title={`${activeProject.name} Live Preview`}
                      srcDoc={activeProject.htmlContent}
                      sandbox="allow-scripts allow-forms allow-same-origin"
                      className="w-full h-full border-0 m-0 p-0 block"
                    />
                  </div>
                </div>
              )}

              {workspaceTab === 'code' && (
                <div className="flex-1 flex flex-col sm:flex-row bg-[#1E1E1E] text-[#D4D4D4] font-mono-code text-xs overflow-hidden">
                  {/* Left File Tree Explorer */}
                  <div className="w-full sm:w-64 border-b sm:border-b-0 sm:border-r border-[#333333] bg-[#252526] flex flex-col shrink-0">
                    <div className="p-3 uppercase tracking-wider text-[10px] text-[#858585] font-semibold border-b border-[#333333] flex items-center justify-between">
                      <span>Explorer</span>
                      <span className="text-[#C27835]">{activeProject.version}</span>
                    </div>
                    <div className="p-2 space-y-1 flex-1 overflow-y-auto">
                      <div className="px-2 py-1 text-[#CCCCCC] font-semibold flex items-center gap-1.5">
                        <span>▾</span>
                        <span>src / fullstack</span>
                      </div>
                      <div className="pl-3 space-y-0.5">
                        {activeProject.codeFiles.map((file, idx) => {
                          const ext = file.name.split('.').pop()?.toLowerCase();
                          const badgeColor =
                            ext === 'html'
                              ? 'text-[#E37933]'
                              : ext === 'js'
                                ? 'text-[#F1E05A]'
                                : ext === 'json'
                                  ? 'text-[#CBCB41]'
                                  : 'text-[#519ABA]';
                          const badgeLabel =
                            ext === 'html'
                              ? 'HTML'
                              : ext === 'js'
                                ? 'JS'
                                : ext === 'json'
                                  ? 'JSON'
                                  : 'MD';
                          return (
                            <button
                              key={file.name}
                              onClick={() => setSelectedCodeFileIdx(idx)}
                              className={`w-full text-left px-3 py-1.5 rounded flex items-center justify-between cursor-pointer ${
                                selectedCodeFileIdx === idx
                                  ? 'bg-[#37373D] text-white'
                                  : 'text-[#CCCCCC] hover:bg-[#2A2D2E]'
                              }`}
                            >
                              <span className="truncate">{file.name}</span>
                              <span className={`text-[10px] ${badgeColor} shrink-0 ml-2`}>{badgeLabel}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div className="p-3 border-t border-[#333333] bg-[#1E1E1E]/60 text-[11px] space-y-1 hidden sm:block">
                      <div className="text-[#858585]">Build Status</div>
                      <div className="flex items-center gap-1.5 text-emerald-400">
                        <span className="w-2 h-2 rounded-full bg-emerald-400" />
                        <span>Compiled Cleanly (Full-Stack)</span>
                      </div>
                    </div>
                  </div>

                  {/* Right Code Editor */}
                  <div className="flex-1 flex flex-col bg-[#1E1E1E]">
                    <div className="h-9 bg-[#252526] border-b border-[#333333] flex items-center justify-between px-4 text-[11px]">
                      <div className="flex items-center gap-2 overflow-x-auto">
                        <span className="text-[#E37933]">●</span>
                        <span className="text-white font-medium truncate">
                          {activeProject.codeFiles[selectedCodeFileIdx]?.name || 'index.html'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={handleDownloadProjectCode}
                          className="px-2.5 py-0.5 rounded bg-[#333333] hover:bg-[#444444] text-[#CCCCCC] font-sans text-[11px]"
                        >
                          Export HTML
                        </button>
                        <button
                          onClick={async () => {
                            await fetch(`/api/projects/${activeProject.id}`, {
                              method: 'PUT',
                              headers: getHeaders(),
                              body: JSON.stringify({
                                codeFiles: activeProject.codeFiles,
                                htmlContent: activeProject.codeFiles[0]?.content || activeProject.htmlContent,
                              }),
                            });
                            notify('Saved code changes to ZYNTRA Cloud.');
                          }}
                          className="px-2.5 py-0.5 rounded bg-[#C27835] text-white font-sans font-semibold shrink-0 cursor-pointer"
                        >
                          Save File
                        </button>
                      </div>
                    </div>
                    <textarea
                      value={activeProject.codeFiles[selectedCodeFileIdx]?.content || ''}
                      onChange={(e) => {
                        const updatedFiles = [...activeProject.codeFiles];
                        if (updatedFiles[selectedCodeFileIdx]) {
                          updatedFiles[selectedCodeFileIdx] = {
                            ...updatedFiles[selectedCodeFileIdx],
                            content: e.target.value,
                          };
                          setProjects((prev) =>
                            prev.map((p) =>
                              p.id === activeProject.id
                                ? {
                                    ...p,
                                    codeFiles: updatedFiles,
                                    htmlContent:
                                      selectedCodeFileIdx === 0 ? e.target.value : p.htmlContent,
                                  }
                                : p
                            )
                          );
                        }
                      }}
                      className="flex-1 w-full bg-[#1E1E1E] text-[#9CDCFE] p-4 focus:outline-none resize-none leading-relaxed custom-scrollbar"
                    />
                  </div>
                </div>
              )}

              {workspaceTab === '3d' && (
                <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-8 bg-[#1C1510] text-[#F6EFEB] space-y-4">
                  <div className="text-center max-w-lg space-y-2">
                    <span className="text-xs font-semibold text-[#E29752]">
                      ZYNTRA Interactive 2D / 3D Prototype Viewport
                    </span>
                    <h2 className="font-serif-display text-xl sm:text-2xl font-bold">
                      Interactive Canvas & Spatial Prototype Sandbox
                    </h2>
                    <p className="text-xs text-[#D6C7B8]">
                      Ask the ZYNTRA Co-pilot to generate an HTML5 Canvas 2D arcade game or WebGL 3D scene—it will render directly in the live preview frame.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setWorkspaceTab('preview');
                      executeGeminiGeneration({
                        promptText:
                          'Create an interactive 3D/2D HTML5 Canvas physics & rotating polyhedron showcase with interactive mouse controls and score counter',
                        mode: 'fast',
                        targetProject: activeProject,
                      });
                    }}
                    className="px-5 py-2.5 rounded-xl bg-[#C27835] text-white text-xs font-semibold cursor-pointer"
                  >
                    Generate Interactive Canvas Prototype Now
                  </button>
                </div>
              )}

              {/* Version History Slide-Over Drawer */}
              {versionDrawerOpen && (
                <div className="absolute inset-y-0 right-0 z-30 w-full max-w-xs bg-white border-l border-[#E8DED4] shadow-liquid-lg flex flex-col">
                  <div className="p-4 border-b border-[#E8DED4] flex items-center justify-between">
                    <h3 className="font-bold text-xs text-[#2B2118]">Version History ({activeProject.versions.length})</h3>
                    <button
                      onClick={() => setVersionDrawerOpen(false)}
                      className="text-[#7A6B5D] hover:text-[#2B2118]"
                    >
                      ×
                    </button>
                  </div>
                  <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar text-xs">
                    {activeProject.versions.map((ver) => (
                      <div key={ver.id} className="p-3 rounded-xl bg-[#FBF9F5] border border-[#E8DED4] space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#2B2118] font-mono-code">{ver.versionTag}</span>
                          <span className="text-[10px] text-[#7A6B5D]">
                            {new Date(ver.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#48382B]">{ver.releaseNote}</p>
                        <button
                          onClick={async () => {
                            await fetch(`/api/projects/${activeProject.id}`, {
                              method: 'PUT',
                              headers: getHeaders(),
                              body: JSON.stringify({
                                htmlContent: ver.htmlSnapshot,
                                version: ver.versionTag,
                              }),
                            });
                            await fetchBootstrapData();
                            notify(`Restored ${activeProject.name} to ${ver.versionTag}.`);
                          }}
                          className="text-[11px] font-semibold text-[#C27835] hover:underline pt-1"
                        >
                          Restore this version
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </main>
          </div>
        </div>
      )}

      {/* =====================================================================
          SCREEN 4: BUSINESS MANAGEMENT SUITE (100% Real Data + iOS Liquid Glass Nav)
         ===================================================================== */}
      {activeScreen === 'business' && (
        <div className="flex-1 flex flex-col md:flex-row pb-24 md:pb-0">
          {/* Mobile Horizontal iOS Liquid Glass Suite Tabs */}
          <div className="md:hidden ios-liquid-nav px-3 py-2 flex items-center gap-1.5 overflow-x-auto custom-scrollbar shrink-0 sticky top-16 z-20">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'products', label: `Products (${products.length})` },
              { id: 'inquiries', label: `Inquiries (${unreadInquiriesCount})` },
              { id: 'promotions', label: `Coupons (${promotions.length})` },
              { id: 'profile', label: 'Profile' },
              { id: 'settings', label: 'Settings' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setSuiteView(item.id as typeof suiteView)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
                  suiteView === item.id
                    ? 'ios-liquid-tab-active font-bold'
                    : 'ios-liquid-capsule text-[#7A6B5D]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Desktop Left iOS Liquid Glass Suite Navigation Sidebar */}
          <aside className="hidden md:flex w-64 ios-liquid-nav border-r border-[#E8DED4] flex-col p-3.5 space-y-1.5 shrink-0 md:sticky md:top-16 md:h-[calc(100dvh-4.5rem)]">
            <div className="px-3 py-2 text-[11px] font-bold text-[#7A6B5D] uppercase tracking-wider">
              Store Operations
            </div>
            {[
              { id: 'overview', label: 'Store Overview' },
              { id: 'products', label: `Products & Inventory (${products.length})` },
              { id: 'inquiries', label: `Inquiries Inbox (${unreadInquiriesCount})` },
              { id: 'promotions', label: `Promotion Studio (${promotions.length})` },
              { id: 'profile', label: 'Business Profile' },
              { id: 'settings', label: 'Business Settings' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setSuiteView(item.id as typeof suiteView)}
                className={`w-full text-left px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all cursor-pointer ${
                  suiteView === item.id
                    ? 'ios-liquid-tab-active font-bold'
                    : 'text-[#7A6B5D] hover:text-[#2B2118] hover:bg-white/50'
                }`}
              >
                {item.label}
              </button>
            ))}

            <div className="mt-auto p-3.5 rounded-2xl ios-liquid-capsule text-[11px] text-[#7A6B5D]">
              <div className="font-bold text-[#2B2118]">100% Live User Data</div>
              <div className="text-[10px] mt-0.5 leading-relaxed">
                Zero pre-filled fake items. Every product, inquiry, and coupon shown here is created by you or submitted live from your project preview.
              </div>
            </div>
          </aside>

          {/* Main Suite Viewport */}
          <main className="flex-1 p-4 sm:p-6 min-w-0">
            {suiteView === 'overview' && (
              <section className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h1 className="text-xl font-bold text-[#2B2118]">Store Overview</h1>
                    <p className="text-xs text-[#7A6B5D] mt-0.5">
                      Real-time catalog and customer inquiry metrics for {businessProfileForm.businessName}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => {
                        setEditingProduct({
                          title: '',
                          price: 24.0,
                          category: 'Featured',
                          stock: 25,
                          description: '',
                        });
                        setProductModalOpen(true);
                      }}
                      className="btn-liquid-glass px-3.5 py-1.5 rounded-full text-white text-xs font-semibold"
                    >
                      + Add Product
                    </button>
                    <button
                      onClick={() => setNewInquiryModalOpen(true)}
                      className="px-3.5 py-1.5 rounded-full ios-liquid-capsule text-xs font-semibold text-[#2B2118]"
                    >
                      + Record Inquiry
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
                  <div className="p-4 rounded-2xl bg-white border border-[#E8DED4]">
                    <div className="text-xs font-semibold text-[#7A6B5D]">Catalog Products</div>
                    <div className="text-2xl font-bold text-[#2B2118] mt-1">{products.length}</div>
                    <div className="text-[11px] text-emerald-700 mt-1">
                      {products.reduce((acc, p) => acc + p.stock, 0)} total units in stock
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-white border border-[#E8DED4]">
                    <div className="text-xs font-semibold text-[#7A6B5D]">Inventory Value</div>
                    <div className="text-2xl font-bold text-[#2B2118] mt-1">
                      ${products.reduce((acc, p) => acc + p.price * p.stock, 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </div>
                    <div className="text-[11px] text-[#7A6B5D] mt-1">Computed from your real products</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-white border border-[#E8DED4]">
                    <div className="text-xs font-semibold text-[#7A6B5D]">Customer Inquiries</div>
                    <div className="text-2xl font-bold text-[#2B2118] mt-1">{unreadInquiriesCount} Unread</div>
                    <div className="text-[11px] text-[#C27835] mt-1">{inquiries.length} total recorded</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-white border border-[#E8DED4]">
                    <div className="text-xs font-semibold text-[#7A6B5D]">Active Coupons</div>
                    <div className="text-2xl font-bold text-[#2B2118] mt-1">{promotions.length}</div>
                    <div className="text-[11px] text-emerald-700 mt-1">Promotion Studio synced</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E8DED4] p-4 sm:p-5 overflow-x-auto">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-bold text-sm text-[#2B2118]">Live Store Catalog</h3>
                      <button
                        onClick={() => setSuiteView('products')}
                        className="text-xs text-[#C27835] font-semibold hover:underline"
                      >
                        Manage Catalog
                      </button>
                    </div>
                    {products.length === 0 ? (
                      <div className="py-8 text-center space-y-2 text-xs text-[#7A6B5D]">
                        <div className="font-semibold text-[#2B2118]">Your product catalog is empty</div>
                        <p>Add your first real product to track inventory and pricing.</p>
                        <button
                          onClick={() => {
                            setEditingProduct({
                              title: '',
                              price: 24.0,
                              category: 'General',
                              stock: 25,
                              description: '',
                            });
                            setProductModalOpen(true);
                          }}
                          className="btn-liquid-glass px-4 py-1.5 rounded-full text-white text-xs font-semibold mt-1"
                        >
                          + Add First Product
                        </button>
                      </div>
                    ) : (
                      <table className="w-full text-left text-xs tabular-nums min-w-[420px]">
                        <thead>
                          <tr className="border-b border-[#E8DED4] text-[#7A6B5D]">
                            <th className="pb-2 font-medium">SKU</th>
                            <th className="pb-2 font-medium">Product</th>
                            <th className="pb-2 font-medium">Stock</th>
                            <th className="pb-2 font-medium">Price</th>
                            <th className="pb-2 font-medium">Category</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E8DED4]">
                          {products.map((prod) => (
                            <tr key={prod.id}>
                              <td className="py-2.5 font-mono-code">{prod.sku}</td>
                              <td className="py-2.5 font-medium text-[#2B2118]">{prod.title}</td>
                              <td className="py-2.5 text-[#7A6B5D]">{prod.stock} units</td>
                              <td className="py-2.5 font-bold">${prod.price.toFixed(2)}</td>
                              <td className="py-2.5 text-[11px] text-[#7A6B5D]">{prod.category}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>

                  <div className="bg-[#F6EFEB]/70 rounded-2xl border border-[#E8DED4] p-5 flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-sm text-[#2B2118]">Website & Live Store</h3>
                      <p className="text-xs text-[#7A6B5D] mt-1">
                        Connected to your ZYNTRA Creation Workspace project. Submitting the contact form inside your live preview sends real inquiries straight to your Inbox.
                      </p>
                      <div className="mt-4 p-3 rounded-xl bg-white border border-[#E8DED4] space-y-1.5">
                        <div className="text-[10px] font-semibold text-[#7A6B5D]">Live Working Storefront URL</div>
                        <a
                          href={getFullPublishedUrl(activeProject)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block text-xs font-mono-code font-bold text-[#C27835] hover:underline break-all"
                        >
                          {getFullPublishedUrl(activeProject)}
                        </a>
                      </div>
                    </div>
                    <div className="pt-4 flex flex-wrap gap-2">
                      <a
                        href={getFullPublishedUrl(activeProject)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 py-2.5 px-3 rounded-xl bg-white border border-[#E8DED4] hover:border-[#C27835] text-[#2B2118] text-xs font-semibold text-center whitespace-nowrap shrink-0"
                      >
                        Open Live Store ↗
                      </a>
                      <button
                        onClick={() => setActiveScreen('workspace')}
                        className="flex-1 py-2.5 px-3 rounded-xl bg-[#2B2118] hover:bg-[#C27835] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Open Workspace
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {suiteView === 'products' && (
              <section className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h1 className="text-xl font-bold text-[#2B2118]">Product Management</h1>
                    <p className="text-xs text-[#7A6B5D] mt-0.5">
                      Add, edit, and delete real products in your persistent ZYNTRA catalog
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setEditingProduct({
                        title: '',
                        price: 24.0,
                        category: 'Featured',
                        stock: 50,
                        description: '',
                      });
                      setProductModalOpen(true);
                    }}
                    className="btn-liquid-glass px-4 py-2 rounded-full text-white text-xs font-semibold"
                  >
                    + Add New Product
                  </button>
                </div>

                {products.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-[#E8DED4] p-10 text-center space-y-3 text-xs">
                    <div className="font-bold text-sm text-[#2B2118]">No products in your catalog yet</div>
                    <p className="text-[#7A6B5D] max-w-md mx-auto">
                      Click "+ Add New Product" to create your first real inventory item with custom SKU, pricing, and stock count.
                    </p>
                  </div>
                ) : (
                  <div className="bg-white rounded-2xl border border-[#E8DED4] overflow-x-auto">
                    <table className="w-full text-left text-xs tabular-nums min-w-[520px]">
                      <thead className="bg-[#FBF9F5] border-b border-[#E8DED4] text-[#7A6B5D]">
                        <tr>
                          <th className="p-3 font-semibold">Product</th>
                          <th className="p-3 font-semibold">Category</th>
                          <th className="p-3 font-semibold">Price</th>
                          <th className="p-3 font-semibold">Inventory</th>
                          <th className="p-3 font-semibold">Status</th>
                          <th className="p-3 font-semibold text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E8DED4]">
                        {products.map((prod) => (
                          <tr key={prod.id} className="hover:bg-[#F6EFEB]/40">
                            <td className="p-3">
                              <div className="font-bold text-[#2B2118]">{prod.title}</div>
                              <div className="text-[10px] text-[#7A6B5D] font-mono-code">SKU: {prod.sku}</div>
                            </td>
                            <td className="p-3 font-medium">{prod.category}</td>
                            <td className="p-3 font-bold">${prod.price.toFixed(2)}</td>
                            <td className="p-3">{prod.stock} in stock</td>
                            <td className="p-3 font-semibold text-emerald-700">{prod.status}</td>
                            <td className="p-3 text-right space-x-3">
                              <button
                                onClick={() => {
                                  setEditingProduct(prod);
                                  setProductModalOpen(true);
                                }}
                                className="text-[#C27835] font-semibold hover:underline"
                              >
                                Edit
                              </button>
                              <button
                                onClick={async () => {
                                  await fetch(`/api/products/${prod.id}`, {
                                    method: 'DELETE',
                                    headers: getHeaders(),
                                  });
                                  await fetchBootstrapData();
                                  notify('Product deleted.');
                                }}
                                className="text-red-600 font-semibold hover:underline"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}

            {suiteView === 'inquiries' && (
              <section className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h1 className="text-xl font-bold text-[#2B2118]">Customer Inquiry Inbox</h1>
                    <p className="text-xs text-[#7A6B5D] mt-0.5">
                      Real customer inquiries submitted from your live project preview or logged manually
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => setNewInquiryModalOpen(true)}
                      className="btn-liquid-glass px-4 py-1.5 rounded-full text-white text-xs font-semibold"
                    >
                      + Record Customer Inquiry
                    </button>
                  </div>
                </div>

                {newInquiryModalOpen && (
                  <form
                    onSubmit={handleCreateManualInquiry}
                    className="bg-white rounded-2xl border border-[#C27835] p-4 space-y-3 text-xs"
                  >
                    <div className="font-bold text-[#2B2118]">Record Real Customer Inquiry</div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        required
                        value={newInqName}
                        onChange={(e) => setNewInqName(e.target.value)}
                        placeholder="Customer Name"
                        className="px-3 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5]"
                      />
                      <input
                        type="email"
                        required
                        value={newInqEmail}
                        onChange={(e) => setNewInqEmail(e.target.value)}
                        placeholder="Customer Email"
                        className="px-3 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5]"
                      />
                      <input
                        type="text"
                        value={newInqCategory}
                        onChange={(e) => setNewInqCategory(e.target.value)}
                        placeholder="Category (e.g. Order / Wholesale)"
                        className="px-3 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5]"
                      />
                    </div>
                    <textarea
                      rows={2}
                      required
                      value={newInqMessage}
                      onChange={(e) => setNewInqMessage(e.target.value)}
                      placeholder="Customer message or order details..."
                      className="w-full px-3 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5]"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setNewInquiryModalOpen(false)}
                        className="px-3 py-1.5 rounded-xl border border-[#E8DED4]"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-xl bg-[#2B2118] text-white font-semibold"
                      >
                        Save Inquiry
                      </button>
                    </div>
                  </form>
                )}

                {inquiries.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-[#E8DED4] p-10 text-center space-y-2 text-xs">
                    <div className="font-bold text-sm text-[#2B2118]">No customer inquiries yet</div>
                    <p className="text-[#7A6B5D] max-w-md mx-auto">
                      Submit the live inquiry form inside any project's Live Preview or click "+ Record Customer Inquiry" above to log a real lead.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {inquiries
                      .filter((i) => inquiryFilter === 'all' || i.category === inquiryFilter)
                      .map((inq) => (
                        <div
                          key={inq.id}
                          className="bg-white rounded-2xl border border-[#E8DED4] p-4 space-y-3"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <div className="text-xs text-[#7A6B5D]">
                                <strong className="text-[#2B2118]">{inq.customerName}</strong>
                                <span aria-hidden="true"> · </span>
                                <span>{inq.category}</span>
                                <span aria-hidden="true"> · </span>
                                <span className="capitalize font-semibold text-[#C27835]">{inq.status}</span>
                              </div>
                              <p className="text-xs text-[#2B2118] mt-2 leading-relaxed">"{inq.message}"</p>
                              <div className="text-[11px] text-[#7A6B5D] mt-1 font-mono-code">
                                Email: {inq.customerEmail} · {new Date(inq.createdAt).toLocaleString()}
                              </div>
                              {inq.replyText && (
                                <div className="mt-2 p-2.5 rounded-xl bg-[#FBF9F5] border border-[#E8DED4] text-xs">
                                  <span className="font-semibold text-[#C27835]">Your Reply: </span>
                                  {inq.replyText}
                                </div>
                              )}
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                onClick={() =>
                                  setReplyingInquiryId(replyingInquiryId === inq.id ? null : inq.id)
                                }
                                className="px-3 py-1.5 rounded-lg bg-[#2B2118] text-white text-xs font-semibold hover:bg-[#C27835]"
                              >
                                {inq.replyText ? 'Update Reply' : 'Reply'}
                              </button>
                              <button
                                onClick={async () => {
                                  await fetch(`/api/inquiries/${inq.id}`, {
                                    method: 'DELETE',
                                    headers: getHeaders(),
                                  });
                                  await fetchBootstrapData();
                                  notify('Inquiry removed.');
                                }}
                                className="px-2.5 py-1.5 rounded-lg border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-50"
                              >
                                Delete
                              </button>
                            </div>
                          </div>

                          {replyingInquiryId === inq.id && (
                            <div className="flex gap-2 pt-2 border-t border-[#E8DED4]">
                              <input
                                type="text"
                                value={inquiryReplyText}
                                onChange={(e) => setInquiryReplyText(e.target.value)}
                                placeholder={`Write reply to ${inq.customerName}...`}
                                className="flex-1 px-3 py-1.5 rounded-xl border border-[#E8DED4] bg-[#FBF9F5] text-xs"
                              />
                              <button
                                onClick={() => handleReplyInquiry(inq.id)}
                                className="px-4 py-1.5 rounded-xl bg-[#C27835] text-white text-xs font-semibold"
                              >
                                Send
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                  </div>
                )}
              </section>
            )}

            {suiteView === 'promotions' && (
              <section className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-xl font-bold text-[#2B2118]">Promotion Studio</h1>
                    <p className="text-xs text-[#7A6B5D] mt-0.5">
                      Create and manage real discount coupons for your storefront
                    </p>
                  </div>
                  <button
                    onClick={() => setPromoModalOpen(true)}
                    className="btn-liquid-glass px-4 py-2 rounded-full text-white text-xs font-semibold"
                  >
                    + New Coupon
                  </button>
                </div>

                {promoModalOpen && (
                  <form
                    onSubmit={handleCreatePromo}
                    className="bg-white rounded-2xl border border-[#C27835] p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs"
                  >
                    <input
                      type="text"
                      required
                      value={newPromoCode}
                      onChange={(e) => setNewPromoCode(e.target.value)}
                      placeholder="CODE (e.g. LAUNCH20)"
                      className="px-3 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5] font-mono-code"
                    />
                    <input
                      type="text"
                      value={newPromoDesc}
                      onChange={(e) => setNewPromoDesc(e.target.value)}
                      placeholder="Description"
                      className="px-3 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5]"
                    />
                    <input
                      type="number"
                      min={1}
                      max={95}
                      value={newPromoDiscount}
                      onChange={(e) => setNewPromoDiscount(Number(e.target.value))}
                      placeholder="Discount %"
                      className="px-3 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5]"
                    />
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="flex-1 py-2 rounded-xl bg-[#2B2118] text-white font-semibold"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setPromoModalOpen(false)}
                        className="px-3 py-2 rounded-xl border border-[#E8DED4]"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {promotions.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-[#E8DED4] p-10 text-center space-y-2 text-xs">
                    <div className="font-bold text-sm text-[#2B2118]">No active coupons yet</div>
                    <p className="text-[#7A6B5D] max-w-md mx-auto">
                      Click "+ New Coupon" above to create a real promotional discount code.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 tabular-nums">
                    {promotions.map((promo) => (
                      <div key={promo.id} className="p-4 rounded-2xl bg-white border border-[#E8DED4]">
                        <div className="flex items-center justify-between">
                          <span className="font-mono-code text-sm font-bold text-[#2B2118] bg-[#F6EFEB] px-2.5 py-1 rounded">
                            {promo.code} ({promo.discountPercent}% OFF)
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-emerald-700">{promo.status}</span>
                            <button
                              onClick={async () => {
                                await fetch(`/api/promotions/${promo.id}`, {
                                  method: 'DELETE',
                                  headers: getHeaders(),
                                });
                                await fetchBootstrapData();
                                notify('Promotion deleted.');
                              }}
                              className="text-xs text-red-600 font-semibold hover:underline"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                        <div className="text-xs font-bold text-[#2B2118] mt-3">{promo.description}</div>
                        <div className="text-[11px] text-[#7A6B5D] mt-1">
                          Used {promo.usageCount} times · Expires {promo.expiresAt}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {suiteView === 'profile' && (
              <section className="space-y-6">
                <div>
                  <h1 className="text-xl font-bold text-[#2B2118]">Business Profile</h1>
                  <p className="text-xs text-[#7A6B5D] mt-0.5">
                    Brand details, currency, and support contact persisted to the ZYNTRA database
                  </p>
                </div>
                <div className="bg-white rounded-2xl border border-[#E8DED4] p-6 max-w-2xl space-y-4 text-xs">
                  <div>
                    <label className="block font-semibold text-[#2B2118] mb-1">Business Name</label>
                    <input
                      type="text"
                      value={businessProfileForm.businessName}
                      onChange={(e) =>
                        setBusinessProfileForm({ ...businessProfileForm, businessName: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#2B2118] mb-1">Tagline / Brand Statement</label>
                    <input
                      type="text"
                      value={businessProfileForm.tagline}
                      onChange={(e) =>
                        setBusinessProfileForm({ ...businessProfileForm, tagline: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-[#2B2118] mb-1">Store Currency</label>
                      <select
                        value={businessProfileForm.currency}
                        onChange={(e) =>
                          setBusinessProfileForm({ ...businessProfileForm, currency: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5]"
                      >
                        <option value="USD">USD ($)</option>
                        <option value="EUR">EUR (€)</option>
                        <option value="GBP">GBP (£)</option>
                        <option value="INR">INR (₹)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-[#2B2118] mb-1">Support Email</label>
                      <input
                        type="email"
                        value={businessProfileForm.supportEmail}
                        onChange={(e) =>
                          setBusinessProfileForm({ ...businessProfileForm, supportEmail: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5]"
                      />
                    </div>
                  </div>
                  <button
                    onClick={handleSaveBusinessProfile}
                    className="btn-liquid-glass px-5 py-2.5 rounded-full text-white font-semibold"
                  >
                    Save Changes
                  </button>
                </div>
              </section>
            )}

            {suiteView === 'settings' && (
              <section className="space-y-6">
                <div>
                  <h1 className="text-xl font-bold text-[#2B2118]">Business Settings & Integrations</h1>
                  <p className="text-xs text-[#7A6B5D] mt-0.5">
                    Custom domain routing and backend checkout status
                  </p>
                </div>
                <div className="bg-white rounded-2xl border border-[#E8DED4] p-6 max-w-2xl space-y-4 text-xs">
                  <div>
                    <label className="block font-semibold text-[#2B2118] mb-1">Custom Domain</label>
                    <input
                      type="text"
                      value={businessProfileForm.customDomain}
                      onChange={(e) =>
                        setBusinessProfileForm({ ...businessProfileForm, customDomain: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5] font-mono-code"
                    />
                  </div>
                  <button
                    onClick={handleSaveBusinessProfile}
                    className="btn-liquid-glass px-5 py-2.5 rounded-full text-white font-semibold"
                  >
                    Save Settings
                  </button>
                </div>
              </section>
            )}
          </main>
        </div>
      )}

      {/* =====================================================================
          SCREEN 5: ACCOUNT & PREFERENCES (Preserving drewof_account_preferences_6843f2cf.html)
         ===================================================================== */}
      {activeScreen === 'account' && (
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 md:pb-10">
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="bg-white rounded-3xl border border-[#E8DED3] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#8B6248] to-[#49372B] text-white flex items-center justify-center text-xl font-bold shadow-md">
                  {(currentUser?.fullName || profileNameInput || 'ZU')
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-xl font-bold text-[#49372B]">
                      {currentUser?.fullName || profileNameInput || 'ZYNTRA Guest'}
                    </h1>
                    <span className="text-xs text-[#8B6248] font-semibold">
                      · {currentUser?.plan || 'Free Tier'}
                    </span>
                  </div>
                  <p className="text-xs text-[#817468] mt-0.5">
                    {currentUser?.email || 'Sign in to sync your ZYNTRA profile'} · ZYNTRA Account
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {currentUser?.role === 'admin' && (
                  <button
                    onClick={() => setActiveScreen('admin')}
                    className="px-3.5 py-1.5 rounded-xl bg-[#C27835] text-white text-xs font-semibold"
                  >
                    Open Admin Portal
                  </button>
                )}
                {currentUser ? (
                  <button
                    onClick={handleLogout}
                    className="px-3.5 py-1.5 rounded-xl border border-[#E8DED3] bg-[#FFFDF9] hover:bg-[#FFF8F0] text-xs font-semibold text-[#49372B]"
                  >
                    Log Out
                  </button>
                ) : (
                  <button
                    onClick={() => setAuthModalOpen(true)}
                    className="px-3.5 py-1.5 rounded-xl bg-[#8B6248] text-white text-xs font-semibold"
                  >
                    Sign In / Register
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-1">
                {[
                  { id: 'profile', label: 'Profile Details' },
                  { id: 'appearance', label: 'Appearance & Themes' },
                  { id: 'notifications', label: 'Notifications' },
                  { id: 'security', label: 'Security & Auth' },
                  { id: 'integrations', label: 'Connected Services' },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setAccountTab(t.id as typeof accountTab)}
                    className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold ${
                      accountTab === t.id
                        ? 'bg-[#49372B] text-white'
                        : 'text-[#817468] hover:text-[#49372B] hover:bg-[#FFF8F0]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="md:col-span-2 space-y-6">
                {accountTab === 'profile' && (
                  <div className="bg-white rounded-3xl border border-[#E8DED3] p-6 space-y-4">
                    <h2 className="font-bold text-sm text-[#49372B]">Personal Information</h2>
                    <div>
                      <label className="block text-xs font-semibold text-[#49372B] mb-1">Full Name</label>
                      <input
                        type="text"
                        value={profileNameInput}
                        onChange={(e) => setProfileNameInput(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DED3] bg-[#FFFDF9] text-xs text-[#49372B]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#49372B] mb-1">Email Address</label>
                      <input
                        type="email"
                        readOnly
                        value={currentUser?.email || 'Sign in to view verified email'}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DED3] bg-[#FFFDF9] text-xs text-[#817468]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#49372B] mb-1">Bio / Role</label>
                      <input
                        type="text"
                        value={profileBioInput}
                        onChange={(e) => setProfileBioInput(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DED3] bg-[#FFFDF9] text-xs text-[#49372B]"
                      />
                    </div>
                    <button
                      onClick={handleSaveAccountProfile}
                      className="px-5 py-2.5 rounded-xl bg-[#8B6248] text-white text-xs font-semibold shadow-glass-button"
                    >
                      Save Changes
                    </button>
                  </div>
                )}

                {accountTab === 'appearance' && (
                  <div className="bg-white rounded-3xl border border-[#E8DED3] p-6 space-y-4">
                    <h2 className="font-bold text-sm text-[#49372B]">ZYNTRA Theme Preferences</h2>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { id: 'light', title: 'White Chocolate', sub: 'Light (Default)' },
                        { id: 'dark', title: 'Deep Cocoa', sub: 'Dark Mode' },
                        { id: 'system', title: 'System Aware', sub: 'OS Synced' },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          onClick={() => setThemePreference(opt.id as typeof themePreference)}
                          className={`p-4 rounded-2xl border text-center cursor-pointer ${
                            themePreference === opt.id
                              ? 'border-2 border-[#8B6248] bg-[#FFFDF9]'
                              : 'border-[#E8DED3] bg-[#FFF8F0]'
                          }`}
                        >
                          <div className="font-bold text-xs text-[#49372B]">{opt.title}</div>
                          <div className="text-[10px] text-[#817468] mt-0.5">{opt.sub}</div>
                        </button>
                      ))}
                    </div>
                    <button
                      onClick={handleSaveAccountProfile}
                      className="px-5 py-2 rounded-xl bg-[#8B6248] text-white text-xs font-semibold"
                    >
                      Save Theme Preference
                    </button>
                  </div>
                )}

                {accountTab === 'notifications' && (
                  <div className="bg-white rounded-3xl border border-[#E8DED3] p-6 space-y-4">
                    <h2 className="font-bold text-sm text-[#49372B]">Notification Preferences</h2>
                    <div className="space-y-3 text-xs">
                      <label className="flex items-center justify-between p-3 rounded-xl border border-[#E8DED3] bg-[#FFFDF9] cursor-pointer">
                        <div>
                          <div className="font-semibold text-[#49372B]">Customer Inquiries Alert</div>
                          <div className="text-[10px] text-[#817468]">
                            Notify whenever an inquiry arrives on your live ZYNTRA store.
                          </div>
                        </div>
                        <input
                          type="checkbox"
                          checked={notifyInquiries}
                          onChange={(e) => setNotifyInquiries(e.target.checked)}
                          className="w-4 h-4"
                        />
                      </label>
                      <label className="flex items-center justify-between p-3 rounded-xl border border-[#E8DED3] bg-[#FFFDF9] cursor-pointer">
                        <div>
                          <div className="font-semibold text-[#49372B]">Project Deployment Status</div>
                          <div className="text-[10px] text-[#817468]">
                            Notify when project builds or publishes complete.
                          </div>
                        </div>
                        <input
                          type="checkbox"
                          checked={notifyDeployments}
                          onChange={(e) => setNotifyDeployments(e.target.checked)}
                          className="w-4 h-4"
                        />
                      </label>
                    </div>
                    <button
                      onClick={handleSaveAccountProfile}
                      className="px-5 py-2 rounded-xl bg-[#8B6248] text-white text-xs font-semibold"
                    >
                      Save Notification Settings
                    </button>
                  </div>
                )}

                {accountTab === 'security' && (
                  <div className="bg-white rounded-3xl border border-[#E8DED3] p-6 space-y-4">
                    <h2 className="font-bold text-sm text-[#49372B]">Security & Authentication</h2>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#49372B] mb-1">New Password</label>
                        <input
                          type="password"
                          value={newPasswordInput}
                          onChange={(e) => setNewPasswordInput(e.target.value)}
                          placeholder="••••••••••••"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DED3] bg-[#FFFDF9] text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#49372B] mb-1">Confirm Password</label>
                        <input
                          type="password"
                          value={confirmNewPasswordInput}
                          onChange={(e) => setConfirmNewPasswordInput(e.target.value)}
                          placeholder="••••••••••••"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DED3] bg-[#FFFDF9] text-xs"
                        />
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        if (newPasswordInput !== confirmNewPasswordInput) {
                          notify('New passwords do not match.');
                          return;
                        }
                        handleSaveAccountProfile();
                      }}
                      className="px-5 py-2.5 rounded-xl bg-[#49372B] text-white text-xs font-semibold"
                    >
                      Update ZYNTRA Password
                    </button>

                    <div className="pt-4 border-t border-[#E8DED3]">
                      <h3 className="font-bold text-xs text-red-600 mb-1">Danger Zone</h3>
                      <p className="text-[11px] text-[#817468] mb-3">
                        Deleting your ZYNTRA account will remove all project workspaces and stored personal data.
                      </p>
                      <button
                        onClick={handleDeleteOwnAccount}
                        className="px-4 py-2 rounded-xl border border-red-300 text-red-600 hover:bg-red-50 text-xs font-semibold"
                      >
                        Delete Account Permanently
                      </button>
                    </div>
                  </div>
                )}

                {accountTab === 'integrations' && (
                  <div className="bg-white rounded-3xl border border-[#E8DED3] p-6 space-y-4">
                    <h2 className="font-bold text-sm text-[#49372B]">Connected Services</h2>
                    <div className="space-y-3 text-xs">
                      <div className="p-3 rounded-xl border border-[#E8DED3] bg-[#FFFDF9] flex items-center justify-between">
                        <div>
                          <div className="font-semibold text-[#49372B]">Google Firebase Authentication & Firestore</div>
                          <div className="text-[10px] text-[#817468]">
                            Connected to project parabolic-zodiac-76rpq with Zero-Trust security rules.
                          </div>
                        </div>
                        <span className="text-emerald-700 font-semibold">Active</span>
                      </div>
                      <div className="p-3 rounded-xl border border-[#E8DED3] bg-[#FFFDF9] flex items-center justify-between gap-2">
                        <div>
                          <div className="font-semibold text-[#49372B]">ZYNTRA Server-Side AI Engine</div>
                          <div className="text-[10px] text-[#817468]">
                            Profile: {aiStatus.activeModel} · Server-side proxy active.
                          </div>
                        </div>
                        <span className="text-emerald-700 font-semibold shrink-0">
                          {aiStatus.configured ? 'Connected' : 'Configure in Secrets'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      )}

      {/* =====================================================================
          SCREEN: ZYNTRA CLOUD DASHBOARD (SECTION 26) & INTEGRATIONS MARKETPLACE (SECTIONS 33-34)
         ===================================================================== */}
      {activeScreen === 'cloud' && (
        <main className="flex-1 pb-24 md:pb-10">
          <CloudDashboardView
            projects={projects}
            cloudFiles={cloudFiles}
            cloudActivity={cloudActivity}
            deployments={deployments}
            cloudSaveState={cloudSaveState}
            cloudMetrics={cloudMetrics}
            onOpenProject={(proj) => {
              setActiveProjectId(proj.id);
              setActiveScreen('workspace');
            }}
            onCreateProjectClick={() => setCreateProjectModalOpen(true)}
            onRenameProject={async (proj, newName) => {
              setCloudSaveState('Saving');
              await fetch(`/api/projects/${proj.id}`, {
                method: 'PUT',
                headers: getHeaders(),
                body: JSON.stringify({ name: newName }),
              });
              await fetchBootstrapData();
              notify(`Renamed project to "${newName}".`);
            }}
            onDuplicateProject={async (projId) => {
              setCloudSaveState('Saving');
              await fetch(`/api/projects/${projId}/duplicate`, {
                method: 'POST',
                headers: getHeaders(),
              });
              await fetchBootstrapData();
              notify('Project duplicated in ZYNTRA Cloud.');
            }}
            onToggleArchiveProject={async (proj) => {
              const nextStatus = proj.status === 'archived' ? 'draft' : 'archived';
              setCloudSaveState('Saving');
              await fetch(`/api/projects/${proj.id}`, {
                method: 'PUT',
                headers: getHeaders(),
                body: JSON.stringify({ status: nextStatus }),
              });
              await fetchBootstrapData();
              notify(`Project "${proj.name}" ${nextStatus === 'archived' ? 'archived' : 'restored'}.`);
            }}
            onDeleteProject={async (projId) => {
              await handleDeleteProject(projId);
            }}
            onExportProjectBundle={async (projId) => {
              const res = await fetch(`/api/cloud/projects/${projId}/export`, {
                method: 'POST',
                headers: getHeaders(),
              });
              const data = await res.json();
              if (res.ok && data.signedUrl) {
                await fetchBootstrapData();
                notify('Exported project bundle to private cloud storage bucket.');
                const a = document.createElement('a');
                a.href = data.signedUrl;
                a.download = data.file?.fileName || 'project_bundle.json';
                a.click();
              } else {
                notify(data.error || 'Could not export bundle.');
              }
            }}
            onUploadCloudFile={async (payload) => {
              const res = await fetch('/api/cloud/files', {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify(payload),
              });
              const data = await res.json();
              if (!res.ok) {
                throw new Error(data.error || 'Cloud file upload failed.');
              }
              await fetchBootstrapData();
              notify(`Uploaded "${payload.fileName}" to private cloud storage bucket.`);
            }}
            onDeleteCloudFile={async (fileId) => {
              const res = await fetch(`/api/cloud/files/${fileId}`, {
                method: 'DELETE',
                headers: getHeaders(),
              });
              if (res.ok) {
                await fetchBootstrapData();
                notify('Deleted file from cloud storage bucket.');
              }
            }}
            onDownloadSignedFile={async (fileId) => {
              const res = await fetch(`/api/cloud/files/${fileId}/signed-url`, {
                headers: getHeaders(),
              });
              const data = await res.json();
              if (res.ok && data.signedUrl) {
                const a = document.createElement('a');
                a.href = data.signedUrl;
                a.click();
                notify('Generated 15-minute HMAC signed download link.');
              } else {
                notify(data.error || 'Could not generate signed link.');
              }
            }}
            onOpenDeployModal={(proj) => {
              setModalTargetProject(proj);
              setDeployModalOpen(true);
            }}
            onOpenGitHubModal={(proj) => {
              setModalTargetProject(proj);
              setGithubModalOpen(true);
            }}
            onOpenFigmaModal={() => setFigmaModalOpen(true)}
            onSyncNow={async () => {
              setCloudSaveState('Syncing');
              await fetchBootstrapData();
              notify('Synchronized workspace state with ZYNTRA Cloud.');
            }}
          />
        </main>
      )}

      {activeScreen === 'integrations' && (
        <main className="flex-1 pb-24 md:pb-10">
          <IntegrationsMarketplaceView
            integrations={integrations}
            onRefreshIntegrations={async () => {
              await fetchBootstrapData();
            }}
            onOpenGitHubModal={() => {
              setModalTargetProject(activeProject || null);
              setGithubModalOpen(true);
            }}
            onOpenFigmaModal={() => setFigmaModalOpen(true)}
          />
        </main>
      )}

      {/* =====================================================================
          PUBLIC PAGES: FAQ, TERMS, PRIVACY, COOKIES, HELP, SUPPORT, ADMIN
         ===================================================================== */}
      {activeScreen === 'faq' && (
        <main className="flex-1 pb-24 md:pb-10">
          <FaqPublicView faqs={faqs} onNavigate={(v) => setActiveScreen(v as ActiveScreen)} />
        </main>
      )}

      {(['terms', 'privacy', 'cookies', 'help'] as const).includes(activeScreen as 'terms') && (
        <main className="flex-1 pb-24 md:pb-10">
          {legalDocs.find((d) => d.docType === activeScreen) && (
            <LegalDocumentPublicView
              document={legalDocs.find((d) => d.docType === activeScreen)!}
              onNavigate={(v) => setActiveScreen(v as ActiveScreen)}
              onOpenCookieModal={() => setCookieModalOpen(true)}
            />
          )}
        </main>
      )}

      {activeScreen === 'support' && (
        <main className="flex-1 pb-24 md:pb-10">
          <SupportCenterView
            user={currentUser}
            tickets={supportTickets}
            onCreateTicket={async (payload) => {
              const res = await fetch('/api/support/tickets', {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify(payload),
              });
              if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error);
              }
              await fetchBootstrapData();
            }}
            onReplyTicket={async (ticketId, body) => {
              await fetch(`/api/support/tickets/${ticketId}/reply`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({ body }),
              });
              await fetchBootstrapData();
            }}
          />
        </main>
      )}

      {activeScreen === 'admin' && (
        <main className="flex-1 pb-24 md:pb-10">
          <AdminPortalView
            currentUser={currentUser}
            authToken={authToken}
            onAdminAuthenticated={async (usr, tok) => {
              setCurrentUser(usr);
              setAuthToken(tok);
              localStorage.setItem('zyntra_token', tok);
              await fetchBootstrapData(tok, usr);
              notify('Authenticated into ZYNTRA Admin Portal.');
            }}
            onGoogleSignIn={handleGoogleSignIn}
            onRefreshBootstrap={() => fetchBootstrapData()}
            projects={projects}
            faqs={faqs}
            legalDocs={legalDocs}
            announcements={announcements}
            supportTickets={supportTickets}
            aiStatus={aiStatus}
            systemSettings={systemSettings}
            adminData={adminData}
            onNavigatePublic={(v) => setActiveScreen(v as ActiveScreen)}
          />
        </main>
      )}

      {/* =====================================================================
          COOKIE CONSENT BANNER (Displayed on First Visit) & PREFERENCES MODAL
         ===================================================================== */}
      {!cookieConsentGiven && (
        <div className="fixed bottom-16 md:bottom-4 inset-x-3 sm:inset-x-4 max-w-4xl mx-auto z-40 bg-white border border-[#E8DED4] rounded-2xl p-4 shadow-liquid-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs">
          <div className="space-y-1">
            <div className="font-bold text-[#2B2118]">ZYNTRA Cookie & Privacy Consent</div>
            <p className="text-[#7A6B5D]">
              We use essential cookies to keep your session secure and store your consent choices. Optional analytics or marketing cookies are never activated without your consent. Read our{' '}
              <button
                onClick={() => setActiveScreen('cookies')}
                className="text-[#C27835] font-semibold underline"
              >
                Cookie Policy
              </button>
              .
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() =>
                saveCookieConsentChoice({
                  essential: true,
                  preferences: false,
                  analytics: false,
                  marketing: false,
                })
              }
              className="px-3 py-1.5 rounded-xl border border-[#E8DED4] bg-[#FBF9F5] font-semibold text-[#2B2118]"
            >
              Reject Non-Essential
            </button>
            <button
              onClick={() => setCookieModalOpen(true)}
              className="px-3 py-1.5 rounded-xl border border-[#E8DED4] bg-white font-semibold text-[#2B2118]"
            >
              Customize
            </button>
            <button
              onClick={() =>
                saveCookieConsentChoice({
                  essential: true,
                  preferences: true,
                  analytics: true,
                  marketing: true,
                })
              }
              className="px-4 py-1.5 rounded-xl bg-[#2B2118] text-white font-semibold"
            >
              Accept All
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
          FLOATING iOS LIQUID GLASS MOBILE BOTTOM DOCK (Auto-hides when typing/keyboard open)
         ===================================================================== */}
      {!isMobileInputFocused && (
        <nav className="md:hidden fixed bottom-2 inset-x-3 h-12 ios-liquid-dock rounded-full z-30 grid grid-cols-5 items-center p-1 shadow-liquid">
          {[
            { id: 'home', label: 'Home' },
            { id: 'projects', label: 'Projects' },
            { id: 'workspace', label: 'Workspace' },
            { id: 'business', label: 'Business' },
            { id: 'account', label: 'Account' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveScreen(tab.id as ActiveScreen);
                setMobileMenuOpen(false);
              }}
              className={`h-full rounded-full flex flex-col items-center justify-center text-[11px] font-semibold transition-all ${
                activeScreen === tab.id
                  ? 'ios-liquid-tab-active font-bold text-[#2B2118]'
                  : 'text-[#7A6B5D]'
              }`}
            >
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
      )}

      {cookieModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-[#E8DED4] rounded-3xl shadow-liquid-lg w-full max-w-md p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-[#E8DED4] pb-3">
              <h3 className="font-bold text-sm text-[#2B2118]">ZYNTRA Cookie Settings</h3>
              <button onClick={() => setCookieModalOpen(false)} className="text-lg text-[#7A6B5D]">
                ×
              </button>
            </div>
            <div className="space-y-2.5">
              <label className="flex items-center justify-between p-3 rounded-xl bg-[#FBF9F5] border border-[#E8DED4]">
                <div>
                  <div className="font-bold text-[#2B2118]">Essential Cookies (Required)</div>
                  <div className="text-[11px] text-[#7A6B5D]">Authentication, security shield, and consent storage.</div>
                </div>
                <input type="checkbox" checked disabled />
              </label>
              <label className="flex items-center justify-between p-3 rounded-xl bg-[#FBF9F5] border border-[#E8DED4] cursor-pointer">
                <div>
                  <div className="font-bold text-[#2B2118]">Preference Cookies</div>
                  <div className="text-[11px] text-[#7A6B5D]">Remember White Chocolate / Deep Cocoa theme settings.</div>
                </div>
                <input
                  type="checkbox"
                  checked={cookiePrefs.preferences}
                  onChange={(e) => setCookiePrefs({ ...cookiePrefs, preferences: e.target.checked })}
                />
              </label>
              <label className="flex items-center justify-between p-3 rounded-xl bg-[#FBF9F5] border border-[#E8DED4] cursor-pointer">
                <div>
                  <div className="font-bold text-[#2B2118]">Analytics Cookies</div>
                  <div className="text-[11px] text-[#7A6B5D]">Aggregate workspace performance diagnostics.</div>
                </div>
                <input
                  type="checkbox"
                  checked={cookiePrefs.analytics}
                  onChange={(e) => setCookiePrefs({ ...cookiePrefs, analytics: e.target.checked })}
                />
              </label>
              <label className="flex items-center justify-between p-3 rounded-xl bg-[#FBF9F5] border border-[#E8DED4] cursor-pointer">
                <div>
                  <div className="font-bold text-[#2B2118]">Marketing Cookies</div>
                  <div className="text-[11px] text-[#7A6B5D]">Optional promotional campaign attribution.</div>
                </div>
                <input
                  type="checkbox"
                  checked={cookiePrefs.marketing}
                  onChange={(e) => setCookiePrefs({ ...cookiePrefs, marketing: e.target.checked })}
                />
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setCookieModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#E8DED4] font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => saveCookieConsentChoice(cookiePrefs)}
                className="px-4 py-2 rounded-xl bg-[#C27835] text-white font-semibold"
              >
                Save Preferences
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL: ZYNTRA COMPLETE AUTHENTICATION (Login / Register / OTP / Reset)
         ===================================================================== */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-[#E8DED4] rounded-3xl shadow-liquid-lg w-full max-w-md p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-[#E8DED4] pb-3">
              <div>
                <h2 className="font-bold text-base text-[#2B2118]">
                  {authMode === 'login' && 'Welcome back to ZYNTRA'}
                  {authMode === 'register' && 'Create your ZYNTRA Account'}
                  {authMode === 'verify' && 'Verify your ZYNTRA Email'}
                  {authMode === 'reset' && 'Reset your ZYNTRA Password'}
                </h2>
                <p className="text-[11px] text-[#7A6B5D]">
                  Secure authentication powered by ZYNTRA & Google Firebase
                </p>
              </div>
              <button onClick={() => setAuthModalOpen(false)} className="text-lg text-[#7A6B5D]">
                ×
              </button>
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700">
                {authError}
              </div>
            )}

            {authInfoBanner && (
              <div className="p-3 rounded-xl bg-[#FDF4EB] border border-[#C27835]/40 text-[#2B2118]">
                {authInfoBanner}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-3">
              {authMode === 'register' && (
                <div>
                  <label className="block font-semibold text-[#2B2118] mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={authFullName}
                    onChange={(e) => setAuthFullName(e.target.value)}
                    placeholder="Arthur King"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5]"
                  />
                </div>
              )}

              <div>
                <label className="block font-semibold text-[#2B2118] mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5]"
                />
              </div>

              {(authMode === 'login' || authMode === 'register') && (
                <div>
                  <label className="block font-semibold text-[#2B2118] mb-1">Password</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5]"
                  />
                </div>
              )}

              {authMode === 'register' && (
                <>
                  <div>
                    <label className="block font-semibold text-[#2B2118] mb-1">Confirm Password</label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={authConfirmPassword}
                      onChange={(e) => setAuthConfirmPassword(e.target.value)}
                      placeholder="Confirm password"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5]"
                    />
                  </div>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      required
                      checked={authAcceptTerms}
                      onChange={(e) => setAuthAcceptTerms(e.target.checked)}
                    />
                    <span>I accept the ZYNTRA Terms and Conditions</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      required
                      checked={authAcceptPrivacy}
                      onChange={(e) => setAuthAcceptPrivacy(e.target.checked)}
                    />
                    <span>I acknowledge the ZYNTRA Privacy Policy</span>
                  </label>
                </>
              )}

              {(authMode === 'verify' || authMode === 'reset') && (
                <div>
                  <label className="block font-semibold text-[#2B2118] mb-1">
                    6-Digit ZYNTRA Verification / Recovery Code
                  </label>
                  <input
                    type="text"
                    value={authOtpCode}
                    onChange={(e) => setAuthOtpCode(e.target.value)}
                    placeholder="Enter 6-digit code"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5] font-mono-code"
                  />
                </div>
              )}

              {authMode === 'reset' && authOtpCode && (
                <div>
                  <label className="block font-semibold text-[#2B2118] mb-1">New Password</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5]"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 rounded-xl bg-[#2B2118] hover:bg-[#C27835] text-white font-semibold transition-colors"
              >
                {authLoading
                  ? 'Processing...'
                  : authMode === 'login'
                    ? 'Sign In to ZYNTRA'
                    : authMode === 'register'
                      ? 'Create ZYNTRA Account'
                      : authMode === 'verify'
                        ? 'Verify Email Code'
                        : authOtpCode
                          ? 'Update Password'
                          : 'Send Recovery Code'}
              </button>
            </form>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="w-full py-2.5 rounded-xl border border-[#E8DED4] bg-[#FBF9F5] hover:bg-[#F6EFEB] font-semibold text-[#2B2118]"
            >
              Continue with Google Account
            </button>

            <div className="flex items-center justify-between pt-2 border-t border-[#E8DED4]">
              {authMode === 'login' ? (
                <>
                  <button
                    onClick={() => {
                      setAuthMode('register');
                      setAuthError(null);
                    }}
                    className="text-[#C27835] font-semibold hover:underline"
                  >
                    Create a ZYNTRA account
                  </button>
                  <button
                    onClick={() => {
                      setAuthMode('reset');
                      setAuthError(null);
                    }}
                    className="text-[#7A6B5D] hover:text-[#2B2118]"
                  >
                    Forgot Password?
                  </button>
                </>
              ) : (
                <button
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError(null);
                  }}
                  className="text-[#C27835] font-semibold hover:underline"
                >
                  Back to ZYNTRA Sign In
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL: CREATE NEW PROJECT HUB (Business Builder + Build Anything)
         ===================================================================== */}
      {createProjectModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-[#E8DED4] rounded-3xl shadow-liquid-lg w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-[#E8DED4] flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#2B2118]">Create New ZYNTRA Project</h2>
                <p className="text-xs text-[#7A6B5D] mt-0.5">
                  Select a Business Builder or Build Anything category, or describe any custom idea
                </p>
              </div>
              <button onClick={() => setCreateProjectModalOpen(false)} className="text-lg text-[#7A6B5D]">
                ×
              </button>
            </div>

            <div className="p-5 overflow-y-auto custom-scrollbar space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#2B2118] mb-1">Project Name</label>
                  <input
                    type="text"
                    value={newProjName}
                    onChange={(e) => setNewProjName(e.target.value)}
                    placeholder="e.g. Nordic Ceramics Studio"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#2B2118] mb-1">Description / AI Prompt</label>
                  <input
                    type="text"
                    value={newProjDesc}
                    onChange={(e) => setNewProjDesc(e.target.value)}
                    placeholder="Brief summary or natural language instructions"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5]"
                  />
                </div>
              </div>

              <div className="flex gap-2 border-b border-[#E8DED4] pb-2">
                {(['all', 'business', 'anything'] as const).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setModalCategoryFilter(cat)}
                    className={`px-3 py-1 rounded-lg font-semibold capitalize ${
                      modalCategoryFilter === cat
                        ? 'bg-[#2B2118] text-white'
                        : 'text-[#7A6B5D] hover:bg-[#F6EFEB]'
                    }`}
                  >
                    {cat === 'all' ? 'All Categories (11)' : cat === 'business' ? 'Business Builder' : 'Build Anything'}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {[
                  { name: 'Online Store', track: 'business' as const, sub: 'E-commerce, cart & checkout' },
                  { name: 'Restaurant & Cafe', track: 'business' as const, sub: 'Menu, bookings & takeout' },
                  { name: 'Clothing Store', track: 'business' as const, sub: 'Apparel & lookbooks' },
                  { name: 'Grocery / Electronics', track: 'business' as const, sub: 'Multi-category retail' },
                  { name: 'Product Catalog', track: 'business' as const, sub: 'Wholesale & spec sheets' },
                  { name: 'Service Website', track: 'business' as const, sub: 'Appointments & client leads' },
                  { name: 'Custom Website', track: 'anything' as const, sub: 'Unconstrained layout' },
                  { name: 'SaaS Web Application', track: 'anything' as const, sub: 'Interactive state & tools' },
                  { name: 'Admin Dashboard', track: 'anything' as const, sub: 'Analytics charts & tables' },
                  { name: '2D Game Prototype', track: 'anything' as const, sub: 'HTML5 Canvas & arcade' },
                  { name: '3D Game Prototype', track: 'anything' as const, sub: 'WebGL 3D scene & camera' },
                ]
                  .filter((item) => modalCategoryFilter === 'all' || item.track === modalCategoryFilter)
                  .map((item) => (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => {
                        setNewProjCategory(item.name);
                        setNewProjTrack(item.track);
                      }}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        newProjCategory === item.name
                          ? 'border-[#C27835] bg-[#FDF4EB]'
                          : 'border-[#E8DED4] bg-[#FBF9F5] hover:bg-white'
                      }`}
                    >
                      <div className="font-bold text-[#2B2118]">{item.name}</div>
                      <div className="text-[10px] text-[#7A6B5D] mt-0.5">{item.sub}</div>
                    </button>
                  ))}
              </div>
            </div>

            <div className="p-4 border-t border-[#E8DED4] bg-[#FBF9F5] flex justify-end gap-2 text-xs">
              <button
                onClick={() => setCreateProjectModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#E8DED4] bg-white font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => handleCreateNewProject()}
                className="px-5 py-2 rounded-xl bg-[#8B6248] text-white font-semibold shadow-glass-button"
              >
                Create Project
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: RENAME PROJECT */}
      {renameTargetProject && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-[#E8DED4] rounded-3xl shadow-liquid-lg w-full max-w-sm p-5 space-y-4 text-xs">
            <h3 className="font-bold text-sm text-[#2B2118]">Rename Project</h3>
            <input
              type="text"
              value={renameInputValue}
              onChange={(e) => setRenameInputValue(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5]"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setRenameTargetProject(null)}
                className="px-3 py-1.5 rounded-lg border border-[#E8DED4] font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleRenameProject}
                className="px-4 py-1.5 rounded-lg bg-[#8B6248] text-white font-semibold"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: PRODUCT EDITOR (Business Suite) */}
      {productModalOpen && editingProduct && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-[#E8DED4] rounded-2xl shadow-liquid-lg w-full max-w-lg overflow-hidden text-xs">
            <div className="p-4 border-b border-[#E8DED4] flex items-center justify-between">
              <h3 className="font-bold text-sm text-[#2B2118]">
                {editingProduct.id ? `Edit Product: ${editingProduct.title}` : 'Add New Product'}
              </h3>
              <button onClick={() => setProductModalOpen(false)} className="text-lg text-[#7A6B5D]">
                ×
              </button>
            </div>
            <div className="p-4 space-y-3">
              <div>
                <label className="block font-semibold text-[#2B2118] mb-1">Product Title</label>
                <input
                  type="text"
                  value={editingProduct.title || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, title: e.target.value })}
                  placeholder="e.g. Single-Origin Venezuelan 85%"
                  className="w-full px-3 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5]"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-[#2B2118] mb-1">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editingProduct.price ?? 14}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#2B2118] mb-1">Stock</label>
                  <input
                    type="number"
                    value={editingProduct.stock ?? 50}
                    onChange={(e) => setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#2B2118] mb-1">Category</label>
                  <input
                    type="text"
                    value={editingProduct.category || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5]"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-[#2B2118] mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editingProduct.description || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5]"
                />
              </div>
            </div>
            <div className="p-4 border-t border-[#E8DED4] bg-[#FBF9F5] flex justify-end gap-2">
              <button
                onClick={() => setProductModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#E8DED4] bg-white font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveProductModal}
                className="px-4 py-2 rounded-xl bg-[#C27835] text-white font-semibold"
              >
                Save Product
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: SHARE PROJECT */}
      {shareModalOpen && activeProject && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-[#E8DED4] rounded-2xl shadow-liquid-lg w-full max-w-md p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-[#E8DED4] pb-3">
              <div>
                <h3 className="font-bold text-sm text-[#2B2118]">Share ZYNTRA Project</h3>
                <p className="text-[11px] text-[#7A6B5D]">{activeProject.name}</p>
              </div>
              <button onClick={() => setShareModalOpen(false)} className="text-lg text-[#7A6B5D]">
                ×
              </button>
            </div>
            <div>
              <label className="block font-semibold text-[#2B2118] mb-1.5">Invite Collaborator via Email</label>
              <div className="flex gap-2">
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="colleague@company.com"
                  className="flex-1 px-3 py-1.5 rounded-lg border border-[#E8DED4] bg-[#FBF9F5]"
                />
                <button
                  onClick={() => {
                    if (inviteEmail.trim()) {
                      setInviteSent(true);
                      setInviteEmail('');
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#2B2118] text-white font-semibold"
                >
                  Invite
                </button>
              </div>
              {inviteSent && (
                <p className="text-[11px] text-emerald-700 mt-1 font-medium">
                  ZYNTRA collaboration invite recorded!
                </p>
              )}
            </div>
            <div className="pt-2 border-t border-[#E8DED4] space-y-2">
              <label className="block font-semibold text-[#2B2118]">Original Working Project URL</label>
              <div className="flex items-center gap-2 bg-[#F6EFEB] p-1.5 rounded-lg border border-[#E8DED4]">
                <input
                  type="text"
                  readOnly
                  value={getFullPublishedUrl(activeProject)}
                  className="flex-1 bg-transparent text-[11px] text-[#2B2118] font-mono-code focus:outline-none"
                />
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(getFullPublishedUrl(activeProject));
                    notify('Live project link copied to clipboard.');
                  }}
                  className="px-2.5 py-1 rounded bg-white text-[#2B2118] border border-[#E8DED4] font-semibold cursor-pointer shrink-0"
                >
                  Copy Link
                </button>
                <a
                  href={getFullPublishedUrl(activeProject)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 rounded bg-[#2B2118] text-white font-semibold shrink-0"
                >
                  Open Live ↗
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: PUBLISH PROJECT */}
      {publishModalOpen && activeProject && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-[#E8DED4] rounded-2xl shadow-liquid-lg w-full max-w-md p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-[#E8DED4] pb-3">
              <div>
                <h3 className="font-bold text-sm text-[#2B2118]">Publish to ZYNTRA Production</h3>
                <p className="text-[11px] text-[#7A6B5D]">Deploy live full-stack application and generate working HTTP URL</p>
              </div>
              <button onClick={() => setPublishModalOpen(false)} className="text-lg text-[#7A6B5D]">
                ×
              </button>
            </div>

            <div className="bg-[#FBF9F5] border border-[#E8DED4] rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-[#7A6B5D] font-semibold uppercase tracking-wider">
                  Original Live Production URL
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">
                  SSL Active
                </span>
              </div>
              <div className="font-mono-code font-bold text-[#2B2118] break-all">
                {getFullPublishedUrl(activeProject)}
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(getFullPublishedUrl(activeProject));
                    notify('Copied live production URL to clipboard.');
                  }}
                  className="px-3 py-1.5 rounded-lg border border-[#E8DED4] bg-white font-semibold text-[#2B2118] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Copy URL
                </button>
                <a
                  href={getFullPublishedUrl(activeProject)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-[#2B2118] hover:bg-[#C27835] text-white font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <span>Open Working Site ↗</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleDownloadAndroidApk(activeProject)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>🤖 Download Android .APK</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-[#2B2118] mb-1">Release Note / Version Tag</label>
              <input
                type="text"
                value={releaseNoteInput}
                onChange={(e) => setReleaseNoteInput(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-[#E8DED4] bg-[#FBF9F5]"
              />
            </div>

            {publishSuccess && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 space-y-1.5">
                <div className="font-bold">Project Published & Live!</div>
                <p className="text-[11px]">
                  Your full-stack application is live and accessible at its working URL:
                </p>
                <a
                  href={getFullPublishedUrl(activeProject)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block font-mono-code font-bold underline text-emerald-900 break-all"
                >
                  {getFullPublishedUrl(activeProject)}
                </a>
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setPublishModalOpen(false)}
                className="flex-1 py-2 rounded-lg border border-[#E8DED4] font-semibold cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={handlePublishProject}
                className="flex-1 py-2 rounded-lg bg-gradient-to-r from-[#C27835] to-[#E29752] text-white font-semibold shadow-glass-button cursor-pointer"
              >
                Publish Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: FIGMA DESIGN IMPORTER (SECTION 30) */}
      <FigmaImportModal
        isOpen={figmaModalOpen}
        onClose={() => setFigmaModalOpen(false)}
        activeProjectId={activeProject?.id}
        onConvertedProject={async (proj, report) => {
          await fetchBootstrapData();
          setActiveProjectId(proj.id);
          setChatHistory((prev) => [
            ...prev,
            {
              id: `msg_${Date.now()}_figma`,
              sender: 'ai',
              text: `Converted Figma design "${proj.name}" into working ZYNTRA application code.`,
              fileUpdated: 'FigmaComponents.html',
              buildReport: report,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            },
          ]);
          setActiveScreen('workspace');
          notify(`Imported and converted Figma design "${proj.name}"!`);
        }}
      />

      {/* MODAL: GITHUB REPOSITORY SYNC (SECTION 31) */}
      <GitHubIntegrationModal
        isOpen={githubModalOpen}
        onClose={() => setGithubModalOpen(false)}
        project={modalTargetProject || activeProject || null}
        onProjectUpdated={async (proj, report) => {
          await fetchBootstrapData();
          setActiveProjectId(proj.id);
          if (report) {
            setChatHistory((prev) => [
              ...prev,
              {
                id: `msg_${Date.now()}_gh`,
                sender: 'ai',
                text: `Synchronized project "${proj.name}" with GitHub repository ${proj.githubRepo}.`,
                buildReport: report,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              },
            ]);
          }
        }}
      />

      {/* MODAL: MULTI-PROVIDER DEPLOYMENT CENTER (SECTION 32) */}
      <DeploymentCenterModal
        isOpen={deployModalOpen}
        onClose={() => setDeployModalOpen(false)}
        project={modalTargetProject || activeProject || null}
        deployments={deployments}
        onDeploySuccess={async (dep, updatedProj) => {
          await fetchBootstrapData();
          setActiveProjectId(updatedProj.id);
          notify(`Deployed "${updatedProj.name}" (${dep.versionTag}) to ${dep.provider.replace('_', ' ')}!`);
        }}
        onRollback={async (depId) => {
          const res = await fetch(`/api/deployments/${depId}/rollback`, {
            method: 'POST',
            headers: getHeaders(),
          });
          if (res.ok) {
            await fetchBootstrapData();
            notify('Rolled back project to selected deployment snapshot.');
          }
        }}
      />
    </div>
  );
}
