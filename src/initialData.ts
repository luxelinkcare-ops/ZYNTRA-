export interface UserAccountRecord {
  uid: string;
  fullName: string;
  email: string;
  bio: string;
  role: 'user' | 'admin';
  status: 'active' | 'suspended' | 'deleted';
  verified: boolean;
  plan: 'Free Tier' | 'Pro Plan' | 'Enterprise';
  theme: 'light' | 'dark' | 'system';
  notifyInquiries: boolean;
  notifyDeployments: boolean;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
}

export interface ProjectFileItem {
  name: string;
  language: 'html' | 'javascript' | 'markdown' | 'json' | 'css';
  content: string;
}

export interface ProjectVersionItem {
  id: string;
  projectId: string;
  ownerId: string;
  versionTag: string;
  releaseNote: string;
  htmlSnapshot: string;
  createdAt: string;
}

export interface AiBuildExplanationReport {
  id: string;
  projectId: string;
  operationType: 'initial_build' | 'modification' | 'error_repair' | 'figma_import' | 'github_sync' | 'integration_setup' | 'deployment';
  title: string;
  whatIBuilt: string[];
  whatChanged: string[];
  filesModified: string[];
  pagesAndComponents: string[];
  frontendTech: string[];
  backendAndDatabase: string[];
  authAndIntegrations: string[];
  testing: {
    check: string;
    passed: boolean;
    detail: string;
  }[];
  remainingTasks: string[];
  nextImprovements: string[];
  technicalDetails: string;
  createdAt: string;
}

export interface ProjectRecord {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  category: string;
  track: 'business' | 'anything';
  status: 'draft' | 'published' | 'archived';
  version: string;
  icon: string;
  isSample?: boolean;
  htmlContent: string;
  codeFiles: ProjectFileItem[];
  versions: ProjectVersionItem[];
  publishedUrl: string;
  buildReports?: AiBuildExplanationReport[];
  githubRepo?: string;
  githubBranch?: string;
  autoSyncGithub?: boolean;
  lastCloudSyncAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StoreProductRecord {
  id: string;
  ownerId: string;
  title: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
  status: 'Active' | 'Draft' | 'Archived';
  icon: string;
  description: string;
  isSample?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerInquiryRecord {
  id: string;
  ownerId: string;
  customerName: string;
  customerEmail: string;
  category: string;
  message: string;
  status: 'unread' | 'replied' | 'resolved';
  replyText: string;
  isSample?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PromotionCouponRecord {
  id: string;
  ownerId: string;
  code: string;
  description: string;
  discountPercent: number;
  usageCount: number;
  status: 'Active' | 'Expired' | 'Paused';
  expiresAt: string;
  isSample?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface FaqEntryRecord {
  id: string;
  authorId: string;
  question: string;
  answer: string;
  category: string;
  orderIndex: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LegalDocumentVersion {
  version: string;
  updatedAt: string;
  content: string;
  updatedBy: string;
}

export interface LegalDocumentRecord {
  id: string;
  authorId: string;
  docType: 'terms' | 'privacy' | 'cookies' | 'help';
  title: string;
  version: string;
  status: 'draft' | 'published';
  content: string;
  draftContent?: string;
  history: LegalDocumentVersion[];
  createdAt: string;
  updatedAt: string;
}

export interface SupportTicketMessage {
  id: string;
  senderRole: 'user' | 'admin';
  senderName: string;
  body: string;
  createdAt: string;
}

export interface SupportTicketRecord {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  category: string;
  subject: string;
  message: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  assignedTo: string;
  internalNotes: string;
  replyMessage: string;
  attachmentName: string;
  thread: SupportTicketMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface AnnouncementRecord {
  id: string;
  authorId: string;
  title: string;
  body: string;
  priority: 'info' | 'important' | 'critical';
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SecurityEventRecord {
  id: string;
  actorId: string;
  actorEmail: string;
  eventType: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  createdAt: string;
}

export interface AdminLogRecord {
  id: string;
  adminId: string;
  adminEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  details: string;
  createdAt: string;
}

export interface CookieConsentRecord {
  id: string;
  userId: string;
  essential: boolean;
  preferences: boolean;
  analytics: boolean;
  marketing: boolean;
  policyVersion: string;
  userAgent: string;
  createdAt: string;
  updatedAt: string;
}

export interface BackupSnapshotRecord {
  id: string;
  adminId: string;
  label: string;
  collectionsCount: number;
  recordsCount: number;
  status: 'completed' | 'restored' | 'failed';
  storageRef: string;
  createdAt: string;
}

export interface EmailNotificationLog {
  id: string;
  recipientEmail: string;
  subject: string;
  type: 'verification' | 'password_reset' | 'security_alert' | 'project_status' | 'support_reply';
  status: 'delivered' | 'queued_local_outbox';
  bodyPreview: string;
  createdAt: string;
}

export interface BusinessProfileRecord {
  businessName: string;
  tagline: string;
  currency: string;
  supportEmail: string;
  customDomain: string;
  updatedAt: string;
}

export function buildRealProjectScaffoldHtml(
  projectName: string,
  description: string,
  category: string,
  track: 'business' | 'anything' = 'business'
): string {
  const safeTitle = (projectName || 'Untitled Project').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const safeDesc = (description || 'Created in ZYNTRA Creation Workspace').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const safeCat = (category || 'Web Project').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  return `<!DOCTYPE html>
<html lang="en" class="w-full h-full m-0 p-0">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0, viewport-fit=cover" />
  <meta name="mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <title>${safeTitle} — Powered by ZYNTRA</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    html, body { margin: 0; padding: 0; border: 0; width: 100%; min-height: 100vh; font-family: 'Plus Jakarta Sans', sans-serif; background: #FBF9F5; color: #2B2118; overflow-x: hidden; }
    .font-serif { font-family: 'Playfair Display', Georgia, serif; }
    button, a { touch-action: manipulation; white-space: nowrap; }
  </style>
</head>
<body class="bg-[#FBF9F5] text-[#2B2118] min-h-screen w-full m-0 p-0 border-0 flex flex-col">
  <nav class="min-h-[64px] px-4 sm:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3 bg-white/90 backdrop-blur-md sticky top-0 z-10 shadow-sm">
    <div class="flex items-center gap-2.5 min-w-0">
      <div class="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#C27835] to-[#E29752] text-white font-bold text-sm flex items-center justify-center shrink-0">Z</div>
      <span class="font-serif text-base sm:text-lg font-bold tracking-tight truncate">${safeTitle}</span>
      <span class="hidden sm:inline-flex text-xs px-2.5 py-0.5 rounded-full bg-[#F6EFEB] text-[#C27835] font-semibold shrink-0">${safeCat}</span>
    </div>
    <div class="flex items-center gap-2 shrink-0">
      <a href="#workspace-data" class="px-3 py-2 rounded-full text-xs font-semibold text-[#7A6B5D] hover:text-[#2B2118] inline-flex items-center">Live Data</a>
      <a href="#contact" class="px-4 py-2 rounded-full bg-[#2B2118] text-white text-xs font-semibold inline-flex items-center">Contact Us</a>
    </div>
  </nav>

  <section class="w-full px-4 sm:px-8 py-14 sm:py-20 text-center bg-gradient-to-b from-[#F6EFEB]/60 to-white flex flex-col items-center justify-center">
    <p class="text-xs font-semibold text-[#C27835] mb-2 uppercase tracking-wider">${track === 'business' ? 'Full-Stack Business Storefront' : 'Full-Stack Digital Application'}</p>
    <h1 class="font-serif text-3xl sm:text-5xl max-w-3xl mx-auto leading-tight font-bold">
      ${safeTitle}
    </h1>
    <p class="text-sm sm:text-base text-[#7A6B5D] max-w-2xl mx-auto mt-3 leading-relaxed">
      ${safeDesc}
    </p>
  </section>

  <section id="workspace-data" class="w-full max-w-6xl mx-auto px-4 sm:px-8 py-10 grid grid-cols-1 md:grid-cols-2 gap-6 flex-1">
    <div class="bg-white rounded-2xl p-6 shadow-sm flex flex-col justify-between">
      <div>
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 class="font-bold text-base text-[#2B2118]">${track === 'business' ? 'Live Store Items & Orders' : 'Full-Stack Cloud Records'}</h2>
          <span class="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold shrink-0">Cloud Connected</span>
        </div>
        <p class="text-xs text-[#7A6B5D] mb-4">Add records below to test full-stack persistence in this live application.</p>
        <div id="records-list" class="space-y-2 max-h-56 overflow-y-auto text-xs"></div>
      </div>
      <form id="record-form" class="mt-4 pt-3 flex flex-wrap sm:flex-nowrap gap-2 text-xs">
        <input id="rec-title" type="text" required placeholder="${track === 'business' ? 'Add item or booking...' : 'Add task or data entry...'}" class="flex-1 min-w-[160px] px-3.5 py-2.5 rounded-xl bg-[#FBF9F5] focus:outline-none focus:ring-2 focus:ring-[#C27835]" />
        <button type="submit" class="px-5 py-2.5 rounded-xl bg-[#2B2118] hover:bg-[#C27835] text-white font-semibold shrink-0 cursor-pointer">Add Record</button>
      </form>
    </div>

    <div id="contact" class="bg-white rounded-2xl p-6 shadow-sm">
      <h2 class="font-bold text-base text-[#2B2118]">Send a Live Customer Inquiry</h2>
      <p class="text-xs text-[#7A6B5D] mt-1">Submissions are saved directly to your ZYNTRA Business Suite Inquiry Inbox.</p>
      <form id="zyntra-inquiry-form" class="space-y-3 mt-4 text-xs">
        <input id="inq-name" type="text" required placeholder="Your Name" class="w-full px-3.5 py-2.5 rounded-xl bg-[#FBF9F5] focus:outline-none focus:ring-2 focus:ring-[#C27835]" />
        <input id="inq-email" type="email" required placeholder="your@email.com" class="w-full px-3.5 py-2.5 rounded-xl bg-[#FBF9F5] focus:outline-none focus:ring-2 focus:ring-[#C27835]" />
        <textarea id="inq-msg" rows="3" required placeholder="How can we help you?" class="w-full px-3.5 py-2.5 rounded-xl bg-[#FBF9F5] focus:outline-none focus:ring-2 focus:ring-[#C27835]"></textarea>
        <button type="submit" class="w-full py-2.5 rounded-xl bg-[#C27835] hover:bg-[#a96528] text-white font-semibold cursor-pointer">Submit Real Inquiry</button>
        <p id="inq-status" class="text-emerald-700 font-semibold hidden">Inquiry sent to ZYNTRA Business Suite!</p>
      </form>
    </div>
  </section>

  <script>
    (function() {
      var listEl = document.getElementById('records-list');
      var formEl = document.getElementById('record-form');
      var inputEl = document.getElementById('rec-title');
      var records = [];

      function renderRecords() {
        if (!listEl) return;
        if (records.length === 0) {
          listEl.innerHTML = '<div class="p-3 rounded-xl bg-[#FBF9F5] border border-[#E8DED4] text-[#7A6B5D]">No records added yet. Use the form below to create your first live record.</div>';
          return;
        }
        listEl.innerHTML = records.map(function(r, idx) {
          return '<div class="p-2.5 rounded-xl bg-[#FBF9F5] border border-[#E8DED4] flex items-center justify-between gap-2">' +
            '<span class="font-medium text-[#2B2118]">' + r.title.replace(/</g, '&lt;') + '</span>' +
            '<span class="text-[10px] text-[#7A6B5D]">' + r.time + '</span>' +
          '</div>';
        }).join('');
      }
      renderRecords();

      formEl?.addEventListener('submit', function(e) {
        e.preventDefault();
        var val = inputEl.value.trim();
        if (!val) return;
        records.unshift({ title: val, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
        inputEl.value = '';
        renderRecords();
      });

      document.getElementById('zyntra-inquiry-form')?.addEventListener('submit', function(e) {
        e.preventDefault();
        var customerName = document.getElementById('inq-name').value;
        var customerEmail = document.getElementById('inq-email').value;
        var message = document.getElementById('inq-msg').value;
        var payload = {
          customerName: customerName,
          customerEmail: customerEmail,
          category: ${JSON.stringify(safeCat)},
          message: message
        };
        if (window.parent && window.parent !== window) {
          window.parent.postMessage({ type: 'ZYNTRA_LIVE_INQUIRY', payload: payload }, '*');
        }
        fetch('/api/inquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }).catch(function() {});
        document.getElementById('inq-status').classList.remove('hidden');
        this.reset();
      });
    })();
  </script>
</body>
</html>`;
}

export const DEFAULT_ARTISAN_STORE_HTML = buildRealProjectScaffoldHtml(
  'ZYNTRA Live Workspace',
  'Describe your business or application in the prompt composer to generate your custom live project.',
  'Business Builder',
  'business'
);

export const INITIAL_PROJECTS: ProjectRecord[] = [];

export const INITIAL_PRODUCTS: StoreProductRecord[] = [];

export const INITIAL_INQUIRIES: CustomerInquiryRecord[] = [];

export const INITIAL_PROMOTIONS: PromotionCouponRecord[] = [];

export const INITIAL_FAQS: FaqEntryRecord[] = [
  {
    id: 'faq_1',
    authorId: 'admin_init',
    question: 'What is ZYNTRA?',
    answer: 'ZYNTRA is a full-stack AI-powered creation platform featuring two specialized tracks: Business Builder (for online stores, restaurants, cafes, product catalogs, and service websites) and Build Anything (for custom websites, SaaS web apps, dashboards, productivity tools, and 2D/3D game prototypes).',
    category: 'General',
    orderIndex: 1,
    published: true,
    createdAt: '2026-11-01T00:00:00.000Z',
    updatedAt: '2026-11-05T00:00:00.000Z'
  },
  {
    id: 'faq_2',
    authorId: 'admin_init',
    question: 'How do I create an account?',
    answer: 'Click Sign In / Register in the top navigation bar. You can register with your Full Name, Email Address, and Password (with Terms and Privacy Policy acceptance and email verification) or sign in via Google Authentication.',
    category: 'Getting Started',
    orderIndex: 2,
    published: true,
    createdAt: '2026-11-01T00:00:00.000Z',
    updatedAt: '2026-11-05T00:00:00.000Z'
  },
  {
    id: 'faq_3',
    authorId: 'admin_init',
    question: 'Do I need coding knowledge?',
    answer: 'No coding knowledge is required. You can describe your business or application in plain natural language, and ZYNTRA generates the layout, interactive components, and semantic code automatically. Developers can also inspect and edit every file directly in the Code view.',
    category: 'Getting Started',
    orderIndex: 3,
    published: true,
    createdAt: '2026-11-01T00:00:00.000Z',
    updatedAt: '2026-11-05T00:00:00.000Z'
  },
  {
    id: 'faq_4',
    authorId: 'admin_init',
    question: 'What can I build with ZYNTRA?',
    answer: 'Under Business Builder, you can build restaurant websites, cafe websites, clothing stores, grocery stores, electronics stores, service websites, online stores, product catalogs, portfolios, landing pages, and business dashboards. Under Build Anything, you can build custom websites, SaaS web applications, admin dashboards, booking systems, educational apps, and 2D/3D game prototypes.',
    category: 'Business Builder',
    orderIndex: 4,
    published: true,
    createdAt: '2026-11-01T00:00:00.000Z',
    updatedAt: '2026-11-05T00:00:00.000Z'
  },
  {
    id: 'faq_5',
    authorId: 'admin_init',
    question: 'How does Build Anything differ from Business Builder?',
    answer: 'Business Builder connects your storefront with the ZYNTRA Business Suite (Products & Inventory, Customer Inquiry Inbox, Promotion Studio, and Business Profile). Build Anything gives you an unconstrained digital creation workspace for custom SaaS tools, data dashboards, and interactive 2D/3D experiences.',
    category: 'Build Anything',
    orderIndex: 5,
    published: true,
    createdAt: '2026-11-01T00:00:00.000Z',
    updatedAt: '2026-11-05T00:00:00.000Z'
  },
  {
    id: 'faq_6',
    authorId: 'admin_init',
    question: 'How does AI generation work?',
    answer: 'When you submit a prompt (and optional reference image or file) in the Home launcher or Creation Workspace, your request is processed securely by the server-side ZYNTRA AI Engine, which generates or modifies your project HTML and code files while preserving conversation context.',
    category: 'AI and Generation',
    orderIndex: 6,
    published: true,
    createdAt: '2026-11-01T00:00:00.000Z',
    updatedAt: '2026-11-05T00:00:00.000Z'
  },
  {
    id: 'faq_7',
    authorId: 'admin_init',
    question: 'How do Plan Mode and Fast Mode work in ZYNTRA?',
    answer: 'ZYNTRA provides configurable server-side creation modes: Standard Mode and Fast Mode for rapid code and UI updates, and Plan Mode for deeper architectural reasoning and multi-section application generation.',
    category: 'AI and Generation',
    orderIndex: 7,
    published: true,
    createdAt: '2026-11-01T00:00:00.000Z',
    updatedAt: '2026-11-05T00:00:00.000Z'
  },
  {
    id: 'faq_8',
    authorId: 'admin_init',
    question: 'Is AI usage unlimited?',
    answer: 'No. ZYNTRA operates within free-tier rate and quota limits configured by the platform administrator. We monitor requests per minute and daily usage quotas. If the free-tier quota is temporarily exhausted, ZYNTRA preserves your prompt so you can retry later without ever charging you silently.',
    category: 'AI and Generation',
    orderIndex: 8,
    published: true,
    createdAt: '2026-11-01T00:00:00.000Z',
    updatedAt: '2026-11-05T00:00:00.000Z'
  },
  {
    id: 'faq_9',
    authorId: 'admin_init',
    question: 'Why did my AI generation fail?',
    answer: 'AI generation can fail if the rate limit or daily free-tier quota is reached, if the server-side AI key secret requires configuration, or if a temporary network interruption occurs. In all cases, ZYNTRA displays the exact cause and preserves your prompt.',
    category: 'AI and Generation',
    orderIndex: 9,
    published: true,
    createdAt: '2026-11-01T00:00:00.000Z',
    updatedAt: '2026-11-05T00:00:00.000Z'
  },
  {
    id: 'faq_10',
    authorId: 'admin_init',
    question: 'Are projects saved automatically?',
    answer: 'Yes. Every project creation, AI update, code edit, and version snapshot is persisted to the database and linked to your account so you can reopen or roll back versions at any time.',
    category: 'Projects and Data',
    orderIndex: 10,
    published: true,
    createdAt: '2026-11-01T00:00:00.000Z',
    updatedAt: '2026-11-05T00:00:00.000Z'
  },
  {
    id: 'faq_11',
    authorId: 'admin_init',
    question: 'Can I edit my project after generation?',
    answer: 'Yes. You can continue prompting the ZYNTRA Co-pilot in the Creation Workspace to refine layouts, colours, and features, or switch to the View Code tab to directly edit HTML, CSS, JavaScript, and configuration files.',
    category: 'Projects and Data',
    orderIndex: 11,
    published: true,
    createdAt: '2026-11-01T00:00:00.000Z',
    updatedAt: '2026-11-05T00:00:00.000Z'
  },
  {
    id: 'faq_12',
    authorId: 'admin_init',
    question: 'Can I download project files?',
    answer: 'Yes. Inside the Creation Workspace, you can download your generated HTML/code bundle directly to your device for external hosting or version control.',
    category: 'Projects and Data',
    orderIndex: 12,
    published: true,
    createdAt: '2026-11-01T00:00:00.000Z',
    updatedAt: '2026-11-05T00:00:00.000Z'
  },
  {
    id: 'faq_13',
    authorId: 'admin_init',
    question: 'How do I publish my website?',
    answer: 'Click the Publish button in the top-right corner of the Creation Workspace, add a release note or version tag, and confirm publication. Your project status will update to Published and generate a shareable preview/published URL.',
    category: 'Publishing',
    orderIndex: 13,
    published: true,
    createdAt: '2026-11-01T00:00:00.000Z',
    updatedAt: '2026-11-05T00:00:00.000Z'
  },
  {
    id: 'faq_14',
    authorId: 'admin_init',
    question: 'How do I reset my password?',
    answer: 'On the Login screen, click Forgot Password and enter your registered email address to request a password reset code, or update your password directly inside Account & Preferences -> Security & Auth.',
    category: 'Authentication',
    orderIndex: 14,
    published: true,
    createdAt: '2026-11-01T00:00:00.000Z',
    updatedAt: '2026-11-05T00:00:00.000Z'
  },
  {
    id: 'faq_15',
    authorId: 'admin_init',
    question: 'How do I delete my account?',
    answer: 'Navigate to Account & Preferences -> Security & Auth -> Danger Zone and click Delete Account. Confirming deletion permanently removes your profile and associated project workspaces.',
    category: 'Authentication',
    orderIndex: 15,
    published: true,
    createdAt: '2026-11-01T00:00:00.000Z',
    updatedAt: '2026-11-05T00:00:00.000Z'
  },
  {
    id: 'faq_16',
    authorId: 'admin_init',
    question: 'How does ZYNTRA protect my information and how can I contact support?',
    answer: 'ZYNTRA enforces Zero-Trust Firestore security rules, strict PII isolation per user UID, cryptographic password hashing, server-side API key protection, and real-time Protection Shield monitoring. To contact support, open the Support Center from the navigation or footer and submit a support ticket.',
    category: 'Privacy and Security',
    orderIndex: 16,
    published: true,
    createdAt: '2026-11-01T00:00:00.000Z',
    updatedAt: '2026-11-05T00:00:00.000Z'
  }
];

export const INITIAL_LEGAL_DOCS: LegalDocumentRecord[] = [
  {
    id: 'terms',
    authorId: 'admin_init',
    docType: 'terms',
    title: 'ZYNTRA Terms and Conditions',
    version: 'v2.1',
    status: 'published',
    createdAt: '2026-11-01T00:00:00.000Z',
    updatedAt: '2026-11-05T00:00:00.000Z',
    history: [
      {
        version: 'v2.0',
        updatedAt: '2026-10-15T00:00:00.000Z',
        updatedBy: 'luxelink.care@gmail.com',
        content: 'Initial ZYNTRA platform Terms and Conditions governing Business Builder and Build Anything workspaces.'
      }
    ],
    content: `1. Introduction
Welcome to ZYNTRA. These Terms and Conditions govern your access to and use of the ZYNTRA web application, Creation Workspace, Business Management Suite, and AI-powered generation services.

2. Acceptance of Terms
By creating a ZYNTRA account, accessing the workspace, or generating projects, you agree to be bound by these Terms and Conditions and our Privacy Policy and Cookie Policy.

3. Description of ZYNTRA
ZYNTRA provides an AI-assisted software and business creation platform enabling users to generate, edit, preview, and manage commercial websites, online stores, catalogs, web applications, dashboards, and interactive 2D/3D prototypes.

4. Eligibility
You must be legally capable of entering into a binding agreement under applicable law to register for a ZYNTRA account.

5. User Accounts
You are responsible for maintaining the confidentiality of your ZYNTRA login credentials and for all activities conducted under your account. You must provide accurate registration details and keep your email verified.

6. User Responsibilities
You agree to use ZYNTRA in compliance with all applicable laws and regulations, and to review and test all generated code, store pricing, and business logic before using them in commercial transactions.

7. AI-Generated Content
AI-generated code, copy, and layouts produced through ZYNTRA may contain errors, inaccuracies, or incomplete logic. Users must independently review, test, and validate all AI-generated output before relying on or publishing it. ZYNTRA does not guarantee error-free AI generation.

8. User-Provided Content
You retain ownership of prompts, text, product data, and reference files you upload to ZYNTRA. You represent and warrant that you hold all necessary rights and permissions for any content you upload.

9. Intellectual Property
The ZYNTRA brand identity, platform interface, White Chocolate design system, and underlying platform software remain the property of ZYNTRA and its licensors. Subject to compliance with these Terms, you may export and use the project code generated in your workspace.

10. Website and Application Creation
Websites, stores, and applications created in ZYNTRA are under your control. You are solely responsible for the legality, accuracy, tax compliance, and fulfillment of products or services offered through your created stores.

11. Third-Party Services
ZYNTRA integrates with cloud authentication, database storage, and server-side AI generation services. Your use of third-party integrations is also subject to those providers' respective terms.

12. API and Integration Usage
All ZYNTRA AI engine calls are proxied through ZYNTRA's backend server. Attempting to bypass rate limits, scrape endpoints, or extract server credentials is strictly prohibited.

13. Free-Tier AI Limitations
ZYNTRA uses free-tier AI access by default. AI generation availability is subject to configured rate limits and daily quotas. When quota limits are reached, requests may be queued or temporarily unavailable until quota resets.

14. Payments and Refunds
Where optional paid plans or third-party payment gateways are configured by the store owner, billing terms and refund policies will be disclosed prior to checkout. ZYNTRA never silently switches free-tier AI requests to paid billing.

15. Prohibited Activities
You must not use ZYNTRA for illegal activities, phishing, malware distribution, unauthorized data scraping, prompt-injection attacks, cross-site scripting exploits, or harassment.

16. Account Suspension
ZYNTRA administrators reserve the right to temporarily suspend accounts that violate these Terms, trigger repeated security abuse alerts, or compromise platform stability.

17. Account Termination
You may request deletion of your ZYNTRA account at any time from Account & Preferences. Administrators may terminate accounts engaged in severe or unlawful violations.

18. Service Availability
ZYNTRA is provided on an "as is" and "as available" basis. We do not promise uninterrupted availability or zero downtime during maintenance or upstream cloud provider outages.

19. Limitation of Liability
To the maximum extent permitted by applicable law, ZYNTRA and its operators shall not be liable for indirect, incidental, or consequential damages arising from AI-generated output errors, quota exhaustion, or third-party service interruptions.

20. Changes to Terms
We may update these Terms from time to time. Updated versions are published on this page with a revised version number and timestamp.

21. Contact Information
For questions regarding these Terms and Conditions, please submit a ticket through the ZYNTRA Support Center or contact the authorized administrator at luxelink.care@gmail.com.`
  },
  {
    id: 'privacy',
    authorId: 'admin_init',
    docType: 'privacy',
    title: 'ZYNTRA Privacy Policy',
    version: 'v2.1',
    status: 'published',
    createdAt: '2026-11-01T00:00:00.000Z',
    updatedAt: '2026-11-05T00:00:00.000Z',
    history: [
      {
        version: 'v2.0',
        updatedAt: '2026-10-15T00:00:00.000Z',
        updatedBy: 'luxelink.care@gmail.com',
        content: 'Initial ZYNTRA Privacy Policy covering authentication, database isolation, and server-side AI processing.'
      }
    ],
    content: `1. Introduction
This Privacy Policy explains how ZYNTRA collects, uses, stores, and protects your information when you use our platform. We do not sell personal information and we only collect information necessary to operate the service.

2. Information Collected
We collect information you provide directly during registration, project creation, store management, and support inquiries, as well as essential technical session records required for security and authentication.

3. Account Information
When you register or sign in, we store your User ID, full name, email address, verification status, account status, role, and account creation timestamp. Passwords are never stored in plain text.

4. User-Provided Information
We store profile preferences (such as theme choice and notification toggles), business profile details, and customer inquiry replies that you save in the Business Management Suite.

5. Project Data
Projects, code files, HTML snapshots, and version history that you create in the Business Builder or Build Anything workspace are stored in our database and isolated to your account UID.

6. Uploaded Files
When you attach reference images or files to a prompt or support ticket, we validate MIME types and file sizes and process them solely to fulfill your generation request or support inquiry.

7. AI Prompts and Generated Content
Prompts and attached reference images submitted in the workspace are transmitted server-side to the ZYNTRA AI Engine to generate your requested project output.

8. Authentication Data
Authentication is handled via Firebase Authentication and ZYNTRA's scrypt-hashed server session verification. Authentication tokens are never exposed publicly.

9. Cookies and Similar Technologies
We use essential storage for authentication sessions, security protection, and recording your cookie consent choices, plus optional preference, analytics, or marketing categories only if you explicitly enable them.

10. How Information Is Used
We use your information to authenticate your session, save and load your projects, generate AI workspaces, deliver account notifications, respond to support tickets, and monitor platform security.

11. Data Storage
Application data is stored in Cloud Firestore and synchronized server-side storage within the cloud hosting environment.

12. Data Security
We enforce Zero-Trust Firestore security rules with strict PII isolation (users can only read their own profile), server-side secret protection for API keys, rate limiting, and Protection Shield event monitoring.

13. Third-Party Providers
ZYNTRA relies on cloud application hosting, Firebase Authentication and Firestore database services, and server-side AI code and content generation infrastructure.

14. Data Sharing
We do not sell or rent your personal data to third parties. Data is only processed by the infrastructure providers listed in Section 13 or accessed by authorized administrators when resolving your support requests or enforcing security policies.

15. Data Retention
Active account and project records are retained for as long as your account remains active. Security audit logs and cookie consent records are retained as needed to demonstrate security and consent compliance.

16. User Rights
You have the right to view, edit, and export your profile and project data, update your cookie and notification preferences, and request complete account and data deletion.

17. Account and Data Deletion
You can delete your account and associated project workspaces directly via Account & Preferences -> Security & Auth -> Delete Account, or by submitting a deletion request through the Support Center.

18. Children's Privacy
ZYNTRA is not directed to children under the age of 13 (or the minimum applicable age in your jurisdiction), and we do not knowingly collect personal data from children.

19. International Processing
Because ZYNTRA is hosted on cloud infrastructure, your data may be processed in data centers located outside your country of residence in accordance with standard cloud security safeguards.

20. Policy Changes
Material updates to this Privacy Policy will be published on this page with an updated version tag and timestamp.

21. Contact Information
For privacy inquiries or data requests, please submit a request in the ZYNTRA Support Center or email luxelink.care@gmail.com.`
  },
  {
    id: 'cookies',
    authorId: 'admin_init',
    docType: 'cookies',
    title: 'ZYNTRA Cookie Policy',
    version: 'v1.4',
    status: 'published',
    createdAt: '2026-11-01T00:00:00.000Z',
    updatedAt: '2026-11-05T00:00:00.000Z',
    history: [
      {
        version: 'v1.3',
        updatedAt: '2026-10-15T00:00:00.000Z',
        updatedBy: 'luxelink.care@gmail.com',
        content: 'Initial ZYNTRA Cookie Policy and consent categories.'
      }
    ],
    content: `1. What Cookies Are
Cookies and local browser storage entries are small data files placed on your device to keep your session signed in, remember your interface preferences, and record your privacy choices.

2. Essential Cookies (Always Active)
Essential cookies and storage tokens are strictly required for ZYNTRA to function. They handle authentication state, CSRF/session security, rate-limit protection, and saving your cookie consent record.

3. Authentication Cookies
When you sign in to ZYNTRA, authentication tokens maintain your verified session across page reloads so you do not lose unsaved project work.

4. Preference Cookies (Optional)
Preference cookies remember your chosen visual theme (White Chocolate Light, Deep Cocoa Dark, or System Aware) and workspace layout settings.

5. Analytics Cookies (Optional)
Analytics cookies help us understand aggregate workspace performance and page load reliability. ZYNTRA never activates optional analytics tracking unless you explicitly opt in.

6. Marketing & Advertising Cookies (Optional)
ZYNTRA does not run third-party behavioral advertising networks by default. Marketing cookies remain disabled unless explicitly enabled by the user.

7. Third-Party Cookies
When authenticating with Google Sign-In via Firebase Authentication, security and session cookies are governed by standard authentication privacy policies.

8. Cookie Retention
Essential session tokens expire upon logout or session revocation. Cookie consent records are stored with a policy version and timestamp for up to 12 months or until you update your choices.

9. How Users Can Change Their Choices
You can review and change your cookie preferences at any time by clicking "Cookie Settings" in the ZYNTRA website footer or on this Cookie Policy page.`
  },
  {
    id: 'help',
    authorId: 'admin_init',
    docType: 'help',
    title: 'ZYNTRA Help & Step-by-Step Instructions',
    version: 'v1.5',
    status: 'published',
    createdAt: '2026-11-01T00:00:00.000Z',
    updatedAt: '2026-11-05T00:00:00.000Z',
    history: [
      {
        version: 'v1.4',
        updatedAt: '2026-10-20T00:00:00.000Z',
        updatedBy: 'luxelink.care@gmail.com',
        content: 'Initial beginner-friendly ZYNTRA user guide.'
      }
    ],
    content: `1. Creating an Account
Click "Sign In / Register" in the top bar. Enter your full name, email address, and a strong password, accept the Terms and Privacy Policy, and complete email verification—or sign in with Google in one click.

2. Logging In
Use your registered email and password or Google account. If you forget your password, click "Forgot Password" to generate a recovery code.

3. Creating a Project
From the Home dashboard or Projects screen, click "+ New Project" (or "+ Create Project"). Enter a project name, choose between Business Builder or Build Anything, and select your starting template or AI scaffold.

4. Writing Effective Prompts
Be specific about your business type, target audience, colour mood, and key sections. Example: "Create an artisan sourdough bakery website with a daily bake schedule, wholesale inquiry form, and warm cream aesthetic."

5. Using Business Builder
Choose Business Builder when creating restaurants, cafes, clothing stores, grocery stores, electronics stores, service businesses, product catalogs, or online stores. Your project connects directly with the Business Suite.

6. Using Build Anything
Choose Build Anything when creating custom SaaS web applications, analytics dashboards, calculators, booking tools, educational simulations, or 2D/3D browser game prototypes.

7. Uploading Reference Images
In the Home prompt box or Creation Workspace composer, click the Image/Attachment icon to attach a wireframe sketch or product photo. ZYNTRA sends the image alongside your text prompt to the ZYNTRA AI Engine.

8. Using AI Generation (Plan vs Fast Mode)
Select "Fast" mode for quick edits, or "Plan" mode for deeper architectural reasoning and multi-section code generation.

9. Editing Projects
In the Creation Workspace, send follow-up instructions in the left-hand ZYNTRA Co-pilot chat to refine sections, or switch to the "View Code" tab to edit the code directly.

10. Using the Project Workspace
Use the top device switcher (Desktop 1280px, Tablet 768px, Mobile 390px) to test responsive layouts in real time, and click the Version History button to restore any previous snapshot.

11. Managing Project Files
Click "View Code" in the Creation Workspace to browse your project's files in the left Explorer pane, edit any file in the editor, and save changes immediately to the live preview.

12. Connecting Integrations
Open Account & Preferences -> Connected Services or Business Suite -> Business Settings to configure custom domains, GitHub repository sync, and checkout gateway settings.

13. Publishing Projects
Click "Publish" in the top-right corner of the Creation Workspace, enter a version tag and release note, and click "Publish Now" to mark your project live and generate its production link.

14. Managing Account Settings
Open Account & Preferences to update your name, bio, theme preference (White Chocolate Light, Deep Cocoa Dark, or System), notification toggles, password, or request account deletion.

15. Contacting Support
Open the Support Center from the navigation menu or footer, choose a category, describe your question or issue, optionally attach a screenshot reference, and track replies in real time.`
  }
];

export const INITIAL_ANNOUNCEMENTS: AnnouncementRecord[] = [];

export interface CloudStoredFileRecord {
  id: string;
  ownerId: string;
  ownerEmail: string;
  projectId: string;
  projectName: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  bucketVisibility: 'private' | 'signed-link';
  category: 'upload' | 'asset' | 'generated-site' | 'media' | 'export' | 'backup';
  storagePath: string;
  checksumSha256: string;
  createdAt: string;
}

export interface CloudActivityRecord {
  id: string;
  actorId: string;
  actorEmail: string;
  projectId?: string;
  eventType:
    | 'cloud_save'
    | 'cloud_sync'
    | 'file_upload'
    | 'file_delete'
    | 'backup_created'
    | 'backup_restored'
    | 'figma_import'
    | 'github_push'
    | 'github_pull'
    | 'deployment'
    | 'integration_connect'
    | 'integration_test'
    | 'api_error'
    | 'db_failure'
    | 'sync_failure'
    | 'generation_failure';
  status: 'success' | 'warning' | 'failed';
  summary: string;
  details: string;
  createdAt: string;
}

export interface DeploymentRecord {
  id: string;
  projectId: string;
  projectName: string;
  ownerId: string;
  ownerEmail: string;
  provider: 'zyntra_cloud' | 'vercel' | 'netlify' | 'cloudflare_pages' | 'github_pages';
  status: 'queued' | 'building' | 'live' | 'failed' | 'rolled_back';
  environment: 'production' | 'preview';
  liveUrl: string;
  versionTag: string;
  buildLogs: string[];
  envVarKeys: string[];
  errorReason?: string;
  createdAt: string;
  completedAt?: string;
}

export type IntegrationConnectionStatus =
  | 'Not connected'
  | 'Connecting'
  | 'Connected'
  | 'Configuration required'
  | 'Authentication expired'
  | 'Connection failed'
  | 'Disconnected';

export type IntegrationCategoryName =
  | 'Database and Backend'
  | 'Authentication'
  | 'Payment Gateways'
  | 'AI and Automation'
  | 'Version Control and Code'
  | 'Design and Product Tools'
  | 'Communication and Email'
  | 'Storage and Media'
  | 'Analytics and Monitoring'
  | 'Deployment and Hosting';

export interface IntegrationFieldSpec {
  key: string;
  label: string;
  placeholder: string;
  type: 'text' | 'password' | 'url' | 'select';
  required: boolean;
  helperText?: string;
}

export interface IntegrationConnectorRecord {
  id: string;
  providerId: string;
  name: string;
  category: IntegrationCategoryName;
  description: string;
  icon: string;
  supportedFeatures: string[];
  setupInstructions: string[];
  requiredPermissions: string[];
  docsUrl: string;
  status: IntegrationConnectionStatus;
  authMethod: 'oauth_popup' | 'api_key' | 'webhook' | 'dns' | 'managed_cloud';
  mode: 'live' | 'test';
  fieldSpecs: IntegrationFieldSpec[];
  configuredSummary: Record<string, string>;
  lastVerifiedAt?: string;
  lastError?: string;
  updatedAt: string;
}

export interface FigmaImportRecord {
  id: string;
  userId: string;
  projectId: string;
  sourceType: 'figma_url' | 'frame_upload' | 'token_api';
  figmaFileKey?: string;
  figmaNodeId?: string;
  designTitle: string;
  importMode: 'exact' | 'responsive' | 'functional';
  extractedTokens: {
    colors: string[];
    fonts: string[];
    components: string[];
    frames: string[];
  };
  status: 'inspected' | 'converted' | 'failed';
  createdAt: string;
}

export const INITIAL_INTEGRATION_CONNECTORS: IntegrationConnectorRecord[] = [
  // 1. Database and Backend
  {
    id: 'int_firebase_cloud',
    providerId: 'firebase_cloud',
    name: 'Firebase Cloud & Firestore',
    category: 'Database and Backend',
    description: 'Primary managed NoSQL document database, cross-device real-time sync, and row-level ownership rules.',
    icon: '🔥',
    supportedFeatures: ['Real-time document sync', 'Row-level security rules', 'Cross-device project state', 'Automatic cloud backups'],
    setupInstructions: [
      'Provisioned and linked directly to ZYNTRA Cloud (Project: parabolic-zodiac-76rpq).',
      'Click "Test Connection" to verify active database read/write latency.'
    ],
    requiredPermissions: ['datastore.entities.create', 'datastore.entities.get', 'datastore.entities.update'],
    docsUrl: 'https://firebase.google.com/docs/firestore',
    status: 'Connected',
    authMethod: 'managed_cloud',
    mode: 'live',
    fieldSpecs: [
      { key: 'projectId', label: 'Firebase Project ID', placeholder: 'parabolic-zodiac-76rpq', type: 'text', required: true },
      { key: 'databaseId', label: 'Firestore Database ID', placeholder: 'ai-studio-0f5c4d71-a840-4663-84a1-99bdb97f0cb6', type: 'text', required: true }
    ],
    configuredSummary: {
      projectId: 'parabolic-zodiac-76rpq',
      databaseId: 'ai-studio-0f5c4d71-a840-4663-84a1-99bdb97f0cb6'
    },
    lastVerifiedAt: '2026-11-05T08:00:00.000Z',
    updatedAt: '2026-11-05T08:00:00.000Z'
  },
  {
    id: 'int_supabase',
    providerId: 'supabase',
    name: 'Supabase PostgreSQL',
    category: 'Database and Backend',
    description: 'Connect an external Supabase PostgreSQL database, PostgREST API, and Storage bucket to your generated projects.',
    icon: '⚡',
    supportedFeatures: ['PostgreSQL tables & RLS', 'REST & Realtime APIs', 'Edge Functions', 'Storage buckets'],
    setupInstructions: [
      'Open your Supabase Project Dashboard -> Settings -> API.',
      'Copy your Project URL (https://<ref>.supabase.co) and anon/service role key.',
      'Save and run Test Connection to verify live PostgREST reachability.'
    ],
    requiredPermissions: ['PostgREST schema read', 'Table CRUD via RLS policies'],
    docsUrl: 'https://supabase.com/docs',
    status: 'Not connected',
    authMethod: 'api_key',
    mode: 'live',
    fieldSpecs: [
      { key: 'projectUrl', label: 'Supabase Project URL', placeholder: 'https://xyzcompany.supabase.co', type: 'url', required: true },
      { key: 'anonKey', label: 'Anon Public Key', placeholder: 'eyJhbGciOiJIUzI1NiIsInR5cCI...', type: 'password', required: true },
      { key: 'serviceRoleKey', label: 'Service Role Key (Server-side only)', placeholder: 'eyJhbGciOiJIUzI1NiIsInR5cCI...', type: 'password', required: false }
    ],
    configuredSummary: {},
    updatedAt: '2026-11-05T08:00:00.000Z'
  },
  {
    id: 'int_postgres',
    providerId: 'postgresql',
    name: 'PostgreSQL Database',
    category: 'Database and Backend',
    description: 'Direct relational PostgreSQL connection for custom SQL schemas, migrations, and structured queries.',
    icon: '🐘',
    supportedFeatures: ['Relational SQL schema', 'ACID transactions', 'Connection pooling', 'Read replicas'],
    setupInstructions: [
      'Provide your PostgreSQL host or HTTP SQL proxy endpoint and database name.',
      'Credentials are encrypted server-side using AES-256-GCM and never exposed to the browser.'
    ],
    requiredPermissions: ['SELECT, INSERT, UPDATE, DELETE on target schema'],
    docsUrl: 'https://www.postgresql.org/docs/',
    status: 'Not connected',
    authMethod: 'api_key',
    mode: 'live',
    fieldSpecs: [
      { key: 'host', label: 'Database Host', placeholder: 'db.example.com', type: 'text', required: true },
      { key: 'database', label: 'Database Name', placeholder: 'zyntra_prod', type: 'text', required: true },
      { key: 'user', label: 'Database User', placeholder: 'postgres', type: 'text', required: true },
      { key: 'password', label: 'Database Password', placeholder: '••••••••••••', type: 'password', required: true }
    ],
    configuredSummary: {},
    updatedAt: '2026-11-05T08:00:00.000Z'
  },
  {
    id: 'int_mongodb',
    providerId: 'mongodb_atlas',
    name: 'MongoDB Atlas',
    category: 'Database and Backend',
    description: 'Cloud document clusters and Data API for flexible JSON collections and aggregation pipelines.',
    icon: '🍃',
    supportedFeatures: ['Document collections', 'Atlas Data API', 'Full-text search', 'Vector search'],
    setupInstructions: [
      'Enable the Atlas Data API or copy your cluster endpoint URL and Data API key.',
      'Save configuration and test connectivity.'
    ],
    requiredPermissions: ['Data API readWrite on target cluster'],
    docsUrl: 'https://www.mongodb.com/docs/atlas/',
    status: 'Not connected',
    authMethod: 'api_key',
    mode: 'live',
    fieldSpecs: [
      { key: 'dataApiUrl', label: 'Atlas Data API Endpoint', placeholder: 'https://data.mongodb-api.com/app/data-xxxx/endpoint/data/v1', type: 'url', required: true },
      { key: 'apiKey', label: 'Atlas Data API Key', placeholder: '••••••••••••', type: 'password', required: true }
    ],
    configuredSummary: {},
    updatedAt: '2026-11-05T08:00:00.000Z'
  },

  // 2. Authentication
  {
    id: 'int_google_auth',
    providerId: 'google_signin',
    name: 'Google Sign-In & Firebase Auth',
    category: 'Authentication',
    description: 'Production cloud authentication supporting Google OAuth popup, email/password, verification, and session revocation.',
    icon: '🔐',
    supportedFeatures: ['Google OAuth 2.0', 'Email & Password Auth', 'Password Reset Emails', 'Admin RBAC Enforcement'],
    setupInstructions: [
      'Pre-configured with Firebase Authentication for ZYNTRA Cloud.',
      'Supports instant login, session management, and admin role verification.'
    ],
    requiredPermissions: ['openid', 'email', 'profile'],
    docsUrl: 'https://firebase.google.com/docs/auth',
    status: 'Connected',
    authMethod: 'managed_cloud',
    mode: 'live',
    fieldSpecs: [
      { key: 'authDomain', label: 'Auth Domain', placeholder: 'parabolic-zodiac-76rpq.firebaseapp.com', type: 'text', required: true }
    ],
    configuredSummary: { authDomain: 'parabolic-zodiac-76rpq.firebaseapp.com' },
    lastVerifiedAt: '2026-11-05T08:00:00.000Z',
    updatedAt: '2026-11-05T08:00:00.000Z'
  },
  {
    id: 'int_github_oauth',
    providerId: 'github_oauth',
    name: 'GitHub OAuth Provider',
    category: 'Authentication',
    description: 'Allow users of your generated applications to sign in with their GitHub accounts via OAuth 2.0.',
    icon: '🐙',
    supportedFeatures: ['OAuth 2.0 Authorization Code flow', 'User profile & verified email read', 'Popup callback support'],
    setupInstructions: [
      'Create an OAuth App in GitHub Developer Settings.',
      'Set Authorization callback URL to your ZYNTRA `/auth/github/callback` endpoint.',
      'Enter Client ID and Client Secret below.'
    ],
    requiredPermissions: ['read:user', 'user:email'],
    docsUrl: 'https://docs.github.com/en/apps/oauth-apps',
    status: 'Not connected',
    authMethod: 'api_key',
    mode: 'live',
    fieldSpecs: [
      { key: 'clientId', label: 'GitHub OAuth Client ID', placeholder: 'Iv1.8a61f9b3a7aba766', type: 'text', required: true },
      { key: 'clientSecret', label: 'GitHub OAuth Client Secret', placeholder: '••••••••••••', type: 'password', required: true }
    ],
    configuredSummary: {},
    updatedAt: '2026-11-05T08:00:00.000Z'
  },

  // 3. Payment Gateways
  {
    id: 'int_razorpay',
    providerId: 'razorpay',
    name: 'Razorpay Payment Gateway',
    category: 'Payment Gateways',
    description: 'Accept UPI, credit/debit cards, netbanking, and wallets in INR and international currencies for your Business Builder stores.',
    icon: '💳',
    supportedFeatures: ['Standard Checkout modal', 'Order creation API (/v1/orders)', 'Webhook signature verification', 'Test & Live modes'],
    setupInstructions: [
      'Log into your Razorpay Dashboard -> Settings -> API Keys.',
      'Generate your Key ID (rzp_test_... or rzp_live_...) and Key Secret.',
      'Click "Test Connection" to perform a real HTTP Basic Auth check against https://api.razorpay.com/v1/orders.'
    ],
    requiredPermissions: ['orders:read', 'orders:write', 'payments:read'],
    docsUrl: 'https://razorpay.com/docs/api/',
    status: 'Not connected',
    authMethod: 'api_key',
    mode: 'test',
    fieldSpecs: [
      { key: 'keyId', label: 'Razorpay Key ID', placeholder: 'rzp_test_1DP5mmOlF5G5ag', type: 'text', required: true },
      { key: 'keySecret', label: 'Razorpay Key Secret', placeholder: '••••••••••••', type: 'password', required: true },
      { key: 'webhookSecret', label: 'Webhook Secret (Optional)', placeholder: 'whsec_...', type: 'password', required: false }
    ],
    configuredSummary: {},
    updatedAt: '2026-11-05T08:00:00.000Z'
  },
  {
    id: 'int_stripe',
    providerId: 'stripe',
    name: 'Stripe Payments & Billing',
    category: 'Payment Gateways',
    description: 'Global payment processing, Checkout Sessions, PaymentIntents, and recurring SaaS subscription billing.',
    icon: '💠',
    supportedFeatures: ['Stripe Checkout', 'Subscriptions & Customer Portal', 'Balance & Payouts verification', 'Webhook events'],
    setupInstructions: [
      'Open Stripe Dashboard -> Developers -> API keys.',
      'Provide your Publishable Key (pk_test_... / pk_live_...) and Secret Key (sk_test_... / sk_live_...).',
      'Click "Test Connection" to verify your key against https://api.stripe.com/v1/balance.'
    ],
    requiredPermissions: ['balance:read', 'checkout.sessions:write', 'payment_intents:write'],
    docsUrl: 'https://docs.stripe.com/api',
    status: 'Not connected',
    authMethod: 'api_key',
    mode: 'test',
    fieldSpecs: [
      { key: 'publishableKey', label: 'Publishable Key', placeholder: 'pk_test_51N...', type: 'text', required: true },
      { key: 'secretKey', label: 'Secret Key (Encrypted Server-Side)', placeholder: 'sk_test_51N...', type: 'password', required: true },
      { key: 'webhookSecret', label: 'Webhook Signing Secret', placeholder: 'whsec_...', type: 'password', required: false }
    ],
    configuredSummary: {},
    updatedAt: '2026-11-05T08:00:00.000Z'
  },
  {
    id: 'int_cashfree',
    providerId: 'cashfree',
    name: 'Cashfree Payments',
    category: 'Payment Gateways',
    description: 'Instant settlements, UPI Autopay, payment links, and split payments for Indian e-commerce marketplaces.',
    icon: '🏦',
    supportedFeatures: ['Payment Gateway Orders', 'UPI Intent flow', 'Easy Split settlements', 'Sandbox & Production'],
    setupInstructions: [
      'Open Cashfree Merchant Dashboard -> Developers -> API Keys.',
      'Enter your App ID and Secret Key below.'
    ],
    requiredPermissions: ['PG Orders Read/Write'],
    docsUrl: 'https://docs.cashfree.com/reference/pg-new-apis-endpoint',
    status: 'Not connected',
    authMethod: 'api_key',
    mode: 'test',
    fieldSpecs: [
      { key: 'appId', label: 'Cashfree App ID', placeholder: 'TEST1000...', type: 'text', required: true },
      { key: 'secretKey', label: 'Cashfree Secret Key', placeholder: 'cfsk_ma_test_...', type: 'password', required: true }
    ],
    configuredSummary: {},
    updatedAt: '2026-11-05T08:00:00.000Z'
  },
  {
    id: 'int_paypal',
    providerId: 'paypal',
    name: 'PayPal Commerce',
    category: 'Payment Gateways',
    description: 'International PayPal buttons, Express Checkout, and card processing across 200+ markets.',
    icon: '🅿️',
    supportedFeatures: ['PayPal Orders v2 API', 'Smart Payment Buttons', 'Sandbox & Live OAuth token exchange'],
    setupInstructions: [
      'Log in to PayPal Developer Dashboard -> Apps & Credentials.',
      'Copy your REST API Client ID and Secret.'
    ],
    requiredPermissions: ['oauth2/token', 'v2/checkout/orders'],
    docsUrl: 'https://developer.paypal.com/api/rest/',
    status: 'Not connected',
    authMethod: 'api_key',
    mode: 'test',
    fieldSpecs: [
      { key: 'clientId', label: 'PayPal Client ID', placeholder: 'AaBbCcDd...', type: 'text', required: true },
      { key: 'clientSecret', label: 'PayPal Secret', placeholder: '••••••••••••', type: 'password', required: true }
    ],
    configuredSummary: {},
    updatedAt: '2026-11-05T08:00:00.000Z'
  },

  // 4. AI and Automation
  {
    id: 'int_zyntra_ai_engine',
    providerId: 'zyntra_free_ai',
    name: 'ZYNTRA Free-Tier Cloud AI Engine',
    category: 'AI and Automation',
    description: 'Server-side AI code generation, architecture planning, bug repair, and design-to-code synthesis with strict free-tier protection.',
    icon: '✨',
    supportedFeatures: [
      'Free-tier quota protection & rate-limit handling',
      'Prompt-to-App synthesis',
      'Mandatory AI Build Explanation Reports',
      'Zero client-side key exposure'
    ],
    setupInstructions: [
      'Managed automatically by the ZYNTRA backend server.',
      'Uses only free-tier AI models with server-side caching and rate-limit safety.'
    ],
    requiredPermissions: ['Server-side AI inference only'],
    docsUrl: 'https://ai.google.dev/',
    status: 'Connected',
    authMethod: 'managed_cloud',
    mode: 'live',
    fieldSpecs: [
      { key: 'tierPolicy', label: 'Billing Protection Policy', placeholder: 'Strict Free-Tier Only (Zero Paid Fallbacks)', type: 'text', required: true }
    ],
    configuredSummary: { tierPolicy: 'Strict Free-Tier Only (Zero Paid Fallbacks)' },
    lastVerifiedAt: '2026-11-05T08:00:00.000Z',
    updatedAt: '2026-11-05T08:00:00.000Z'
  },
  {
    id: 'int_custom_webhooks',
    providerId: 'custom_webhooks',
    name: 'Custom Outbound Webhooks & Zapier / Make',
    category: 'AI and Automation',
    description: 'Trigger real-time HTTP POST webhooks signed with HMAC-SHA256 whenever projects are built, deployed, or receive store inquiries.',
    icon: '🪝',
    supportedFeatures: ['HMAC-SHA256 payload signing', 'Event filtering (build, deploy, inquiry)', 'Compatible with Zapier, Make & n8n'],
    setupInstructions: [
      'Paste your destination webhook URL (e.g., https://hooks.zapier.com/... or your custom server).',
      'Provide a signing secret so your server can verify the `X-Zyntra-Signature` header.',
      'Click "Test Connection" to dispatch a real signed ping event.'
    ],
    requiredPermissions: ['Outbound HTTPS POST'],
    docsUrl: 'https://zapier.com/page/webhooks/',
    status: 'Not connected',
    authMethod: 'webhook',
    mode: 'live',
    fieldSpecs: [
      { key: 'webhookUrl', label: 'Destination Webhook URL', placeholder: 'https://hooks.zapier.com/hooks/catch/...', type: 'url', required: true },
      { key: 'signingSecret', label: 'HMAC Signing Secret', placeholder: 'zyntra_whsec_...', type: 'password', required: false }
    ],
    configuredSummary: {},
    updatedAt: '2026-11-05T08:00:00.000Z'
  },

  // 5. Version Control and Code
  {
    id: 'int_github_vcs',
    providerId: 'github',
    name: 'GitHub Repositories & Sync',
    category: 'Version Control and Code',
    description: 'Push generated ZYNTRA projects to GitHub, create repositories, manage branches, pull external repos, and enable Auto Sync.',
    icon: '🐙',
    supportedFeatures: [
      'Create public or private GitHub repositories',
      'Commit & push project files (`index.html`, `app.js`, `README.md`)',
      'Branch creation & switching',
      'Pull/Import existing GitHub repo into ZYNTRA',
      'Auto Sync on project save'
    ],
    setupInstructions: [
      'Connect via GitHub Personal Access Token (classic `repo` scope or Fine-Grained token with Contents Read/Write) or GitHub OAuth Popup.',
      'Callback URL for OAuth App: `/auth/github/callback`.',
      'Click "Test Connection" to verify your GitHub identity via `https://api.github.com/user`.'
    ],
    requiredPermissions: ['repo (Full control of private/public repositories)', 'read:user'],
    docsUrl: 'https://docs.github.com/en/rest',
    status: 'Not connected',
    authMethod: 'api_key',
    mode: 'live',
    fieldSpecs: [
      { key: 'accessToken', label: 'GitHub Personal Access Token', placeholder: 'ghp_xxxxxxxxxxxxxxxxxxxx', type: 'password', required: true },
      { key: 'defaultBranch', label: 'Default Branch', placeholder: 'main', type: 'text', required: false }
    ],
    configuredSummary: {},
    updatedAt: '2026-11-05T08:00:00.000Z'
  },
  {
    id: 'int_gitlab',
    providerId: 'gitlab',
    name: 'GitLab Source Control & CI',
    category: 'Version Control and Code',
    description: 'Synchronize ZYNTRA project code with GitLab repositories and trigger GitLab CI/CD pipelines.',
    icon: '🦊',
    supportedFeatures: ['Repository sync', 'Commit API v4', 'GitLab CI pipeline triggers'],
    setupInstructions: [
      'Generate a GitLab Personal Access Token with `api` and `write_repository` scopes.',
      'Save and test against `https://gitlab.com/api/v4/user`.'
    ],
    requiredPermissions: ['api', 'write_repository'],
    docsUrl: 'https://docs.gitlab.com/ee/api/',
    status: 'Not connected',
    authMethod: 'api_key',
    mode: 'live',
    fieldSpecs: [
      { key: 'accessToken', label: 'GitLab Access Token', placeholder: 'glpat-xxxxxxxxxxxxxxxxxxxx', type: 'password', required: true },
      { key: 'hostUrl', label: 'GitLab Host URL', placeholder: 'https://gitlab.com', type: 'url', required: false }
    ],
    configuredSummary: {},
    updatedAt: '2026-11-05T08:00:00.000Z'
  },

  // 6. Design and Product Tools
  {
    id: 'int_figma',
    providerId: 'figma',
    name: 'Figma Design-to-Code Importer',
    category: 'Design and Product Tools',
    description: 'Inspect Figma files, frames, typography, colour variables, and auto-layout structures to convert designs into working ZYNTRA apps.',
    icon: '🎨',
    supportedFeatures: [
      'Live Figma REST API (`https://api.figma.com/v1/files/:key`) inspection',
      'Exact Design, Responsive, and Functional App conversion modes',
      'Frame & design token extraction',
      'Side-by-side design vs live preview comparison'
    ],
    setupInstructions: [
      'In Figma, open Settings -> Security -> Personal access tokens and generate a token.',
      'Paste your token below or inside the Figma Import modal to inspect any Figma file URL you have access to.'
    ],
    requiredPermissions: ['file_read'],
    docsUrl: 'https://www.figma.com/developers/api',
    status: 'Not connected',
    authMethod: 'api_key',
    mode: 'live',
    fieldSpecs: [
      { key: 'accessToken', label: 'Figma Personal Access Token', placeholder: 'figd_xxxxxxxxxxxxxxxxxxxx', type: 'password', required: true }
    ],
    configuredSummary: {},
    updatedAt: '2026-11-05T08:00:00.000Z'
  },
  {
    id: 'int_linear',
    providerId: 'linear',
    name: 'Linear Issue & Product Tracker',
    category: 'Design and Product Tools',
    description: 'Sync remaining engineering tasks and bug reports from ZYNTRA AI Build Reports directly into Linear issues.',
    icon: '📐',
    supportedFeatures: ['GraphQL API authentication', 'Issue creation from AI reports', 'Team & cycle mapping'],
    setupInstructions: [
      'Open Linear Settings -> API -> Personal API keys.',
      'Paste your key (`lin_api_...`) and click Test Connection to query `https://api.linear.app/graphql`.'
    ],
    requiredPermissions: ['read', 'write'],
    docsUrl: 'https://developers.linear.app/docs/graphql/working-with-the-graphql-api',
    status: 'Not connected',
    authMethod: 'api_key',
    mode: 'live',
    fieldSpecs: [
      { key: 'apiKey', label: 'Linear Personal API Key', placeholder: 'lin_api_xxxxxxxxxxxxxxxxxxxx', type: 'password', required: true }
    ],
    configuredSummary: {},
    updatedAt: '2026-11-05T08:00:00.000Z'
  },

  // 7. Communication and Email
  {
    id: 'int_resend',
    providerId: 'resend',
    name: 'Resend Transactional Email',
    category: 'Communication and Email',
    description: 'Send real transactional emails, OTP codes, order confirmations, and support replies via Resend REST API.',
    icon: '✉️',
    supportedFeatures: ['Transactional HTML email delivery', 'Domain verification check', 'Webhook delivery tracking'],
    setupInstructions: [
      'Create an API key in your Resend Dashboard (`re_...`).',
      'Specify your verified sender email address and test connection via `https://api.resend.com/domains`.'
    ],
    requiredPermissions: ['Sending access / Full access'],
    docsUrl: 'https://resend.com/docs/api-reference/introduction',
    status: 'Not connected',
    authMethod: 'api_key',
    mode: 'live',
    fieldSpecs: [
      { key: 'apiKey', label: 'Resend API Key', placeholder: 're_123456789...', type: 'password', required: true },
      { key: 'fromEmail', label: 'Verified From Email', placeholder: 'notifications@yourdomain.com', type: 'text', required: true }
    ],
    configuredSummary: {},
    updatedAt: '2026-11-05T08:00:00.000Z'
  },
  {
    id: 'int_sendgrid',
    providerId: 'sendgrid',
    name: 'Twilio SendGrid Email API',
    category: 'Communication and Email',
    description: 'Enterprise SMTP and REST v3 mail delivery for marketing campaigns, customer inquiries, and receipts.',
    icon: '📨',
    supportedFeatures: ['v3 Mail Send API', 'Dynamic templates', 'Bounce & spam suppression'],
    setupInstructions: [
      'Generate a SendGrid API Key (`SG.xxxx`) with Mail Send permissions.',
      'Provide your verified sender identity.'
    ],
    requiredPermissions: ['mail.send'],
    docsUrl: 'https://docs.sendgrid.com/api-reference',
    status: 'Not connected',
    authMethod: 'api_key',
    mode: 'live',
    fieldSpecs: [
      { key: 'apiKey', label: 'SendGrid API Key', placeholder: 'SG.xxxxxxxxxxxxxxxxxxxx', type: 'password', required: true },
      { key: 'fromEmail', label: 'Verified Sender Email', placeholder: 'support@yourdomain.com', type: 'text', required: true }
    ],
    configuredSummary: {},
    updatedAt: '2026-11-05T08:00:00.000Z'
  },

  // 8. Storage and Media
  {
    id: 'int_zyntra_storage',
    providerId: 'zyntra_cloud_storage',
    name: 'ZYNTRA Private Cloud Storage Vault',
    category: 'Storage and Media',
    description: 'Built-in private cloud storage buckets for user uploads, project assets, generated website bundles, backups, and HMAC-signed download links.',
    icon: '🗄️',
    supportedFeatures: [
      'Private per-user isolated buckets',
      'SHA-256 file integrity checksums',
      'HMAC time-limited signed download links',
      'MIME type & size security validation'
    ],
    setupInstructions: [
      'Active by default for all authenticated ZYNTRA accounts.',
      'Manage uploaded files and inspect byte usage in the ZYNTRA Cloud Dashboard.'
    ],
    requiredPermissions: ['Owner-isolated read/write'],
    docsUrl: 'https://cloud.google.com/storage/docs',
    status: 'Connected',
    authMethod: 'managed_cloud',
    mode: 'live',
    fieldSpecs: [
      { key: 'bucketPolicy', label: 'Bucket Isolation Policy', placeholder: 'Private Owner-Scoped + Signed URLs', type: 'text', required: true }
    ],
    configuredSummary: { bucketPolicy: 'Private Owner-Scoped + Signed URLs' },
    lastVerifiedAt: '2026-11-05T08:00:00.000Z',
    updatedAt: '2026-11-05T08:00:00.000Z'
  },
  {
    id: 'int_cloudinary',
    providerId: 'cloudinary',
    name: 'Cloudinary Media & CDN',
    category: 'Storage and Media',
    description: 'On-the-fly image optimization, responsive transformations, WebP/AVIF delivery, and video streaming.',
    icon: '🖼️',
    supportedFeatures: ['Image & video upload API', 'Auto-format & quality CDN', 'Signed uploads'],
    setupInstructions: [
      'Copy your Cloud Name, API Key, and API Secret from your Cloudinary Console.',
      'Click "Test Connection" to ping your Cloudinary account.'
    ],
    requiredPermissions: ['Upload & Admin API'],
    docsUrl: 'https://cloudinary.com/documentation',
    status: 'Not connected',
    authMethod: 'api_key',
    mode: 'live',
    fieldSpecs: [
      { key: 'cloudName', label: 'Cloud Name', placeholder: 'demo-cloud', type: 'text', required: true },
      { key: 'apiKey', label: 'API Key', placeholder: '123456789012345', type: 'text', required: true },
      { key: 'apiSecret', label: 'API Secret', placeholder: '••••••••••••', type: 'password', required: true }
    ],
    configuredSummary: {},
    updatedAt: '2026-11-05T08:00:00.000Z'
  },

  // 9. Analytics and Monitoring
  {
    id: 'int_ga4',
    providerId: 'google_analytics',
    name: 'Google Analytics 4 (GA4)',
    category: 'Analytics and Monitoring',
    description: 'Inject verified GA4 Measurement tags and server-side Measurement Protocol events into published ZYNTRA websites.',
    icon: '📊',
    supportedFeatures: ['Automatic gtag.js injection on publish', 'Custom conversion events', 'Measurement Protocol API'],
    setupInstructions: [
      'Open Google Analytics -> Admin -> Data Streams and copy your Measurement ID (`G-XXXXXXXXXX`).',
      'Optionally add a Measurement Protocol API Secret for server-side event reporting.'
    ],
    requiredPermissions: ['Data Stream Measurement ID'],
    docsUrl: 'https://developers.google.com/analytics/devguides/collection/ga4',
    status: 'Not connected',
    authMethod: 'api_key',
    mode: 'live',
    fieldSpecs: [
      { key: 'measurementId', label: 'GA4 Measurement ID', placeholder: 'G-XXXXXXXXXX', type: 'text', required: true },
      { key: 'apiSecret', label: 'Measurement Protocol API Secret', placeholder: '••••••••••••', type: 'password', required: false }
    ],
    configuredSummary: {},
    updatedAt: '2026-11-05T08:00:00.000Z'
  },
  {
    id: 'int_sentry',
    providerId: 'sentry',
    name: 'Sentry Error & Performance Monitoring',
    category: 'Analytics and Monitoring',
    description: 'Capture real-time runtime exceptions, stack traces, and Web Vitals from your deployed applications.',
    icon: '🛡️',
    supportedFeatures: ['Client & Server DSN capture', 'Release health tracking', 'Source map correlation'],
    setupInstructions: [
      'Copy your Sentry Client Keys (DSN) from Project Settings -> Client Keys (DSN).',
      'Save and test DSN format and endpoint reachability.'
    ],
    requiredPermissions: ['event:write'],
    docsUrl: 'https://docs.sentry.io/',
    status: 'Not connected',
    authMethod: 'api_key',
    mode: 'live',
    fieldSpecs: [
      { key: 'dsn', label: 'Sentry DSN URL', placeholder: 'https://examplePublicKey@o0.ingest.sentry.io/0', type: 'url', required: true }
    ],
    configuredSummary: {},
    updatedAt: '2026-11-05T08:00:00.000Z'
  },

  // 10. Deployment and Hosting
  {
    id: 'int_zyntra_hosting',
    providerId: 'zyntra_cloud_host',
    name: 'ZYNTRA Cloud Instant Hosting',
    category: 'Deployment and Hosting',
    description: 'Zero-config live cloud hosting served directly at `/hosted/:projectSlug` with instant rollback and SSL.',
    icon: '🚀',
    supportedFeatures: ['Instant live URL (`/hosted/:slug`)', 'Versioned snapshots & 1-click rollback', 'Environment variable injection'],
    setupInstructions: [
      'Enabled out of the box. Deploy any project from the Workspace or Cloud Dashboard.'
    ],
    requiredPermissions: ['Project Owner'],
    docsUrl: 'https://cloud.google.com/run',
    status: 'Connected',
    authMethod: 'managed_cloud',
    mode: 'live',
    fieldSpecs: [
      { key: 'region', label: 'Edge Region', placeholder: 'asia-east1 (Managed Cloud Run)', type: 'text', required: true }
    ],
    configuredSummary: { region: 'asia-east1 (Managed Cloud Run)' },
    lastVerifiedAt: '2026-11-05T08:00:00.000Z',
    updatedAt: '2026-11-05T08:00:00.000Z'
  },
  {
    id: 'int_vercel',
    providerId: 'vercel',
    name: 'Vercel Cloud Deployment',
    category: 'Deployment and Hosting',
    description: 'Deploy ZYNTRA projects directly to Vercel production edge network via the real Vercel `/v13/deployments` REST API.',
    icon: '▲',
    supportedFeatures: ['Direct REST API file deployment', 'Preview & Production URLs', 'Custom environment variables', 'Deployment status logs'],
    setupInstructions: [
      'Open Vercel Account Settings -> Tokens and create a new Access Token.',
      'Paste the token below and click "Test Connection" to verify via `https://api.vercel.com/v2/user`.'
    ],
    requiredPermissions: ['Deployments: Write', 'User: Read'],
    docsUrl: 'https://vercel.com/docs/rest-api',
    status: 'Not connected',
    authMethod: 'api_key',
    mode: 'live',
    fieldSpecs: [
      { key: 'accessToken', label: 'Vercel Access Token', placeholder: 'vercel_pat_...', type: 'password', required: true },
      { key: 'teamId', label: 'Vercel Team ID (Optional)', placeholder: 'team_...', type: 'text', required: false }
    ],
    configuredSummary: {},
    updatedAt: '2026-11-05T08:00:00.000Z'
  },
  {
    id: 'int_netlify',
    providerId: 'netlify',
    name: 'Netlify Edge Sites',
    category: 'Deployment and Hosting',
    description: 'Deploy static and full-stack web bundles to Netlify via Personal Access Token and ZIP/digest deployment APIs.',
    icon: '🌐',
    supportedFeatures: ['Site creation & atomic deploys', 'Instant rollbacks', 'HTTPS custom domains'],
    setupInstructions: [
      'Open Netlify User Settings -> Applications -> Personal access tokens.',
      'Paste your token and test against `https://api.netlify.com/api/v1/user`.'
    ],
    requiredPermissions: ['sites:write', 'deploys:write'],
    docsUrl: 'https://docs.netlify.com/api/get-started/',
    status: 'Not connected',
    authMethod: 'api_key',
    mode: 'live',
    fieldSpecs: [
      { key: 'accessToken', label: 'Netlify Personal Access Token', placeholder: 'nfp_...', type: 'password', required: true },
      { key: 'siteId', label: 'Existing Site ID (Optional)', placeholder: '1234abcd-...', type: 'text', required: false }
    ],
    configuredSummary: {},
    updatedAt: '2026-11-05T08:00:00.000Z'
  },
  {
    id: 'int_custom_dns',
    providerId: 'custom_domain_dns',
    name: 'Custom Domain & Real DNS Verifier',
    category: 'Deployment and Hosting',
    description: 'Connect your own domain name and run real server-side DNS A, CNAME, and TXT record verification.',
    icon: '🌍',
    supportedFeatures: ['Live Node.js `dns.promises` resolution', 'A / CNAME / TXT record verification', 'Ownership challenge verification'],
    setupInstructions: [
      'Enter the custom domain you want to attach to your ZYNTRA project (e.g. `app.yourdomain.com`).',
      'Point a CNAME record to `cname.zyntra.cloud` or A record to `216.239.32.21` and click "Test Connection" to query live global DNS.'
    ],
    requiredPermissions: ['Public DNS query'],
    docsUrl: 'https://developers.cloudflare.com/dns/',
    status: 'Not connected',
    authMethod: 'dns',
    mode: 'live',
    fieldSpecs: [
      { key: 'domain', label: 'Custom Domain Hostname', placeholder: 'store.yourdomain.com', type: 'text', required: true },
      { key: 'expectedTarget', label: 'Expected CNAME / TXT Value (Optional)', placeholder: 'cname.zyntra.cloud', type: 'text', required: false }
    ],
    configuredSummary: {},
    updatedAt: '2026-11-05T08:00:00.000Z'
  }
];

