import React, { useState, useMemo } from 'react';
import {
  FaqEntryRecord,
  LegalDocumentRecord,
  SupportTicketRecord,
  UserAccountRecord,
} from '../initialData';

interface FaqViewProps {
  faqs: FaqEntryRecord[];
  onNavigate: (view: string) => void;
}

const FAQ_CATEGORIES = [
  'All',
  'General',
  'Getting Started',
  'Business Builder',
  'Build Anything',
  'AI and Generation',
  'Projects and Data',
  'Publishing',
  'Authentication',
  'Privacy and Security',
  'Billing and Support',
];

export const FaqPublicView: React.FC<FaqViewProps> = ({ faqs, onNavigate }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({ faq_1: true });

  const publishedFaqs = useMemo(
    () =>
      faqs
        .filter((f) => f.published)
        .sort((a, b) => a.orderIndex - b.orderIndex),
    [faqs]
  );

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publishedFaqs.filter((item) => {
      const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
      const matchesSearch =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [publishedFaqs, selectedCategory, searchQuery]);

  const toggleItem = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const expandAll = () => {
    const next: Record<string, boolean> = {};
    filteredFaqs.forEach((f) => {
      next[f.id] = true;
    });
    setExpandedIds(next);
  };

  const collapseAll = () => {
    setExpandedIds({});
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6 sm:space-y-8 pb-24 md:pb-12">
      <div className="bg-white rounded-3xl border border-[#E8DED4] p-5 sm:p-8 shadow-liquid text-center space-y-3">
        <span className="text-xs font-semibold text-[#C27835]">ZYNTRA Knowledge Base</span>
        <h1 className="font-serif-display text-2xl sm:text-4xl font-bold text-[#2B2118]">
          Frequently Asked Questions
        </h1>
        <p className="text-xs sm:text-sm text-[#7A6B5D] max-w-xl mx-auto">
          Find answers about creating projects, using AI and managing your ZYNTRA account.
        </p>

        <div className="max-w-xl mx-auto pt-3">
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#FBF9F5] border border-[#E8DED4] focus-within:border-[#C27835]">
            <svg className="w-4 h-4 text-[#7A6B5D] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search questions (e.g., AI quota, publish, custom domain, password)..."
              className="w-full bg-transparent text-xs sm:text-sm text-[#2B2118] placeholder-[#7A6B5D] focus:outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="text-xs text-[#7A6B5D] hover:text-[#2B2118] shrink-0"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Category Filter Bar + Expand/Collapse Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {FAQ_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat
                  ? 'bg-[#2B2118] text-white'
                  : 'bg-white border border-[#E8DED4] text-[#7A6B5D] hover:text-[#2B2118] hover:bg-[#F6EFEB]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={expandAll}
            className="px-3 py-1.5 rounded-xl border border-[#E8DED4] bg-white hover:bg-[#F6EFEB] text-xs font-semibold text-[#2B2118] whitespace-nowrap"
          >
            Expand All
          </button>
          <button
            onClick={collapseAll}
            className="px-3 py-1.5 rounded-xl border border-[#E8DED4] bg-white hover:bg-[#F6EFEB] text-xs font-semibold text-[#7A6B5D] hover:text-[#2B2118] whitespace-nowrap"
          >
            Collapse All
          </button>
        </div>
      </div>

      {/* FAQ Accordion List */}
      {filteredFaqs.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E8DED4] p-10 text-center space-y-3">
          <div className="text-base font-bold text-[#2B2118]">No matching FAQ questions found</div>
          <p className="text-xs text-[#7A6B5D]">
            No questions matched "{searchQuery}" in {selectedCategory}. Try clearing filters or contact ZYNTRA Support.
          </p>
          <div className="pt-2 flex justify-center gap-2">
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="px-4 py-2 rounded-xl bg-[#F6EFEB] text-xs font-semibold text-[#2B2118]"
            >
              Reset Filters
            </button>
            <button
              onClick={() => onNavigate('support')}
              className="px-4 py-2 rounded-xl bg-[#C27835] text-white text-xs font-semibold"
            >
              Contact Support
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredFaqs.map((faq) => {
            const isOpen = Boolean(expandedIds[faq.id]);
            const related = publishedFaqs
              .filter((r) => r.id !== faq.id && r.category === faq.category)
              .slice(0, 2);

            return (
              <div
                key={faq.id}
                className="bg-white rounded-2xl border border-[#E8DED4] overflow-hidden transition-all"
              >
                <button
                  onClick={() => toggleItem(faq.id)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#FBF9F5]"
                >
                  <div>
                    <div className="text-[11px] text-[#7A6B5D]">
                      <span>{faq.category}</span>
                      <span aria-hidden="true"> · </span>
                      <span>Question #{faq.orderIndex}</span>
                    </div>
                    <h3 className="font-bold text-sm text-[#2B2118] mt-0.5">{faq.question}</h3>
                  </div>
                  <span className="text-xs font-bold text-[#C27835] shrink-0">
                    {isOpen ? '−' : '+'}
                  </span>
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 pt-2 border-t border-[#E8DED4]/60 bg-[#FBF9F5]/50 space-y-3">
                    <p className="text-xs sm:text-sm text-[#48382B] leading-relaxed whitespace-pre-line">
                      {faq.answer}
                    </p>
                    {related.length > 0 && (
                      <div className="pt-2 border-t border-[#E8DED4]/60">
                        <span className="text-[11px] font-semibold text-[#7A6B5D]">Related Questions: </span>
                        <div className="flex flex-wrap gap-2 mt-1">
                          {related.map((rel) => (
                            <button
                              key={rel.id}
                              onClick={() => setExpandedIds((prev) => ({ ...prev, [rel.id]: true }))}
                              className="text-xs text-[#C27835] hover:underline text-left"
                            >
                              {rel.question}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface LegalDocumentViewProps {
  document: LegalDocumentRecord;
  onNavigate: (view: string) => void;
  onOpenCookieModal?: () => void;
}

export const LegalDocumentPublicView: React.FC<LegalDocumentViewProps> = ({
  document,
  onNavigate,
  onOpenCookieModal,
}) => {
  // Parse numbered sections for Table of Contents
  const sections = useMemo(() => {
    const blocks = document.content.split(/\n\n+/);
    return blocks.map((block, idx) => {
      const lines = block.trim().split('\n');
      const heading = lines[0] || `Section ${idx + 1}`;
      const body = lines.slice(1).join('\n');
      return { id: `sec-${idx + 1}`, heading, body };
    });
  }, [document.content]);

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Table of Contents & Metadata */}
        <aside className="lg:col-span-1 space-y-4">
          <div className="bg-white rounded-2xl border border-[#E8DED4] p-5 space-y-3 sticky top-6">
            <div className="text-xs font-bold text-[#2B2118]">Document Metadata</div>
            <div className="text-xs text-[#7A6B5D] space-y-1">
              <div>Version: <span className="font-mono-code font-semibold text-[#2B2118]">{document.version}</span></div>
              <div>Updated: <span className="font-mono-code">{new Date(document.updatedAt).toLocaleDateString()}</span></div>
              <div>Status: <span className="font-semibold text-emerald-700 capitalize">{document.status}</span></div>
            </div>

            {document.docType === 'cookies' && onOpenCookieModal && (
              <button
                onClick={onOpenCookieModal}
                className="w-full py-2 px-3 rounded-xl bg-[#C27835] text-white text-xs font-semibold shadow-glass-button"
              >
                Customize Cookie Preferences
              </button>
            )}

            <div className="pt-3 border-t border-[#E8DED4]">
              <div className="text-xs font-bold text-[#2B2118] mb-2">Table of Contents</div>
              <div className="max-h-72 overflow-y-auto custom-scrollbar space-y-1 pr-1">
                {sections.map((sec) => (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    className="block text-[11px] text-[#7A6B5D] hover:text-[#C27835] truncate py-0.5"
                  >
                    {sec.heading}
                  </a>
                ))}
              </div>
            </div>

            {document.history.length > 0 && (
              <div className="pt-3 border-t border-[#E8DED4]">
                <div className="text-xs font-bold text-[#2B2118] mb-1.5">Version History</div>
                <div className="space-y-1.5 text-[11px] text-[#7A6B5D]">
                  {document.history.slice(0, 4).map((h, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <span className="font-mono-code font-semibold text-[#2B2118]">{h.version}</span>
                      <span>{new Date(h.updatedAt).toLocaleDateString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Main Document Content */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white rounded-3xl border border-[#E8DED4] p-8 shadow-liquid space-y-6">
            <div className="border-b border-[#E8DED4] pb-5">
              <div className="text-xs text-[#7A6B5D]">
                <span>ZYNTRA Official Documentation</span>
                <span aria-hidden="true"> · </span>
                <span>Version {document.version}</span>
                <span aria-hidden="true"> · </span>
                <span>Last Updated {new Date(document.updatedAt).toLocaleDateString()}</span>
              </div>
              <h1 className="font-serif-display text-3xl font-bold text-[#2B2118] mt-1">
                {document.title}
              </h1>
            </div>

            <div className="space-y-6">
              {sections.map((sec) => (
                <section key={sec.id} id={sec.id} className="space-y-1.5 scroll-mt-20">
                  <h2 className="font-bold text-sm sm:text-base text-[#2B2118]">{sec.heading}</h2>
                  {sec.body && (
                    <p className="text-xs sm:text-sm text-[#48382B] leading-relaxed whitespace-pre-line">
                      {sec.body}
                    </p>
                  )}
                </section>
              ))}
            </div>

            {/* Contact & Action Footer */}
            <div className="pt-6 border-t border-[#E8DED4] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#FBF9F5] p-5 rounded-2xl">
              <div>
                <h3 className="font-bold text-xs text-[#2B2118]">Need assistance or have a legal/privacy question?</h3>
                <p className="text-xs text-[#7A6B5D] mt-0.5">
                  Contact our team via the ZYNTRA Support Center or email luxelink.care@gmail.com.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => onNavigate('support')}
                  className="px-4 py-2 rounded-xl bg-[#2B2118] text-white text-xs font-semibold hover:bg-[#C27835] transition-colors whitespace-nowrap"
                >
                  Open Support Center
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface SupportCenterViewProps {
  user: UserAccountRecord | null;
  tickets: SupportTicketRecord[];
  onCreateTicket: (payload: {
    userName: string;
    userEmail: string;
    category: string;
    subject: string;
    message: string;
    attachmentName: string;
  }) => Promise<void>;
  onReplyTicket: (ticketId: string, body: string) => Promise<void>;
}

export const SupportCenterView: React.FC<SupportCenterViewProps> = ({
  user,
  tickets,
  onCreateTicket,
  onReplyTicket,
}) => {
  const [category, setCategory] = useState('AI Generation & Quota');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [userName, setUserName] = useState(user?.fullName || '');
  const [userEmail, setUserEmail] = useState(user?.email || '');
  const [attachmentName, setAttachmentName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [activeTicketId, setActiveTicketId] = useState<string | null>(tickets[0]?.id || null);
  const [replyInput, setReplyInput] = useState('');

  const selectedTicket = tickets.find((t) => t.id === activeTicketId) || tickets[0] || null;

  const handleFileAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowed = ['image/png', 'image/jpeg', 'image/webp', 'application/pdf', 'text/plain'];
    if (!allowed.includes(file.type)) {
      setFeedback('Security Shield: Only PNG, JPG, WEBP, PDF, or TXT attachments are permitted.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setFeedback('Security Shield: Attachment must be under 4 MB.');
      return;
    }
    setAttachmentName(file.name);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      await onCreateTicket({
        userName: user?.fullName || userName || 'ZYNTRA User',
        userEmail: user?.email || userEmail || 'guest@zyntra.local',
        category,
        subject,
        message,
        attachmentName,
      });
      setSubject('');
      setMessage('');
      setAttachmentName('');
      setFeedback('Your ZYNTRA support ticket has been submitted and saved to the database.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Failed to submit ticket.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendReply = async () => {
    if (!selectedTicket || !replyInput.trim()) return;
    await onReplyTicket(selectedTicket.id, replyInput.trim());
    setReplyInput('');
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-8">
      <div>
        <h1 className="font-serif-display text-3xl font-bold text-[#2B2118]">ZYNTRA User Support Center</h1>
        <p className="text-xs sm:text-sm text-[#7A6B5D] mt-1">
          Submit a support ticket, attach permitted screenshots, and communicate directly with ZYNTRA administrators.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Submit Ticket Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white rounded-3xl border border-[#E8DED4] p-6 shadow-liquid space-y-4 h-fit"
        >
          <h2 className="font-bold text-sm text-[#2B2118]">Submit New Support Request</h2>
          {feedback && (
            <div className="p-3 rounded-xl bg-[#FDF4EB] border border-[#E8DED4] text-xs text-[#2B2118]">
              {feedback}
            </div>
          )}

          {!user && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#2B2118] mb-1">Your Name</label>
                <input
                  type="text"
                  required
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Arthur King"
                  className="w-full px-3 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2B2118] mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="w-full px-3 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5] text-xs"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#2B2118] mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5] text-xs text-[#2B2118]"
            >
              <option value="AI Generation & Quota">AI Generation & Quota</option>
              <option value="Business Builder & Store">Business Builder & Store</option>
              <option value="Build Anything & Code IDE">Build Anything & Code IDE</option>
              <option value="Account, Auth & Security">Account, Auth & Security</option>
              <option value="Privacy & Data Deletion">Privacy & Data Deletion</option>
              <option value="Bug Report">Bug Report</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#2B2118] mb-1">Subject</label>
            <input
              type="text"
              required
              maxLength={200}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Brief summary of your issue or request"
              className="w-full px-3 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5] text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#2B2118] mb-1">Description</label>
            <textarea
              rows={4}
              required
              maxLength={5000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe the steps, project name, or error message..."
              className="w-full px-3 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5] text-xs resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#2B2118] mb-1">
              Screenshot or Log Attachment (PNG/JPG/PDF, max 4MB)
            </label>
            <input
              type="file"
              accept=".png,.jpg,.jpeg,.webp,.pdf,.txt"
              onChange={handleFileAttach}
              className="text-xs text-[#7A6B5D]"
            />
            {attachmentName && (
              <div className="text-[11px] text-[#C27835] mt-1 font-medium">
                Attached: {attachmentName}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-xl bg-[#2B2118] hover:bg-[#C27835] text-white text-xs font-semibold transition-colors"
          >
            {submitting ? 'Submitting Ticket...' : 'Submit Support Request'}
          </button>
        </form>

        {/* Existing Tickets & Conversation Thread */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-3xl border border-[#E8DED4] p-6 shadow-liquid space-y-4">
            <h2 className="font-bold text-sm text-[#2B2118]">Your Support Tickets ({tickets.length})</h2>
            {tickets.length === 0 ? (
              <p className="text-xs text-[#7A6B5D] py-6 text-center">
                You have not submitted any support tickets yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {tickets.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setActiveTicketId(t.id)}
                    className={`p-3.5 rounded-2xl border text-left transition-all ${
                      selectedTicket?.id === t.id
                        ? 'border-[#C27835] bg-[#FDF4EB]/60'
                        : 'border-[#E8DED4] bg-[#FBF9F5] hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] text-[#7A6B5D]">
                      <span className="font-mono-code">#{t.id.slice(-6)}</span>
                      <span className="font-semibold capitalize text-[#C27835]">
                        {t.status.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="font-bold text-xs text-[#2B2118] mt-1 truncate">{t.subject}</div>
                    <div className="text-[11px] text-[#7A6B5D] mt-0.5">{t.category}</div>
                  </button>
                ))}
              </div>
            )}

            {selectedTicket && (
              <div className="pt-4 border-t border-[#E8DED4] space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-sm text-[#2B2118]">{selectedTicket.subject}</h3>
                    <div className="text-[11px] text-[#7A6B5D]">
                      <span>{selectedTicket.category}</span>
                      <span aria-hidden="true"> · </span>
                      <span>Status: {selectedTicket.status.replace('_', ' ')}</span>
                      {selectedTicket.attachmentName && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span>Attachment: {selectedTicket.attachmentName}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5 max-h-64 overflow-y-auto custom-scrollbar pr-1">
                  {selectedTicket.thread.map((msg) => (
                    <div
                      key={msg.id}
                      className={`p-3 rounded-2xl text-xs ${
                        msg.senderRole === 'admin'
                          ? 'bg-[#F6EFEB] border border-[#E8DED4] text-[#2B2118]'
                          : 'bg-[#2B2118] text-white ml-6'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] opacity-75 mb-1">
                        <span className="font-semibold">{msg.senderName}</span>
                        <span className="font-mono-code">{new Date(msg.createdAt).toLocaleTimeString()}</span>
                      </div>
                      <p className="leading-relaxed whitespace-pre-line">{msg.body}</p>
                    </div>
                  ))}
                </div>

                {selectedTicket.status !== 'closed' && (
                  <div className="flex gap-2 pt-2">
                    <input
                      type="text"
                      value={replyInput}
                      onChange={(e) => setReplyInput(e.target.value)}
                      placeholder="Write a reply to this support ticket..."
                      className="flex-1 px-3.5 py-2 rounded-xl border border-[#E8DED4] bg-[#FBF9F5] text-xs"
                    />
                    <button
                      onClick={handleSendReply}
                      className="px-4 py-2 rounded-xl bg-[#C27835] text-white text-xs font-semibold whitespace-nowrap"
                    >
                      Send Reply
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
