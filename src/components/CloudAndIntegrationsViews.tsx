import React, { useState, useEffect } from 'react';
import {
  Cloud,
  Database,
  HardDrive,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Upload,
  Download,
  Trash2,
  Copy,
  Archive,
  FolderOpen,
  Plus,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Sparkles,
  FileCode,
  ShieldCheck,
  GitBranch,
  Rocket,
  Layers,
  Link2,
  Search,
  KeyRound,
  X,
  Check,
  Terminal,
  RotateCcw,
  Eye,
  Lock,
} from 'lucide-react';
import {
  ProjectRecord,
  AiBuildExplanationReport,
  CloudStoredFileRecord,
  CloudActivityRecord,
  DeploymentRecord,
  IntegrationConnectorRecord,
  IntegrationCategoryName,
} from '../initialData';

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

// ============================================================================
// SECTION 28 & 35: MANDATORY AI BUILD, CHANGE & INTEGRATION EXPLANATION PANEL
// ============================================================================
export const AiBuildExplanationPanel: React.FC<{
  report: AiBuildExplanationReport;
  compact?: boolean;
}> = ({ report, compact = false }) => {
  const [showTechDetails, setShowTechDetails] = useState(false);

  return (
    <div className="rounded-2xl border border-[#E6DCD2] bg-[#FBF9F5] p-4 text-[#2B2118] shadow-sm space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6DCD2] pb-2.5">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#C27835]/15 text-[#C27835]">
            <Sparkles className="w-4 h-4" />
          </span>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#C27835]">
              ZYNTRA AI Build & Architecture Summary
            </h4>
            <p className="text-sm font-bold text-[#2B2118]">{report.title}</p>
          </div>
        </div>
        <span className="text-[11px] font-medium text-[#6E5D4F] bg-[#F3ECE4] px-2.5 py-1 rounded-md">
          {new Date(report.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>

      <div className={`grid grid-cols-1 ${compact ? '' : 'md:grid-cols-2'} gap-3 text-xs`}>
        {/* What I built */}
        <div className="rounded-xl bg-white p-3 border border-[#E6DCD2]/80">
          <p className="font-bold text-[#2B2118] mb-1.5 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            What I built
          </p>
          <ul className="space-y-1 text-[#5C4D42] list-disc list-inside">
            {report.whatIBuilt.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>

        {/* What changed */}
        <div className="rounded-xl bg-white p-3 border border-[#E6DCD2]/80">
          <p className="font-bold text-[#2B2118] mb-1.5 flex items-center gap-1.5">
            <RefreshCw className="w-3.5 h-3.5 text-[#C27835] shrink-0" />
            What changed
          </p>
          <ul className="space-y-1 text-[#5C4D42] list-disc list-inside">
            {report.whatChanged.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>

        {/* Files modified & Pages/Components */}
        <div className="rounded-xl bg-white p-3 border border-[#E6DCD2]/80">
          <p className="font-bold text-[#2B2118] mb-1.5 flex items-center gap-1.5">
            <FileCode className="w-3.5 h-3.5 text-[#C27835] shrink-0" />
            Files modified & Components
          </p>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {report.filesModified.map((f, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded bg-[#F3ECE4] font-mono text-[11px] text-[#2B2118] border border-[#E6DCD2]"
              >
                {f}
              </span>
            ))}
          </div>
          <p className="text-[11px] text-[#6E5D4F]">
            <strong className="text-[#2B2118]">Sections:</strong> {report.pagesAndComponents.join(' • ')}
          </p>
        </div>

        {/* Backend, Database & Integrations */}
        <div className="rounded-xl bg-white p-3 border border-[#E6DCD2]/80">
          <p className="font-bold text-[#2B2118] mb-1.5 flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5 text-[#C27835] shrink-0" />
            Backend, Database & Integrations
          </p>
          <ul className="space-y-1 text-[#5C4D42] list-disc list-inside">
            {report.backendAndDatabase.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
            {report.authAndIntegrations.map((item, idx) => (
              <li key={`auth_${idx}`}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Testing & Verification Checks */}
      <div className="rounded-xl bg-white p-3 border border-[#E6DCD2]/80 text-xs">
        <p className="font-bold text-[#2B2118] mb-2 flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          Automated Build & Security Verification
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {report.testing.map((t, idx) => (
            <div
              key={idx}
              className="flex items-start gap-2 rounded-lg bg-[#FBF9F5] p-2 border border-[#E6DCD2]/60"
            >
              {t.passed ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
              )}
              <div>
                <p className="font-semibold text-[#2B2118] text-[11px]">{t.check}</p>
                <p className="text-[10px] text-[#6E5D4F]">{t.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Remaining tasks & Next improvements */}
      <div className={`grid grid-cols-1 ${compact ? '' : 'md:grid-cols-2'} gap-3 text-xs`}>
        <div className="rounded-xl bg-white p-3 border border-[#E6DCD2]/80">
          <p className="font-bold text-[#2B2118] mb-1">Remaining tasks</p>
          {report.remainingTasks.length === 0 ? (
            <p className="text-[#6E5D4F]">None — all requested operations completed and verified.</p>
          ) : (
            <ul className="space-y-1 text-[#5C4D42] list-disc list-inside">
              {report.remainingTasks.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          )}
        </div>
        <div className="rounded-xl bg-white p-3 border border-[#E6DCD2]/80">
          <p className="font-bold text-[#2B2118] mb-1">Next improvements</p>
          <ul className="space-y-1 text-[#5C4D42] list-disc list-inside">
            {report.nextImprovements.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Collapsible Technical Details */}
      <div className="pt-1">
        <button
          type="button"
          onClick={() => setShowTechDetails((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6E5D4F] hover:text-[#2B2118]"
        >
          {showTechDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          Technical details
        </button>
        {showTechDetails && (
          <pre className="mt-2 rounded-xl bg-[#2B2118] text-[#FBF9F5] p-3 text-[11px] font-mono overflow-x-auto whitespace-pre-wrap">
            {report.technicalDetails}
          </pre>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// SECTION 26: ZYNTRA CLOUD DASHBOARD VIEW
// ============================================================================
export const CloudDashboardView: React.FC<{
  projects: ProjectRecord[];
  cloudFiles: CloudStoredFileRecord[];
  cloudActivity: CloudActivityRecord[];
  deployments: DeploymentRecord[];
  cloudSaveState: 'Saved to cloud' | 'Saving' | 'Syncing' | 'Save failed' | 'Offline';
  cloudMetrics: {
    databaseConnected: boolean;
    firestoreProjectId: string;
    firestoreDatabaseId: string;
    storageBucketStatus: string;
    totalStorageBytes: number;
    userStorageBytes: number;
    totalStoredFiles: number;
    lastBackupAt: string | null;
    backupsCount: number;
  };
  onOpenProject: (proj: ProjectRecord) => void;
  onCreateProjectClick: () => void;
  onRenameProject: (proj: ProjectRecord, newName: string) => Promise<void>;
  onDuplicateProject: (projId: string) => Promise<void>;
  onToggleArchiveProject: (proj: ProjectRecord) => Promise<void>;
  onDeleteProject: (projId: string) => Promise<void>;
  onExportProjectBundle: (projId: string) => Promise<void>;
  onUploadCloudFile: (payload: {
    fileName: string;
    mimeType: string;
    contentBase64?: string;
    textContent?: string;
    projectId?: string;
    category: CloudStoredFileRecord['category'];
  }) => Promise<void>;
  onDeleteCloudFile: (fileId: string) => Promise<void>;
  onDownloadSignedFile: (fileId: string) => Promise<void>;
  onOpenDeployModal: (proj: ProjectRecord) => void;
  onOpenGitHubModal: (proj: ProjectRecord) => void;
  onOpenFigmaModal: () => void;
  onSyncNow: () => Promise<void>;
}> = ({
  projects,
  cloudFiles,
  cloudActivity,
  deployments,
  cloudSaveState,
  cloudMetrics,
  onOpenProject,
  onCreateProjectClick,
  onRenameProject,
  onDuplicateProject,
  onToggleArchiveProject,
  onDeleteProject,
  onExportProjectBundle,
  onUploadCloudFile,
  onDeleteCloudFile,
  onDownloadSignedFile,
  onOpenDeployModal,
  onOpenGitHubModal,
  onOpenFigmaModal,
  onSyncNow,
}) => {
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState('');
  const [projectFilter, setProjectFilter] = useState<'all' | 'active' | 'archived'>('all');
  const [uploadCategory, setUploadCategory] = useState<CloudStoredFileRecord['category']>('asset');
  const [uploadProjectId, setUploadProjectId] = useState<string>(projects[0]?.id || '');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const activeProjects = projects.filter((p) => p.status !== 'archived');
  const archivedProjects = projects.filter((p) => p.status === 'archived');
  const recentlyEdited = [...projects]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 4);

  const visibleProjects =
    projectFilter === 'active'
      ? activeProjects
      : projectFilter === 'archived'
        ? archivedProjects
        : projects;

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const base64 = String(reader.result || '');
          await onUploadCloudFile({
            fileName: file.name,
            mimeType: file.type || 'application/octet-stream',
            contentBase64: base64,
            projectId: uploadProjectId || undefined,
            category: uploadCategory,
          });
        } catch (err) {
          setUploadError(err instanceof Error ? err.message : String(err));
        } finally {
          setUploading(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : String(err));
      setUploading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="rounded-3xl border border-[#E6DCD2] bg-gradient-to-br from-[#FBF9F5] via-white to-[#F3ECE4] p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#2B2118] text-[#FBF9F5] text-xs font-semibold">
              <Cloud className="w-3.5 h-3.5 text-[#C27835]" />
              ZYNTRA CLOUD INFRASTRUCTURE
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#2B2118] font-serif">
              ZYNTRA Cloud Dashboard & Storage Vault
            </h1>
            <p className="text-sm text-[#6E5D4F] max-w-2xl">
              Manage your cloud-persisted projects, private per-user storage buckets, signed download links, version history snapshots, and live multi-provider deployments.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onSyncNow}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E6DCD2] bg-white hover:bg-[#F3ECE4] text-xs font-semibold text-[#2B2118] transition"
            >
              <RefreshCw className={`w-4 h-4 ${cloudSaveState === 'Syncing' ? 'animate-spin text-[#C27835]' : 'text-emerald-600'}`} />
              {cloudSaveState}
            </button>
            <button
              type="button"
              onClick={onOpenFigmaModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E6DCD2] bg-white hover:bg-[#F3ECE4] text-xs font-semibold text-[#2B2118] transition"
            >
              <Layers className="w-4 h-4 text-[#C27835]" />
              Import Figma Design
            </button>
            <button
              type="button"
              onClick={onCreateProjectClick}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2B2118] hover:bg-[#3E3024] text-xs font-semibold text-[#FBF9F5] transition shadow-sm"
            >
              <Plus className="w-4 h-4 text-[#C27835]" />
              New Cloud Project
            </button>
          </div>
        </div>

        {/* Real Cloud Status Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 mt-6">
          <div className="rounded-2xl bg-white p-4 border border-[#E6DCD2]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6E5D4F]">Total / Active Projects</p>
            <p className="text-2xl font-bold text-[#2B2118] mt-1">
              {projects.length} <span className="text-sm font-normal text-emerald-700">({activeProjects.length} active)</span>
            </p>
            <p className="text-[11px] text-[#6E5D4F] mt-1">{ recentlyEdited.length } recently edited</p>
          </div>

          <div className="rounded-2xl bg-white p-4 border border-[#E6DCD2]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6E5D4F]">Stored Cloud Files</p>
            <p className="text-2xl font-bold text-[#2B2118] mt-1">{cloudFiles.length}</p>
            <p className="text-[11px] text-[#6E5D4F] mt-1">
              Usage: <strong className="text-[#2B2118]">{formatBytes(cloudMetrics.userStorageBytes)}</strong>
            </p>
          </div>

          <div className="rounded-2xl bg-white p-4 border border-[#E6DCD2]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6E5D4F]">Database Connection</p>
            <div className="flex items-center gap-1.5 mt-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span className="text-sm font-bold text-[#2B2118]">
                {cloudMetrics.databaseConnected ? 'Connected' : 'Offline'}
              </span>
            </div>
            <p className="text-[11px] text-[#6E5D4F] mt-1 truncate" title={cloudMetrics.firestoreProjectId}>
              Firestore: {cloudMetrics.firestoreProjectId}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-4 border border-[#E6DCD2]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6E5D4F]">Backup Checkpoints</p>
            <p className="text-2xl font-bold text-[#2B2118] mt-1">{cloudMetrics.backupsCount}</p>
            <p className="text-[11px] text-[#6E5D4F] mt-1">
              {cloudMetrics.lastBackupAt
                ? `Last: ${new Date(cloudMetrics.lastBackupAt).toLocaleDateString()}`
                : 'Recoverable snapshots ready'}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-4 border border-[#E6DCD2]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6E5D4F]">Live Deployments</p>
            <p className="text-2xl font-bold text-[#2B2118] mt-1">
              {deployments.filter((d) => d.status === 'live').length}
            </p>
            <p className="text-[11px] text-[#6E5D4F] mt-1">
              {deployments.length} total deployment runs
            </p>
          </div>
        </div>
      </div>

      {/* Cloud Projects Section */}
      <div className="rounded-3xl border border-[#E6DCD2] bg-white p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[#2B2118]">Cloud Projects & Version Control</h2>
            <p className="text-xs text-[#6E5D4F]">
              Every project is persisted to ZYNTRA Cloud and synchronized across devices after login.
            </p>
          </div>
          <div className="flex items-center gap-1.5 bg-[#FBF9F5] p-1 rounded-xl border border-[#E6DCD2]">
            {(['all', 'active', 'archived'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setProjectFilter(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${
                  projectFilter === tab ? 'bg-[#2B2118] text-[#FBF9F5]' : 'text-[#6E5D4F] hover:text-[#2B2118]'
                }`}
              >
                {tab} ({tab === 'all' ? projects.length : tab === 'active' ? activeProjects.length : archivedProjects.length})
              </button>
            ))}
          </div>
        </div>

        {visibleProjects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D8C8B8] bg-[#FBF9F5] p-10 text-center space-y-3">
            <Cloud className="w-10 h-10 text-[#C27835] mx-auto" />
            <h3 className="text-base font-bold text-[#2B2118]">No cloud projects in this view yet</h3>
            <p className="text-xs text-[#6E5D4F] max-w-md mx-auto">
              Create a new project from the AI Builder or import a Figma design to store and synchronize real application files in ZYNTRA Cloud.
            </p>
            <button
              type="button"
              onClick={onCreateProjectClick}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2B2118] text-[#FBF9F5] text-xs font-semibold"
            >
              <Plus className="w-4 h-4 text-[#C27835]" />
              Create First Cloud Project
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visibleProjects.map((proj) => (
              <div
                key={proj.id}
                className="rounded-2xl border border-[#E6DCD2] bg-[#FBF9F5] p-5 flex flex-col justify-between gap-4 hover:border-[#C27835]/60 transition"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">{proj.icon || '⚡'}</span>
                      <div>
                        {renamingId === proj.id ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={renameText}
                              onChange={(e) => setRenameText(e.target.value)}
                              className="px-2.5 py-1 rounded-lg border border-[#C27835] bg-white text-xs font-bold text-[#2B2118]"
                            />
                            <button
                              type="button"
                              onClick={async () => {
                                if (renameText.trim()) {
                                  await onRenameProject(proj, renameText.trim());
                                }
                                setRenamingId(null);
                              }}
                              className="px-2 py-1 rounded bg-[#2B2118] text-white text-[11px]"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setRenamingId(null)}
                              className="px-2 py-1 rounded bg-[#E6DCD2] text-[#2B2118] text-[11px]"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <h3 className="text-base font-bold text-[#2B2118]">{proj.name}</h3>
                        )}
                        <p className="text-[11px] text-[#6E5D4F]">
                          {proj.category} • {proj.version} • {proj.codeFiles?.length || 1} files • Updated{' '}
                          {new Date(proj.updatedAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-md text-[11px] font-semibold capitalize ${
                        proj.status === 'published'
                          ? 'bg-emerald-100 text-emerald-800'
                          : proj.status === 'archived'
                            ? 'bg-stone-200 text-stone-700'
                            : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {proj.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#5C4D42] line-clamp-2">{proj.description}</p>
                  {proj.githubRepo && (
                    <p className="text-[11px] text-[#6E5D4F] flex items-center gap-1">
                      <GitBranch className="w-3.5 h-3.5 text-[#C27835]" />
                      GitHub: <strong className="text-[#2B2118]">{proj.githubRepo}</strong> ({proj.githubBranch || 'main'})
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#E6DCD2]">
                  <button
                    type="button"
                    onClick={() => onOpenProject(proj)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2B2118] text-[#FBF9F5] text-xs font-semibold hover:bg-[#3E3024]"
                  >
                    <FolderOpen className="w-3.5 h-3.5 text-[#C27835]" />
                    Open Workspace
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenDeployModal(proj)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E6DCD2] bg-white text-[#2B2118] text-xs font-semibold hover:bg-[#F3ECE4]"
                  >
                    <Rocket className="w-3.5 h-3.5 text-[#C27835]" />
                    Deploy
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenGitHubModal(proj)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E6DCD2] bg-white text-[#2B2118] text-xs font-semibold hover:bg-[#F3ECE4]"
                  >
                    <GitBranch className="w-3.5 h-3.5" />
                    GitHub
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRenamingId(proj.id);
                      setRenameText(proj.name);
                    }}
                    className="px-2.5 py-1.5 rounded-lg border border-[#E6DCD2] bg-white text-[#2B2118] text-xs hover:bg-[#F3ECE4]"
                  >
                    Rename
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicateProject(proj.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E6DCD2] bg-white text-[#2B2118] text-xs hover:bg-[#F3ECE4]"
                    title="Duplicate project"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Duplicate
                  </button>
                  <button
                    type="button"
                    onClick={() => onExportProjectBundle(proj.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E6DCD2] bg-white text-[#2B2118] text-xs hover:bg-[#F3ECE4]"
                    title="Export bundle to cloud storage"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleArchiveProject(proj)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E6DCD2] bg-white text-[#6E5D4F] text-xs hover:bg-[#F3ECE4]"
                  >
                    <Archive className="w-3.5 h-3.5" />
                    {proj.status === 'archived' ? 'Restore' : 'Archive'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteProject(proj.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 bg-red-50 text-red-700 text-xs hover:bg-red-100 ml-auto"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Private Cloud File Storage Bucket & Recent Cloud Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cloud File Storage Vault (2 cols) */}
        <div className="lg:col-span-2 rounded-3xl border border-[#E6DCD2] bg-white p-6 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-[#2B2118] flex items-center gap-2">
                <HardDrive className="w-5 h-5 text-[#C27835]" />
                Private Cloud File Storage Bucket
              </h2>
              <p className="text-xs text-[#6E5D4F]">
                Owner-isolated storage with SHA-256 integrity verification and 15-minute HMAC-signed download URLs.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={uploadCategory}
                onChange={(e) => setUploadCategory(e.target.value as CloudStoredFileRecord['category'])}
                className="px-3 py-2 rounded-xl border border-[#E6DCD2] bg-[#FBF9F5] text-xs font-semibold text-[#2B2118]"
              >
                <option value="asset">Project Asset</option>
                <option value="upload">User Upload</option>
                <option value="media">Image / Media</option>
                <option value="generated-site">Generated Website File</option>
                <option value="backup">Backup Archive</option>
              </select>
              <select
                value={uploadProjectId}
                onChange={(e) => setUploadProjectId(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#E6DCD2] bg-[#FBF9F5] text-xs font-semibold text-[#2B2118]"
              >
                <option value="">Workspace Global Vault</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2B2118] text-[#FBF9F5] text-xs font-semibold cursor-pointer hover:bg-[#3E3024]">
                <Upload className="w-3.5 h-3.5 text-[#C27835]" />
                {uploading ? 'Uploading...' : 'Upload File'}
                <input type="file" className="hidden" onChange={handleFileInput} disabled={uploading} />
              </label>
            </div>
          </div>

          {uploadError && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">
              {uploadError}
            </div>
          )}

          {cloudFiles.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D8C8B8] bg-[#FBF9F5] p-8 text-center space-y-2">
              <HardDrive className="w-8 h-8 text-[#C27835] mx-auto" />
              <p className="text-sm font-bold text-[#2B2118]">Your private cloud storage bucket is empty</p>
              <p className="text-xs text-[#6E5D4F]">
                Upload project assets, images, or export project bundles to store them in your private cloud bucket.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
              {cloudFiles.map((file) => (
                <div
                  key={file.id}
                  className="rounded-2xl border border-[#E6DCD2] bg-[#FBF9F5] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-[#2B2118] truncate">{file.fileName}</span>
                      <span className="px-2 py-0.5 rounded bg-[#E6DCD2]/70 text-[10px] font-semibold uppercase text-[#2B2118]">
                        {file.category}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-semibold">
                        Private Bucket
                      </span>
                    </div>
                    <p className="text-[11px] text-[#6E5D4F]">
                      {formatBytes(file.sizeBytes)} • {file.mimeType} • Project: {file.projectName} • SHA-256:{' '}
                      <code className="font-mono">{file.checksumSha256.slice(0, 12)}…</code>
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onDownloadSignedFile(file.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#2B2118] text-[#FBF9F5] text-xs font-semibold hover:bg-[#3E3024]"
                    >
                      <Download className="w-3.5 h-3.5 text-[#C27835]" />
                      Signed Download
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteCloudFile(file.id)}
                      className="p-1.5 rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                      title="Delete from cloud bucket"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Cloud Activity Log (1 col) */}
        <div className="rounded-3xl border border-[#E6DCD2] bg-white p-6 shadow-sm space-y-4">
          <div>
            <h2 className="text-lg font-bold text-[#2B2118]">Recent Cloud Activity</h2>
            <p className="text-xs text-[#6E5D4F]">Real-time log of cloud saves, uploads, syncs, and deployments.</p>
          </div>
          <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
            {cloudActivity.length === 0 ? (
              <p className="text-xs text-[#6E5D4F]">No cloud activity recorded yet.</p>
            ) : (
              cloudActivity.slice(0, 25).map((act) => (
                <div key={act.id} className="rounded-xl border border-[#E6DCD2] bg-[#FBF9F5] p-3 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        act.status === 'success'
                          ? 'bg-emerald-100 text-emerald-800'
                          : act.status === 'failed'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {act.eventType.replace(/_/g, ' ')}
                    </span>
                    <span className="text-[10px] text-[#6E5D4F]">
                      {new Date(act.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="font-semibold text-[#2B2118]">{act.summary}</p>
                  {act.details && <p className="text-[11px] text-[#6E5D4F] line-clamp-2">{act.details}</p>}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// SECTION 30: FIGMA DESIGN IMPORT MODAL
// ============================================================================
export const FigmaImportModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  activeProjectId?: string;
  onConvertedProject: (proj: ProjectRecord, report: AiBuildExplanationReport) => void;
}> = ({ isOpen, onClose, activeProjectId, onConvertedProject }) => {
  const [figmaUrl, setFigmaUrl] = useState('');
  const [personalAccessToken, setPersonalAccessToken] = useState('');
  const [designTitle, setDesignTitle] = useState('');
  const [importMode, setImportMode] = useState<'exact' | 'responsive' | 'functional'>('responsive');
  const [customInstructions, setCustomInstructions] = useState('');
  const [imageBase64, setImageBase64] = useState<string>('');
  const [imageMimeType, setImageMimeType] = useState<string>('');
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [inspecting, setInspecting] = useState(false);
  const [converting, setConverting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [inspectedData, setInspectedData] = useState<{
    verifiedViaFigmaApi: boolean;
    fileKey: string;
    designTitle: string;
    extractedTokens: {
      colors: string[];
      fonts: string[];
      components: string[];
      frames: string[];
    };
  } | null>(null);
  const [convertedResult, setConvertedResult] = useState<{
    project: ProjectRecord;
    buildReport: AiBuildExplanationReport;
  } | null>(null);

  if (!isOpen) return null;

  const handleFrameFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFileName(file.name);
    if (!designTitle) {
      setDesignTitle(file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '));
    }
    const reader = new FileReader();
    reader.onload = () => {
      setImageBase64(String(reader.result || ''));
      setImageMimeType(file.type || 'image/png');
    };
    reader.readAsDataURL(file);
  };

  const handleInspectDesign = async () => {
    setError(null);
    setInspecting(true);
    try {
      const res = await fetch('/api/figma/inspect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          figmaUrl,
          personalAccessToken,
          designTitle: designTitle || uploadedFileName || 'Figma Design',
          uploadedFramesSummary: uploadedFileName ? `Uploaded Frame: ${uploadedFileName}` : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not inspect Figma design.');
        return;
      }
      setInspectedData(data);
      if (data.designTitle && !designTitle) {
        setDesignTitle(data.designTitle);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setInspecting(false);
    }
  };

  const handleConvertDesign = async () => {
    setError(null);
    setConverting(true);
    try {
      const res = await fetch('/api/figma/convert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          designTitle: designTitle || inspectedData?.designTitle || 'Figma Imported App',
          figmaUrl,
          fileKey: inspectedData?.fileKey,
          importMode,
          extractedTokens: inspectedData?.extractedTokens,
          customInstructions,
          imageBase64: imageBase64 || undefined,
          imageMimeType: imageMimeType || undefined,
          projectId: activeProjectId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Figma design conversion failed.');
        return;
      }
      setConvertedResult({ project: data.project, buildReport: data.buildReport });
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setConverting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-4xl rounded-3xl border border-[#E6DCD2] bg-[#FBF9F5] p-6 sm:p-8 shadow-2xl space-y-6 max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 border-b border-[#E6DCD2] pb-4">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-2xl bg-[#2B2118] text-[#FBF9F5] flex items-center justify-center text-lg">
              🎨
            </span>
            <div>
              <h2 className="text-xl font-bold text-[#2B2118] font-serif">
                Figma Design-to-Code Importer
              </h2>
              <p className="text-xs text-[#6E5D4F]">
                Inspect live Figma files via REST API or uploaded Figma frames, extract design tokens, and convert into working ZYNTRA code.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl border border-[#E6DCD2] bg-white text-[#2B2118] hover:bg-[#F3ECE4]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="rounded-2xl bg-red-50 border border-red-200 p-4 text-xs text-red-700 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {!convertedResult ? (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#2B2118]">Figma File / Frame URL</label>
                <input
                  type="url"
                  value={figmaUrl}
                  onChange={(e) => setFigmaUrl(e.target.value)}
                  placeholder="https://www.figma.com/design/abc123XYZ/My-Design?node-id=0-1"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DCD2] bg-white text-xs text-[#2B2118]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#2B2118]">
                  Figma Personal Access Token (Optional if already saved)
                </label>
                <input
                  type="password"
                  value={personalAccessToken}
                  onChange={(e) => setPersonalAccessToken(e.target.value)}
                  placeholder="figd_xxxxxxxxxxxxxxxxxxxx"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DCD2] bg-white text-xs text-[#2B2118]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#2B2118]">Application / Frame Title</label>
                <input
                  type="text"
                  value={designTitle}
                  onChange={(e) => setDesignTitle(e.target.value)}
                  placeholder="e.g. Velvet Artisan Bakery Storefront"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DCD2] bg-white text-xs text-[#2B2118]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#2B2118]">
                  Or Upload Exported Figma Frame Screenshot / Asset
                </label>
                <label className="flex items-center justify-between px-3.5 py-2 rounded-xl border border-dashed border-[#C27835] bg-white text-xs text-[#2B2118] cursor-pointer hover:bg-[#F3ECE4]">
                  <span className="truncate">
                    {uploadedFileName || 'Choose PNG / JPG / SVG Figma Frame export...'}
                  </span>
                  <Upload className="w-4 h-4 text-[#C27835] shrink-0" />
                  <input type="file" accept="image/*" className="hidden" onChange={handleFrameFileUpload} />
                </label>
              </div>
            </div>

            {/* 3 Import Modes */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-[#2B2118]">Select Figma Conversion Mode</label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {[
                  {
                    id: 'exact' as const,
                    title: 'Mode 1 — Exact Design',
                    desc: 'Match the Figma frame layout, spacing, and typography as closely as possible.',
                  },
                  {
                    id: 'responsive' as const,
                    title: 'Mode 2 — Responsive App',
                    desc: 'Convert the Figma design into a responsive desktop, tablet, and mobile layout.',
                  },
                  {
                    id: 'functional' as const,
                    title: 'Mode 3 — Design + Functional App',
                    desc: 'Convert the design AND wire working navigation, forms, state, and backend hooks.',
                  },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setImportMode(m.id)}
                    className={`text-left p-3.5 rounded-2xl border transition ${
                      importMode === m.id
                        ? 'border-[#C27835] bg-[#2B2118] text-[#FBF9F5]'
                        : 'border-[#E6DCD2] bg-white text-[#2B2118] hover:bg-[#F3ECE4]'
                    }`}
                  >
                    <p className="text-xs font-bold">{m.title}</p>
                    <p className={`text-[11px] mt-1 ${importMode === m.id ? 'text-[#E6DCD2]' : 'text-[#6E5D4F]'}`}>
                      {m.desc}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#2B2118]">Additional Conversion Instructions</label>
              <textarea
                rows={2}
                value={customInstructions}
                onChange={(e) => setCustomInstructions(e.target.value)}
                placeholder="Specify any interactive flows, checkout modals, or database bindings you want wired into the design..."
                className="w-full px-3.5 py-2 rounded-xl border border-[#E6DCD2] bg-white text-xs text-[#2B2118]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleInspectDesign}
                disabled={inspecting}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E6DCD2] bg-white text-xs font-bold text-[#2B2118] hover:bg-[#F3ECE4]"
              >
                <Search className="w-4 h-4 text-[#C27835]" />
                {inspecting ? 'Inspecting Figma Structure...' : '1. Inspect Frames & Extract Tokens'}
              </button>

              <button
                type="button"
                onClick={handleConvertDesign}
                disabled={converting}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2B2118] text-xs font-bold text-[#FBF9F5] hover:bg-[#3E3024]"
              >
                <Sparkles className="w-4 h-4 text-[#C27835]" />
                {converting ? 'Converting Design to Code...' : '2. Convert Figma Design to Working App'}
              </button>
            </div>

            {inspectedData && (
              <div className="rounded-2xl border border-[#E6DCD2] bg-white p-4 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#2B2118]">
                    Extracted Design Specification: {inspectedData.designTitle}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[11px] font-semibold">
                    {inspectedData.verifiedViaFigmaApi ? 'Verified via Live Figma REST API' : 'Frame Asset Inspected'}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <p className="font-semibold text-[#6E5D4F]">Frames & Pages:</p>
                    <p className="text-[#2B2118]">{inspectedData.extractedTokens.frames.join(' • ')}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#6E5D4F]">Detected Components:</p>
                    <p className="text-[#2B2118]">{inspectedData.extractedTokens.components.join(' • ')}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#6E5D4F]">Color Variables:</p>
                    <p className="text-[#2B2118]">{inspectedData.extractedTokens.colors.join(' • ')}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#6E5D4F]">Typography:</p>
                    <p className="text-[#2B2118]">{inspectedData.extractedTokens.fonts.join(' • ')}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            {/* Comparison Preview & AI Explanation Report */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-[#E6DCD2] bg-white p-4 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#6E5D4F]">
                  Source Figma Reference
                </p>
                {imageBase64 ? (
                  <img
                    src={imageBase64}
                    alt="Source Figma Frame"
                    className="w-full h-64 object-contain rounded-xl border border-[#E6DCD2] bg-[#FBF9F5]"
                  />
                ) : (
                  <div className="h-64 rounded-xl border border-[#E6DCD2] bg-[#FBF9F5] p-4 flex flex-col justify-center items-center text-center">
                    <p className="text-sm font-bold text-[#2B2118]">{convertedResult.project.name}</p>
                    <p className="text-xs text-[#6E5D4F] mt-1">
                      {figmaUrl || 'Converted from extracted Figma frame tokens & auto-layout hierarchy'}
                    </p>
                  </div>
                )}
              </div>
              <div className="rounded-2xl border border-[#E6DCD2] bg-white p-4 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  Generated Live Application Preview
                </p>
                <iframe
                  title="Converted Figma Preview"
                  srcDoc={convertedResult.project.htmlContent}
                  className="w-full h-64 rounded-xl border border-[#E6DCD2] bg-white"
                  sandbox="allow-scripts"
                />
              </div>
            </div>

            <AiBuildExplanationPanel report={convertedResult.buildReport} compact />

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConvertedResult(null)}
                className="px-4 py-2 rounded-xl border border-[#E6DCD2] bg-white text-xs font-semibold text-[#2B2118]"
              >
                Back to Import Settings
              </button>
              <button
                type="button"
                onClick={() => {
                  onConvertedProject(convertedResult.project, convertedResult.buildReport);
                  onClose();
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2B2118] text-xs font-bold text-[#FBF9F5] hover:bg-[#3E3024]"
              >
                <Check className="w-4 h-4 text-emerald-400" />
                Apply & Open in Creation Workspace
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// SECTION 31: REAL GITHUB INTEGRATION MODAL
// ============================================================================
export const GitHubIntegrationModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  project: ProjectRecord | null;
  onProjectUpdated: (proj: ProjectRecord, report?: AiBuildExplanationReport) => void;
}> = ({ isOpen, onClose, project, onProjectUpdated }) => {
  const [ghStatus, setGhStatus] = useState<{
    connected: boolean;
    username?: string;
    name?: string;
    profileUrl?: string;
    error?: string;
  }>({ connected: false });
  const [patInput, setPatInput] = useState('');
  const [repos, setRepos] = useState<
    Array<{ id: number; name: string; fullName: string; private: boolean; htmlUrl: string; defaultBranch: string }>
  >([]);
  const [selectedRepo, setSelectedRepo] = useState(project?.githubRepo || '');
  const [branch, setBranch] = useState(project?.githubBranch || 'main');
  const [commitMessage, setCommitMessage] = useState(
    project ? `Sync ${project.name} (${project.version}) from ZYNTRA` : 'Initial commit from ZYNTRA'
  );
  const [newRepoName, setNewRepoName] = useState('');
  const [newRepoPrivate, setNewRepoPrivate] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [latestReport, setLatestReport] = useState<AiBuildExplanationReport | null>(null);

  const loadGitHubStatusAndRepos = async () => {
    try {
      const stRes = await fetch('/api/github/status');
      const stData = await stRes.json();
      setGhStatus(stData);
      if (stData.connected) {
        const rpRes = await fetch('/api/github/repos');
        if (rpRes.ok) {
          const rpData = await rpRes.json();
          setRepos(rpData.repos || []);
          if (!selectedRepo && rpData.repos?.[0]?.fullName) {
            setSelectedRepo(project?.githubRepo || rpData.repos[0].fullName);
          }
        }
      }
    } catch {
      // ignore initial status error
    }
  };

  useEffect(() => {
    if (isOpen) {
      setSelectedRepo(project?.githubRepo || '');
      setBranch(project?.githubBranch || 'main');
      setCommitMessage(
        project ? `Sync ${project.name} (${project.version}) from ZYNTRA` : 'Sync project from ZYNTRA'
      );
      loadGitHubStatusAndRepos();
    }
  }, [isOpen, project?.id]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS' && event.data?.provider === 'github') {
        loadGitHubStatusAndRepos();
        setFeedback({ type: 'success', text: 'GitHub OAuth completed and verified!' });
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  if (!isOpen) return null;

  const handleConnectPat = async () => {
    setFeedback(null);
    setBusy(true);
    try {
      const res = await fetch('/api/github/connect-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessToken: patInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Failed to connect GitHub token.' });
        return;
      }
      setPatInput('');
      setFeedback({ type: 'success', text: `Connected to GitHub as @${data.username}!` });
      await loadGitHubStatusAndRepos();
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof Error ? err.message : String(err) });
    } finally {
      setBusy(false);
    }
  };

  const handleOAuthPopup = async () => {
    setFeedback(null);
    try {
      const res = await fetch('/api/oauth/github/url');
      const data = await res.json();
      if (!res.ok || !data.url) {
        setFeedback({
          type: 'error',
          text: data.error || 'GitHub OAuth Client ID is not configured. Use a Personal Access Token below.',
        });
        return;
      }
      window.open(data.url, 'zyntra_github_oauth', 'width=620,height=720');
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof Error ? err.message : String(err) });
    }
  };

  const handleDisconnect = async () => {
    setBusy(true);
    try {
      await fetch('/api/github/disconnect', { method: 'POST' });
      setGhStatus({ connected: false });
      setRepos([]);
      setFeedback({ type: 'success', text: 'Disconnected GitHub account and cleared encrypted token.' });
    } finally {
      setBusy(false);
    }
  };

  const handleCreateRepo = async () => {
    if (!newRepoName.trim()) return;
    setFeedback(null);
    setBusy(true);
    try {
      const res = await fetch('/api/github/repos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newRepoName.trim(),
          description: project?.description || 'Created with ZYNTRA Cloud Platform',
          isPrivate: newRepoPrivate,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Could not create GitHub repository.' });
        return;
      }
      setNewRepoName('');
      setSelectedRepo(data.repo.fullName);
      setBranch(data.repo.defaultBranch || 'main');
      setFeedback({ type: 'success', text: `Created repository ${data.repo.fullName}!` });
      await loadGitHubStatusAndRepos();
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof Error ? err.message : String(err) });
    } finally {
      setBusy(false);
    }
  };

  const handlePushToGitHub = async () => {
    if (!project) return;
    setFeedback(null);
    setBusy(true);
    try {
      const res = await fetch('/api/github/push', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: project.id,
          repoFullName: selectedRepo,
          branch,
          commitMessage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'GitHub push failed.' });
        return;
      }
      setFeedback({
        type: 'success',
        text: `Pushed ${data.pushedFiles.length} files to ${selectedRepo}@${branch}!`,
      });
      if (data.buildReport) setLatestReport(data.buildReport);
      if (data.project) onProjectUpdated(data.project, data.buildReport);
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof Error ? err.message : String(err) });
    } finally {
      setBusy(false);
    }
  };

  const handlePullFromGitHub = async () => {
    if (!selectedRepo) return;
    setFeedback(null);
    setBusy(true);
    try {
      const res = await fetch('/api/github/pull', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          repoFullName: selectedRepo,
          branch,
          projectId: project?.id,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'GitHub pull failed.' });
        return;
      }
      setFeedback({
        type: 'success',
        text: `Imported ${data.importedFilesCount} file(s) from ${selectedRepo}@${branch}!`,
      });
      if (data.project) onProjectUpdated(data.project);
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof Error ? err.message : String(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-3xl rounded-3xl border border-[#E6DCD2] bg-[#FBF9F5] p-6 sm:p-8 shadow-2xl space-y-6 max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 border-b border-[#E6DCD2] pb-4">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-2xl bg-[#2B2118] text-[#FBF9F5] flex items-center justify-center text-lg">
              🐙
            </span>
            <div>
              <h2 className="text-xl font-bold text-[#2B2118] font-serif">
                GitHub Source Control & Repository Sync
              </h2>
              <p className="text-xs text-[#6E5D4F]">
                Connect your GitHub account, create or link repositories, manage branches, and commit real project files.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl border border-[#E6DCD2] bg-white text-[#2B2118] hover:bg-[#F3ECE4]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {feedback && (
          <div
            className={`rounded-2xl p-3.5 text-xs border flex items-start gap-2 ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Connection Banner */}
        <div className="rounded-2xl border border-[#E6DCD2] bg-white p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className={`w-2.5 h-2.5 rounded-full ${ghStatus.connected ? 'bg-emerald-500' : 'bg-amber-500'}`}
              />
              <span className="text-xs font-bold text-[#2B2118]">
                {ghStatus.connected
                  ? `Connected to GitHub as @${ghStatus.username}`
                  : 'GitHub Account Not Connected'}
              </span>
            </div>
            {ghStatus.connected && (
              <button
                type="button"
                onClick={handleDisconnect}
                disabled={busy}
                className="px-3 py-1 rounded-lg border border-red-200 bg-red-50 text-red-700 text-xs font-semibold hover:bg-red-100"
              >
                Disconnect GitHub
              </button>
            )}
          </div>

          {!ghStatus.connected && (
            <div className="space-y-3 pt-2 border-t border-[#E6DCD2]">
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="password"
                  value={patInput}
                  onChange={(e) => setPatInput(e.target.value)}
                  placeholder="Paste GitHub Personal Access Token (ghp_... or github_pat_...)"
                  className="flex-1 px-3.5 py-2 rounded-xl border border-[#E6DCD2] bg-[#FBF9F5] text-xs text-[#2B2118]"
                />
                <button
                  type="button"
                  onClick={handleConnectPat}
                  disabled={busy || !patInput.trim()}
                  className="px-4 py-2 rounded-xl bg-[#2B2118] text-[#FBF9F5] text-xs font-bold hover:bg-[#3E3024] disabled:opacity-50"
                >
                  Connect with Token
                </button>
                <button
                  type="button"
                  onClick={handleOAuthPopup}
                  className="px-4 py-2 rounded-xl border border-[#E6DCD2] bg-[#FBF9F5] text-[#2B2118] text-xs font-bold hover:bg-[#F3ECE4]"
                >
                  OAuth Popup
                </button>
              </div>
              <p className="text-[11px] text-[#6E5D4F]">
                Tokens are encrypted server-side with AES-256-GCM and verified against{' '}
                <code className="font-mono">https://api.github.com/user</code>.
              </p>
            </div>
          )}
        </div>

        {/* Repository & Branch Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-[#E6DCD2] bg-white p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#6E5D4F]">
              Select or Enter Repository
            </h3>
            {repos.length > 0 ? (
              <select
                value={selectedRepo}
                onChange={(e) => setSelectedRepo(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E6DCD2] bg-[#FBF9F5] text-xs font-semibold text-[#2B2118]"
              >
                <option value="">-- Choose Repository --</option>
                {repos.map((r) => (
                  <option key={r.id} value={r.fullName}>
                    {r.fullName} ({r.private ? 'Private' : 'Public'})
                  </option>
                ))}
              </select>
            ) : null}
            <input
              type="text"
              value={selectedRepo}
              onChange={(e) => setSelectedRepo(e.target.value)}
              placeholder="owner/repository-name"
              className="w-full px-3 py-2 rounded-xl border border-[#E6DCD2] bg-[#FBF9F5] text-xs text-[#2B2118]"
            />
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#6E5D4F]">Target Branch</label>
              <input
                type="text"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                placeholder="main"
                className="w-full px-3 py-2 rounded-xl border border-[#E6DCD2] bg-[#FBF9F5] text-xs text-[#2B2118]"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#E6DCD2] bg-white p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#6E5D4F]">
              Create New GitHub Repository
            </h3>
            <input
              type="text"
              value={newRepoName}
              onChange={(e) => setNewRepoName(e.target.value)}
              placeholder="new-zyntra-repo"
              className="w-full px-3 py-2 rounded-xl border border-[#E6DCD2] bg-[#FBF9F5] text-xs text-[#2B2118]"
            />
            <label className="flex items-center gap-2 text-xs text-[#2B2118]">
              <input
                type="checkbox"
                checked={newRepoPrivate}
                onChange={(e) => setNewRepoPrivate(e.target.checked)}
              />
              Create as Private Repository
            </label>
            <button
              type="button"
              onClick={handleCreateRepo}
              disabled={busy || !ghStatus.connected || !newRepoName.trim()}
              className="w-full py-2 rounded-xl bg-[#2B2118] text-[#FBF9F5] text-xs font-bold hover:bg-[#3E3024] disabled:opacity-50"
            >
              + Create Repository on GitHub
            </button>
          </div>
        </div>

        {/* Commit & Push / Pull Section */}
        <div className="rounded-2xl border border-[#E6DCD2] bg-white p-4 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#6E5D4F]">
            Commit & Synchronize Project Files
          </h3>
          <input
            type="text"
            value={commitMessage}
            onChange={(e) => setCommitMessage(e.target.value)}
            placeholder="Commit message..."
            className="w-full px-3.5 py-2 rounded-xl border border-[#E6DCD2] bg-[#FBF9F5] text-xs text-[#2B2118]"
          />
          <div className="flex flex-wrap items-center gap-3">
            {project && (
              <button
                type="button"
                onClick={handlePushToGitHub}
                disabled={busy || !selectedRepo}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2B2118] text-[#FBF9F5] text-xs font-bold hover:bg-[#3E3024] disabled:opacity-50"
              >
                <Upload className="w-4 h-4 text-[#C27835]" />
                {busy ? 'Pushing to GitHub...' : `Commit & Push "${project.name}"`}
              </button>
            )}
            <button
              type="button"
              onClick={handlePullFromGitHub}
              disabled={busy || !selectedRepo}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E6DCD2] bg-[#FBF9F5] text-[#2B2118] text-xs font-bold hover:bg-[#F3ECE4] disabled:opacity-50"
            >
              <Download className="w-4 h-4 text-[#C27835]" />
              Pull / Import from Repository
            </button>
          </div>
        </div>

        {latestReport && <AiBuildExplanationPanel report={latestReport} compact />}
      </div>
    </div>
  );
};

// ============================================================================
// SECTION 32: REAL DEPLOYMENT PROVIDERS MODAL
// ============================================================================
export const DeploymentCenterModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  project: ProjectRecord | null;
  deployments: DeploymentRecord[];
  onDeploySuccess: (dep: DeploymentRecord, updatedProject: ProjectRecord) => void;
  onRollback: (depId: string) => Promise<void>;
}> = ({ isOpen, onClose, project, deployments, onDeploySuccess, onRollback }) => {
  const [provider, setProvider] = useState<DeploymentRecord['provider']>('zyntra_cloud');
  const [environment, setEnvironment] = useState<'production' | 'preview'>('production');
  const [versionTag, setVersionTag] = useState(project?.version || 'v1.0');
  const [envKey, setEnvKey] = useState('');
  const [envVal, setEnvVal] = useState('');
  const [envVars, setEnvVars] = useState<Record<string, string>>({});
  const [deploying, setDeploying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeDeployment, setActiveDeployment] = useState<DeploymentRecord | null>(null);

  useEffect(() => {
    if (project) {
      setVersionTag(project.version || 'v1.0');
    }
  }, [project?.id, project?.version]);

  if (!isOpen || !project) return null;

  const projectDeployments = deployments.filter((d) => d.projectId === project.id);

  const handleDeploy = async () => {
    setError(null);
    setDeploying(true);
    try {
      const res = await fetch('/api/deployments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: project.id,
          provider,
          environment,
          versionTag,
          envVars,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Deployment failed.');
        if (data.deployment) setActiveDeployment(data.deployment);
        return;
      }
      setActiveDeployment(data.deployment);
      onDeploySuccess(data.deployment, data.project);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setDeploying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-4xl rounded-3xl border border-[#E6DCD2] bg-[#FBF9F5] p-6 sm:p-8 shadow-2xl space-y-6 max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 border-b border-[#E6DCD2] pb-4">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-2xl bg-[#2B2118] text-[#FBF9F5] flex items-center justify-center">
              <Rocket className="w-5 h-5 text-[#C27835]" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-[#2B2118] font-serif">
                Cloud Deployment Center — {project.name}
              </h2>
              <p className="text-xs text-[#6E5D4F]">
                Deploy to ZYNTRA Cloud Instant Hosting, Vercel, or Netlify with real build verification and rollback support.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl border border-[#E6DCD2] bg-white text-[#2B2118] hover:bg-[#F3ECE4]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="rounded-2xl bg-red-50 border border-red-200 p-4 text-xs text-red-700 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Provider Selection */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            {
              id: 'zyntra_cloud' as const,
              name: 'ZYNTRA Cloud Hosting',
              badge: 'Instant • Zero-Config',
              desc: 'Serves live at /hosted/' + project.id,
            },
            {
              id: 'vercel' as const,
              name: 'Vercel Edge Network',
              badge: 'REST API v13',
              desc: 'Deploys via connected Vercel token',
            },
            {
              id: 'netlify' as const,
              name: 'Netlify Sites',
              badge: 'Atomic Digest API',
              desc: 'Deploys via connected Netlify token',
            },
          ].map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setProvider(p.id)}
              className={`text-left p-4 rounded-2xl border transition ${
                provider === p.id
                  ? 'border-[#C27835] bg-[#2B2118] text-[#FBF9F5]'
                  : 'border-[#E6DCD2] bg-white text-[#2B2118] hover:bg-[#F3ECE4]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">{p.name}</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-[#C27835]/20 text-[#C27835] font-semibold">
                  {p.badge}
                </span>
              </div>
              <p className={`text-[11px] mt-1 ${provider === p.id ? 'text-[#E6DCD2]' : 'text-[#6E5D4F]'}`}>
                {p.desc}
              </p>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-[#E6DCD2] bg-white p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#6E5D4F]">
              Release Target & Version
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={environment}
                onChange={(e) => setEnvironment(e.target.value as 'production' | 'preview')}
                className="px-3 py-2 rounded-xl border border-[#E6DCD2] bg-[#FBF9F5] text-xs font-semibold text-[#2B2118]"
              >
                <option value="production">Production</option>
                <option value="preview">Preview / Staging</option>
              </select>
              <input
                type="text"
                value={versionTag}
                onChange={(e) => setVersionTag(e.target.value)}
                placeholder="v1.0"
                className="px-3 py-2 rounded-xl border border-[#E6DCD2] bg-[#FBF9F5] text-xs font-semibold text-[#2B2118]"
              />
            </div>
            <button
              type="button"
              onClick={handleDeploy}
              disabled={deploying}
              className="w-full py-2.5 rounded-xl bg-[#2B2118] text-[#FBF9F5] text-xs font-bold hover:bg-[#3E3024] flex items-center justify-center gap-2"
            >
              <Rocket className="w-4 h-4 text-[#C27835]" />
              {deploying ? 'Running Build & Deploying...' : `Deploy Now to ${provider.replace('_', ' ').toUpperCase()}`}
            </button>
          </div>

          {/* Environment Variables */}
          <div className="rounded-2xl border border-[#E6DCD2] bg-white p-4 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#6E5D4F]">
              Deployment Environment Variables
            </h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={envKey}
                onChange={(e) => setEnvKey(e.target.value)}
                placeholder="KEY_NAME"
                className="w-1/2 px-2.5 py-1.5 rounded-lg border border-[#E6DCD2] bg-[#FBF9F5] text-xs font-mono"
              />
              <input
                type="password"
                value={envVal}
                onChange={(e) => setEnvVal(e.target.value)}
                placeholder="Secret value"
                className="w-1/2 px-2.5 py-1.5 rounded-lg border border-[#E6DCD2] bg-[#FBF9F5] text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  if (envKey.trim()) {
                    setEnvVars((prev) => ({ ...prev, [envKey.trim()]: envVal }));
                    setEnvKey('');
                    setEnvVal('');
                  }
                }}
                className="px-3 py-1.5 rounded-lg bg-[#2B2118] text-white text-xs font-bold"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {Object.keys(envVars).map((k) => (
                <span
                  key={k}
                  className="px-2 py-0.5 rounded bg-[#F3ECE4] text-[11px] font-mono text-[#2B2118] flex items-center gap-1"
                >
                  {k}=••••
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Active Build Logs */}
        {activeDeployment && (
          <div className="rounded-2xl bg-[#2B2118] text-[#FBF9F5] p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold flex items-center gap-1.5 text-[#C27835]">
                <Terminal className="w-4 h-4" />
                Deployment Build & Verification Output ({activeDeployment.status.toUpperCase()})
              </span>
              {activeDeployment.liveUrl && (
                <a
                  href={activeDeployment.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500"
                >
                  Open Verified Live URL
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
            <pre className="text-[11px] font-mono text-[#E6DCD2] whitespace-pre-wrap max-h-40 overflow-y-auto">
              {activeDeployment.buildLogs.join('\n')}
            </pre>
          </div>
        )}

        {/* Deployment History & Rollback */}
        <div className="rounded-2xl border border-[#E6DCD2] bg-white p-4 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#6E5D4F]">
            Project Deployment History ({projectDeployments.length})
          </h3>
          {projectDeployments.length === 0 ? (
            <p className="text-xs text-[#6E5D4F]">No deployments recorded for this project yet.</p>
          ) : (
            <div className="space-y-2 max-h-52 overflow-y-auto">
              {projectDeployments.map((dep) => (
                <div
                  key={dep.id}
                  className="rounded-xl border border-[#E6DCD2] bg-[#FBF9F5] p-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#2B2118]">{dep.versionTag}</span>
                      <span className="px-2 py-0.5 rounded bg-[#E6DCD2] text-[10px] font-semibold uppercase">
                        {dep.provider.replace('_', ' ')}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          dep.status === 'live'
                            ? 'bg-emerald-100 text-emerald-800'
                            : dep.status === 'failed'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {dep.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#6E5D4F] mt-0.5">
                      {new Date(dep.createdAt).toLocaleString()} {dep.liveUrl ? `• ${dep.liveUrl}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {dep.liveUrl && (
                      <a
                        href={dep.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#2B2118] text-white text-[11px] font-semibold"
                      >
                        Visit
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => onRollback(dep.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#E6DCD2] bg-white text-[#2B2118] text-[11px] font-semibold hover:bg-[#F3ECE4]"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Rollback
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// SECTIONS 33 & 34: ZYNTRA 10-CATEGORY INTEGRATION MARKETPLACE VIEW
// ============================================================================
const ALL_CATEGORIES: IntegrationCategoryName[] = [
  'Database and Backend',
  'Authentication',
  'Payment Gateways',
  'AI and Automation',
  'Version Control and Code',
  'Design and Product Tools',
  'Communication and Email',
  'Storage and Media',
  'Analytics and Monitoring',
  'Deployment and Hosting',
];

export const IntegrationsMarketplaceView: React.FC<{
  integrations: IntegrationConnectorRecord[];
  onRefreshIntegrations: () => Promise<void>;
  onOpenGitHubModal: () => void;
  onOpenFigmaModal: () => void;
}> = ({ integrations, onRefreshIntegrations, onOpenGitHubModal, onOpenFigmaModal }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeConnector, setActiveConnector] = useState<IntegrationConnectorRecord | null>(null);
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [modeInput, setModeInput] = useState<'live' | 'test'>('live');
  const [busy, setBusy] = useState(false);
  const [testResultBanner, setTestResultBanner] = useState<{
    passed: boolean;
    message: string;
  } | null>(null);

  const filteredConnectors = integrations.filter((item) => {
    const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  const openConnectorSetup = (conn: IntegrationConnectorRecord) => {
    setActiveConnector(conn);
    setFormValues({ ...conn.configuredSummary });
    setModeInput(conn.mode || 'live');
    setTestResultBanner(null);
  };

  const handleSaveAndConnect = async () => {
    if (!activeConnector) return;
    setBusy(true);
    setTestResultBanner(null);
    try {
      const res = await fetch(`/api/integrations/${activeConnector.providerId}/connect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields: formValues, mode: modeInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setTestResultBanner({
          passed: false,
          message: data.error || 'Connection verification failed.',
        });
      } else {
        setTestResultBanner({
          passed: true,
          message: data.verification?.message || 'Integration connected and verified!',
        });
        setActiveConnector(data.connector);
      }
      await onRefreshIntegrations();
    } catch (err) {
      setTestResultBanner({
        passed: false,
        message: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setBusy(false);
    }
  };

  const handleTestExistingConnection = async () => {
    if (!activeConnector) return;
    setBusy(true);
    setTestResultBanner(null);
    try {
      const res = await fetch(`/api/integrations/${activeConnector.providerId}/test`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields: formValues }),
      });
      const data = await res.json();
      setTestResultBanner({
        passed: res.ok,
        message: data.verification?.message || data.error || 'Test completed.',
      });
      if (data.connector) setActiveConnector(data.connector);
      await onRefreshIntegrations();
    } catch (err) {
      setTestResultBanner({
        passed: false,
        message: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setBusy(false);
    }
  };

  const handleDisconnect = async () => {
    if (!activeConnector) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/integrations/${activeConnector.providerId}/disconnect`, {
        method: 'POST',
      });
      const data = await res.json();
      if (res.ok && data.connector) {
        setActiveConnector(data.connector);
        setFormValues({});
        setTestResultBanner({ passed: true, message: 'Integration disconnected and credentials removed from vault.' });
        await onRefreshIntegrations();
      } else if (data.error) {
        setTestResultBanner({ passed: false, message: data.error });
      }
    } finally {
      setBusy(false);
    }
  };

  const renderIntegrationProviderLogo = (providerId: string) => {
    switch (providerId) {
      case 'firebase_cloud':
        return (
          <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none">
            <path d="M5.8 24.6L9.5 3.9c.15-.8 1.2-.98 1.6-.27l3.9 7.15L5.8 24.6z" fill="#FFA000" />
            <path d="M5.8 24.6l9.2-13.8 3.6 6.8L5.8 24.6z" fill="#F57C00" />
            <path d="M26.2 24.6L22.6 8.3c-.18-.8-1.22-.95-1.62-.24L5.8 24.6l8.9 5c.8.45 1.8.45 2.6 0l8.9-5z" fill="#FFCA28" />
          </svg>
        );
      case 'supabase':
        return (
          <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none">
            <path d="M17.9 28.5c-.75.94-2.27.42-2.29-.78l-.26-10.9h9.8c1.38 0 2.15 1.59 1.28 2.66l-8.53 9.02z" fill="#249361" />
            <path d="M14.1 3.5c.75-.94 2.27-.42 2.29.78l.15 10.9H6.85c-1.38 0-2.15-1.59-1.28-2.66L14.1 3.5z" fill="#3ECF8E" />
          </svg>
        );
      case 'postgresql':
        return (
          <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none">
            <circle cx="16" cy="16" r="13" fill="#336791" />
            <path d="M11 11.5c0-2.5 2.2-4.5 5-4.5s5 2 5 4.5v5.5c0 2.8-2.2 5-5 5s-5-2.2-5-5v-5.5z" stroke="#FFF" strokeWidth="2" />
            <path d="M16 22v4.5M12.5 14h2M17.5 14h2" stroke="#FFF" strokeWidth="2" strokeLinecap="round" />
          </svg>
        );
      case 'mongodb_atlas':
        return (
          <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none">
            <path d="M16 3c-4.5 5.2-7 9.6-7 14.2 0 4.6 3.1 8.3 7 9.8 3.9-1.5 7-5.2 7-9.8C23 12.6 20.5 8.2 16 3z" fill="#00ED64" />
            <path d="M16 7v21.5" stroke="#00684A" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        );
      case 'google_signin':
        return (
          <svg viewBox="0 0 24 24" className="w-6 h-6">
            <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z" />
            <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z" />
            <path fill="#FBBC05" d="M5.3 14.8c-.2-.8-.4-1.8-.4-2.8s.2-2 .4-2.8L1.6 6.4C.6 8.4 0 10.6 0 12s.6 3.6 1.6 5.6l3.7-2.8z" />
            <path fill="#34A853" d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 20.4 7.4 23 12 23z" />
          </svg>
        );
      case 'github':
      case 'github_oauth':
        return (
          <svg viewBox="0 0 24 24" className="w-6 h-6" fill="#181717">
            <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
          </svg>
        );
      case 'razorpay':
        return (
          <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none">
            <path d="M12.3 11.4l-4.8 15.6h6.4l3.3-10.7 5.2-4.9h-10.1z" fill="#072654" />
            <path d="M21.8 4L10.6 18.2h6.8L21.8 4z" fill="#3395FF" />
          </svg>
        );
      case 'stripe':
        return (
          <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none">
            <rect width="32" height="32" rx="7" fill="#635BFF" />
            <path d="M14.9 12.4c0-.9.7-1.3 1.9-1.3 1.7 0 3.8.5 5.5 1.4V7.6c-1.8-.7-3.7-1-5.5-1-4.5 0-7.5 2.3-7.5 6.2 0 6 8.3 5 8.3 7.6 0 1-.9 1.4-2.2 1.4-1.9 0-4.3-.8-6.2-1.8v5c2.1.9 4.2 1.3 6.2 1.3 4.6 0 7.8-2.3 7.8-6.2-.1-6.5-8.3-5.3-8.3-7.7z" fill="#FFF" />
          </svg>
        );
      case 'cashfree':
        return (
          <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none">
            <rect width="32" height="32" rx="7" fill="#6833FF" />
            <path d="M21 11H13a3 3 0 00-3 3v4a3 3 0 003 3h8m-5-5h6" stroke="#00D285" strokeWidth="2.6" strokeLinecap="round" />
          </svg>
        );
      case 'paypal':
        return (
          <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none">
            <path d="M10.5 6h8.2c3.8 0 6.1 1.9 5.5 5.6-.7 4.4-3.7 6.4-7.8 6.4H13l-1.3 8H7.2L10.5 6z" fill="#003087" />
            <path d="M13.5 10h6.8c3.1 0 5 1.6 4.5 4.7-.6 3.7-3 5.3-6.4 5.3h-2.8l-1.1 7h-3.8l2.8-17z" fill="#0079C1" opacity="0.88" />
          </svg>
        );
      case 'gitlab':
        return (
          <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none">
            <path d="M16 28.4L21.6 11H10.4L16 28.4z" fill="#E24329" />
            <path d="M16 28.4L10.4 11H3.2L16 28.4z" fill="#FC6D26" />
            <path d="M3.2 11L1 17.8c-.2.6 0 1.3.5 1.7L16 28.4 3.2 11z" fill="#FCA326" />
            <path d="M3.2 11h7.2L7.3 1.6c-.3-.8-1.4-.8-1.7 0L3.2 11z" fill="#E24329" />
            <path d="M16 28.4L21.6 11h7.2L16 28.4z" fill="#FC6D26" />
            <path d="M28.8 11l2.2 6.8c.2.6 0 1.3-.5 1.7L16 28.4 28.8 11z" fill="#FCA326" />
            <path d="M28.8 11h-7.2l3.1-9.4c.3-.8 1.4-.8 1.7 0L28.8 11z" fill="#E24329" />
          </svg>
        );
      case 'figma':
        return (
          <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none">
            <path d="M11.5 29a4.5 4.5 0 004.5-4.5V20h-4.5a4.5 4.5 0 000 9z" fill="#0ACF83" />
            <path d="M7 15.5A4.5 4.5 0 0111.5 11H16v9h-4.5A4.5 4.5 0 017 15.5z" fill="#A259FF" />
            <path d="M7 6.5A4.5 4.5 0 0111.5 2H16v9h-4.5A4.5 4.5 0 017 6.5z" fill="#F24E1E" />
            <path d="M16 2h4.5a4.5 4.5 0 010 9H16V2z" fill="#FF7262" />
            <path d="M25 15.5a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z" fill="#1ABCFE" />
          </svg>
        );
      case 'linear':
        return (
          <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none">
            <circle cx="16" cy="16" r="13" fill="#5E6AD2" />
            <path d="M8 18l6 6M7 13l12 12M11 8l13 13" stroke="#FFF" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        );
      case 'resend':
        return (
          <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none">
            <rect width="32" height="32" rx="7" fill="#000000" />
            <path d="M10 9h7.5a4.5 4.5 0 013.2 7.7L24 23h-3.8l-3-5.5H13.5V23H10V9zm3.5 3v3h3.8a1.5 1.5 0 000-3h-3.8z" fill="#FFFFFF" />
          </svg>
        );
      case 'sendgrid':
        return (
          <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none">
            <rect x="4" y="18" width="8" height="8" fill="#99E1F4" />
            <rect x="12" y="18" width="8" height="8" fill="#2191C9" />
            <rect x="12" y="10" width="8" height="8" fill="#00B3E3" />
            <rect x="20" y="10" width="8" height="8" fill="#2191C9" />
            <rect x="20" y="2" width="8" height="8" fill="#1A82E2" />
          </svg>
        );
      case 'cloudinary':
        return (
          <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none">
            <path d="M23.5 13.2A7.5 7.5 0 009 11.5 5.5 5.5 0 008.5 22.5h15a4.7 4.7 0 000-9.3z" fill="#3448C5" />
            <path d="M13 18v5M16 16v7M19 19v4" stroke="#FFF" strokeWidth="2" strokeLinecap="round" />
          </svg>
        );
      case 'google_analytics':
        return (
          <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none">
            <rect x="20" y="5" width="6" height="22" rx="3" fill="#F9AB00" />
            <rect x="12" y="13" width="6" height="14" rx="3" fill="#E37400" />
            <circle cx="7" cy="24" r="3" fill="#E37400" />
          </svg>
        );
      case 'sentry':
        return (
          <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none">
            <path d="M18 6l11 19H22.5L15 12l-2.5 4.3h4.2l2.1 3.7H10.4L7.8 25H3L14 6h4z" fill="#362D59" />
          </svg>
        );
      case 'vercel':
        return (
          <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none">
            <path d="M16 5L29 27H3L16 5z" fill="#000000" />
          </svg>
        );
      case 'netlify':
        return (
          <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none">
            <path d="M16 2L30 16 16 30 2 16 16 2z" fill="#00C7B7" />
            <path d="M11 16h10M16 11v10" stroke="#FFF" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        );
      case 'custom_webhooks':
        return (
          <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none">
            <rect width="32" height="32" rx="7" fill="#FF4A00" />
            <path d="M9 16h14M16 9v14M11 11l10 10M21 11L11 21" stroke="#FFF" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        );
      case 'custom_domain_dns':
        return (
          <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none">
            <circle cx="16" cy="16" r="12" stroke="#F38020" strokeWidth="2.4" fill="#FFF7ED" />
            <ellipse cx="16" cy="16" rx="5.5" ry="12" stroke="#F38020" strokeWidth="2" />
            <path d="M4.5 16h23" stroke="#F38020" strokeWidth="2" />
          </svg>
        );
      default:
        return (
          <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none">
            <rect width="32" height="32" rx="8" fill="#C27835" />
            <path d="M10 11h12l-9 10h9" stroke="#FFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );
    }
  };

  return (
    <div className="w-full px-4 sm:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-br from-[#FBF9F5] via-white to-[#F3ECE4] p-5 sm:p-8 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#2B2118] text-[#FBF9F5] text-xs font-semibold">
              <Link2 className="w-3.5 h-3.5 text-[#C27835]" />
              STANDARDIZED CONNECTOR ARCHITECTURE
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#2B2118] font-serif">
              ZYNTRA Integration Marketplace
            </h1>
            <p className="text-sm text-[#6E5D4F] max-w-2xl">
              Connect real databases, payment gateways, authentication providers, GitHub repositories, Figma design systems, email APIs, and cloud deployment targets. All secrets are encrypted server-side with AES-256-GCM.
            </p>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[#6E5D4F] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search 22+ connectors..."
                className="pl-9 pr-4 py-2.5 rounded-xl border border-[#E6DCD2] bg-white text-xs text-[#2B2118] w-full"
              />
            </div>
          </div>
        </div>

        {/* Category Filter Bar */}
        <div className="flex flex-wrap gap-2 pt-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === 'All'
                ? 'bg-[#2B2118] text-[#FBF9F5]'
                : 'bg-white border border-[#E6DCD2] text-[#6E5D4F] hover:text-[#2B2118]'
            }`}
          >
            All Categories ({integrations.length})
          </button>
          {ALL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#2B2118] text-[#FBF9F5]'
                  : 'bg-white border border-[#E6DCD2] text-[#6E5D4F] hover:text-[#2B2118]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Connectors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredConnectors.map((conn) => {
          const isConnected = conn.status === 'Connected';
          const isFailed = conn.status === 'Connection failed';
          return (
            <div
              key={conn.id}
              className="rounded-3xl bg-white p-5 flex flex-col justify-between gap-4 shadow-liquid hover:shadow-liquid-lg transition"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-12 h-12 rounded-2xl bg-[#FBF9F5] border border-[#E6DCD2] flex items-center justify-center shrink-0 shadow-xs">
                      {renderIntegrationProviderLogo(conn.providerId)}
                    </span>
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#C27835] block truncate">
                        {conn.category}
                      </span>
                      <h3 className="text-base font-bold text-[#2B2118] leading-snug">{conn.name}</h3>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold whitespace-nowrap shrink-0 ${
                      isConnected
                        ? 'bg-emerald-100 text-emerald-800'
                        : isFailed
                          ? 'bg-red-100 text-red-700'
                          : 'bg-stone-100 text-stone-700'
                    }`}
                  >
                    {conn.status}
                  </span>
                </div>

                <p className="text-xs text-[#5C4D42] leading-relaxed">{conn.description}</p>

                <div className="space-y-1">
                  <p className="text-[11px] font-bold text-[#2B2118]">Supported Features:</p>
                  <ul className="text-[11px] text-[#6E5D4F] space-y-0.5 list-disc list-inside">
                    {conn.supportedFeatures.slice(0, 3).map((feat, i) => (
                      <li key={i}>{feat}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E6DCD2] flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openConnectorSetup(conn)}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2B2118] text-[#FBF9F5] text-xs font-semibold hover:bg-[#3E3024] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-[#C27835] shrink-0" />
                    <span>{isConnected ? 'Manage / Test' : 'Connect & Configure'}</span>
                  </button>
                  {conn.providerId === 'github' && (
                    <button
                      type="button"
                      onClick={onOpenGitHubModal}
                      className="px-3 py-2 rounded-xl border border-[#E6DCD2] bg-[#FBF9F5] text-xs font-semibold text-[#2B2118] hover:bg-[#F3ECE4] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Repo Sync UI
                    </button>
                  )}
                  {conn.providerId === 'figma' && (
                    <button
                      type="button"
                      onClick={onOpenFigmaModal}
                      className="px-3 py-2 rounded-xl border border-[#E6DCD2] bg-[#FBF9F5] text-xs font-semibold text-[#2B2118] hover:bg-[#F3ECE4] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Importer UI
                    </button>
                  )}
                </div>
                <a
                  href={conn.docsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-[#6E5D4F] hover:text-[#2B2118] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <span>Docs</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* Standardized Connector Configuration Modal */}
      {activeConnector && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-3xl border border-[#E6DCD2] bg-[#FBF9F5] p-6 sm:p-8 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 border-b border-[#E6DCD2] pb-4">
              <div className="flex items-center gap-3">
                <span className="w-12 h-12 rounded-2xl bg-white border border-[#E6DCD2] flex items-center justify-center shrink-0">
                  {renderIntegrationProviderLogo(activeConnector.providerId)}
                </span>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#C27835]">
                    {activeConnector.category}
                  </span>
                  <h2 className="text-xl font-bold text-[#2B2118]">{activeConnector.name}</h2>
                  <p className="text-xs text-[#6E5D4F]">Status: {activeConnector.status}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveConnector(null)}
                className="p-2 rounded-xl border border-[#E6DCD2] bg-white text-[#2B2118] shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {testResultBanner && (
              <div
                className={`rounded-2xl p-3.5 text-xs border flex items-start gap-2 ${
                  testResultBanner.passed
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-red-50 border-red-200 text-red-700'
                }`}
              >
                {testResultBanner.passed ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>{testResultBanner.message}</span>
              </div>
            )}

            {/* Setup Instructions & Required Permissions */}
            <div className="rounded-2xl border border-[#E6DCD2] bg-white p-4 space-y-2 text-xs">
              <p className="font-bold text-[#2B2118]">Setup Instructions</p>
              <ol className="list-decimal list-inside space-y-1 text-[#5C4D42]">
                {activeConnector.setupInstructions.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
              <div className="pt-2 border-t border-[#E6DCD2] flex flex-wrap items-center gap-1.5">
                <span className="font-bold text-[#2B2118] inline-flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5 text-[#C27835]" />
                  Required Permissions:
                </span>
                {activeConnector.requiredPermissions.map((perm, idx) => (
                  <span key={idx} className="px-2 py-0.5 rounded bg-[#F3ECE4] font-mono text-[11px] text-[#2B2118]">
                    {perm}
                  </span>
                ))}
              </div>
            </div>

            {/* Credential Input Fields */}
            <div className="space-y-3">
              {activeConnector.fieldSpecs.map((field) => (
                <div key={field.key} className="space-y-1">
                  <label className="text-xs font-bold text-[#2B2118]">
                    {field.label} {field.required ? '*' : ''}
                  </label>
                  <input
                    type={field.type === 'password' ? 'password' : 'text'}
                    value={formValues[field.key] || ''}
                    onChange={(e) =>
                      setFormValues((prev) => ({
                        ...prev,
                        [field.key]: e.target.value,
                      }))
                    }
                    disabled={activeConnector.authMethod === 'managed_cloud'}
                    placeholder={field.placeholder}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DCD2] bg-white text-xs text-[#2B2118] disabled:bg-[#F3ECE4]"
                  />
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E6DCD2]">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleTestExistingConnection}
                  disabled={busy}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#E6DCD2] bg-white text-xs font-bold text-[#2B2118] hover:bg-[#F3ECE4] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${busy ? 'animate-spin' : ''}`} />
                  <span>Test Connection</span>
                </button>
                {activeConnector.authMethod !== 'managed_cloud' && activeConnector.status === 'Connected' && (
                  <button
                    type="button"
                    onClick={handleDisconnect}
                    disabled={busy}
                    className="px-3.5 py-2.5 rounded-xl border border-red-200 bg-red-50 text-xs font-bold text-red-700 hover:bg-red-100 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Disconnect
                  </button>
                )}
              </div>

              {activeConnector.authMethod !== 'managed_cloud' && (
                <button
                  type="button"
                  onClick={handleSaveAndConnect}
                  disabled={busy}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2B2118] text-xs font-bold text-[#FBF9F5] hover:bg-[#3E3024] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{busy ? 'Verifying & Encrypting...' : 'Save & Verify Connection'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
