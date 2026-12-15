import React, { useState, useEffect } from 'react';
import {
  X,
  Share2,
  Copy,
  Check,
  ExternalLink,
  ShieldCheck,
  Calendar,
  Building2,
  SlidersHorizontal,
  Download,
  Clock,
  AlertCircle,
} from 'lucide-react';

export default function ShareLinkModal({
  isOpen,
  onClose,
  projects,
  projectOrder,
  activeProjectId,
  locationOptionsByProject,
  entityPluralByProject,
}) {
  const [selectedProjectId, setSelectedProjectId] = useState(activeProjectId);
  const [tabs, setTabs] = useState('both');
  const [lockedState, setLockedState] = useState('');
  const [lockedDistrict, setLockedDistrict] = useState('');
  const [lockedStartDate, setLockedStartDate] = useState('');
  const [lockedEndDate, setLockedEndDate] = useState('');
  const [allowExport, setAllowExport] = useState(true);
  const [expiresInSeconds, setExpiresInSeconds] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [generatedUrl, setGeneratedUrl] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSelectedProjectId(activeProjectId);
      setTabs('both');
      setLockedState('');
      setLockedDistrict('');
      setLockedStartDate('');
      setLockedEndDate('');
      setAllowExport(true);
      setExpiresInSeconds('');
      setShowAdvanced(false);
      setError('');
      setGeneratedUrl('');
      setCopied(false);
    }
  }, [isOpen, activeProjectId]);

  if (!isOpen) return null;

  const selectedProject = projects[selectedProjectId];
  const locOptions = locationOptionsByProject?.[selectedProjectId] || { states: [], districts: [] };
  const entityPlural = entityPluralByProject?.[selectedProjectId] || 'Villages';

  const handleProjectChange = (pid) => {
    setSelectedProjectId(pid);
    setLockedState('');
    setLockedDistrict('');
    setGeneratedUrl('');
    setCopied(false);
    setError('');
  };

  const resetGenerated = () => {
    if (generatedUrl) {
      setGeneratedUrl('');
      setCopied(false);
    }
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setError('');
    setCopied(false);
    try {
      const res = await fetch('/api/share/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: selectedProjectId,
          tabs,
          state: lockedState,
          district: lockedDistrict,
          startDate: lockedStartDate,
          endDate: lockedEndDate,
          allowExport,
          expiresInSeconds: expiresInSeconds ? Number(expiresInSeconds) : null,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || 'Failed to generate share link.');
        return;
      }
      const shareUrl = `${window.location.origin}/s/${data.token}`;
      setGeneratedUrl(shareUrl);
      try {
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      } catch {
        // Clipboard may be blocked on non-HTTPS; user can click Copy manually
      }
    } catch (err) {
      setError(err.message || 'Network error while generating share link.');
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = async () => {
    if (!generatedUrl) return;
    try {
      await navigator.clipboard.writeText(generatedUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback selection
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-3 sm:p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-black/10 bg-white shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-black/[0.07] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0A5B8D]/10 text-[#0A5B8D]">
              <Share2 className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[#14181F]">Create Project Share Link</h2>
              <p className="text-[11px] text-[#68707D]">
                Recipient sees only the selected project &amp; data — never other projects
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-[#68707D] hover:bg-[#F1F3F5] hover:text-[#14181F] transition-colors"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        {/* Body */}
        <div className="max-h-[75vh] overflow-y-auto px-5 py-4 space-y-4">
          {/* Project Picker */}
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#14181F]">
              <Building2 className="h-3.5 w-3.5 text-[#0A5B8D]" strokeWidth={1.75} />
              Project to share
            </label>
            <div className="grid grid-cols-2 gap-2">
              {projectOrder.map((pid) => {
                const proj = projects[pid];
                const active = selectedProjectId === pid;
                return (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => handleProjectChange(pid)}
                    className={`rounded-xl border px-3 py-2 text-left transition-colors ${
                      active
                        ? 'border-[#0A5B8D] bg-[#0A5B8D]/[0.06] text-[#14181F]'
                        : 'border-black/10 bg-white text-[#525866] hover:bg-[#F8F9FA]'
                    }`}
                  >
                    <div className="text-xs font-semibold truncate">{proj.label}</div>
                    <div className="text-[11px] text-[#68707D] truncate">{proj.subtitle}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tabs Selector */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#14181F]">
              Visible views
            </label>
            <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#F1F3F5] p-1">
              {[
                { id: 'both', label: 'Both tabs' },
                { id: 'surveyor', label: 'Surveyor only' },
                { id: 'villages', label: `${entityPlural} only` },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setTabs(opt.id);
                    resetGenerated();
                  }}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors truncate ${
                    tabs === opt.id
                      ? 'bg-white text-[#14181F] shadow-sm border border-black/[0.06]'
                      : 'text-[#525866] hover:text-[#14181F]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Export + Expiry row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-black/10 bg-[#F8F9FA] px-3 py-2.5 select-none">
              <div className="flex items-center gap-2 min-w-0">
                <Download className="h-3.5 w-3.5 shrink-0 text-[#0B6B2E]" strokeWidth={1.75} />
                <span className="text-xs font-medium text-[#14181F]">Allow Excel/CSV export</span>
              </div>
              <input
                type="checkbox"
                checked={allowExport}
                onChange={(e) => {
                  setAllowExport(e.target.checked);
                  resetGenerated();
                }}
                className="h-4 w-4 rounded border-black/20 text-[#0A5B8D] focus:ring-[#0A5B8D]"
              />
            </label>

            <div className="flex items-center gap-2 rounded-xl border border-black/10 bg-[#F8F9FA] px-3 py-2">
              <Clock className="h-3.5 w-3.5 shrink-0 text-[#525866]" strokeWidth={1.75} />
              <select
                value={expiresInSeconds}
                onChange={(e) => {
                  setExpiresInSeconds(e.target.value);
                  resetGenerated();
                }}
                aria-label="Link expiry"
                className="w-full bg-transparent text-xs font-medium text-[#14181F] focus:outline-none"
              >
                <option value="">Never expires</option>
                <option value="3600">Expires in 1 hour</option>
                <option value="21600">Expires in 6 hours</option>
                <option value="86400">Expires in 1 day</option>
                <option value="172800">Expires in 2 days</option>
                <option value="259200">Expires in 3 days</option>
                <option value="604800">Expires in 7 days</option>
                <option value="2592000">Expires in 30 days</option>
                <option value="7776000">Expires in 90 days</option>
              </select>
            </div>
          </div>

          {/* Optional Data Filters Lock */}
          <div className="rounded-xl border border-black/[0.08] bg-[#F8F9FA]/70">
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              className="flex w-full items-center justify-between px-3.5 py-2.5 text-xs font-medium text-[#14181F]"
            >
              <span className="inline-flex items-center gap-2">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#525866]" strokeWidth={1.75} />
                Optional: Lock to specific State, District, or Date Range
              </span>
              <span className="text-[11px] text-[#0A5B8D]">
                {showAdvanced ? 'Hide' : 'Customize'}
              </span>
            </button>

            {showAdvanced && (
              <div className="border-t border-black/[0.06] px-3.5 py-3 space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-[#525866]">
                      Lock State
                    </label>
                    <select
                      value={lockedState}
                      onChange={(e) => {
                        setLockedState(e.target.value);
                        setLockedDistrict('');
                        resetGenerated();
                      }}
                      className="w-full rounded-lg border border-black/10 bg-white px-2.5 py-1.5 text-xs text-[#14181F] focus:border-[#0A5B8D] focus:outline-none"
                    >
                      <option value="">All states</option>
                      {locOptions.states.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-[#525866]">
                      Lock District
                    </label>
                    <select
                      value={lockedDistrict}
                      onChange={(e) => {
                        setLockedDistrict(e.target.value);
                        resetGenerated();
                      }}
                      className="w-full rounded-lg border border-black/10 bg-white px-2.5 py-1.5 text-xs text-[#14181F] focus:border-[#0A5B8D] focus:outline-none"
                    >
                      <option value="">All districts</option>
                      {locOptions.districts.map((dist) => (
                        <option key={dist} value={dist}>
                          {dist}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 flex items-center gap-1 text-[11px] font-medium text-[#525866]">
                    <Calendar className="h-3 w-3" strokeWidth={1.75} />
                    Lock Date Range (Surveyor tab)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="date"
                      value={lockedStartDate}
                      onChange={(e) => {
                        setLockedStartDate(e.target.value);
                        resetGenerated();
                      }}
                      className="flex-1 rounded-lg border border-black/10 bg-white px-2.5 py-1.5 text-xs text-[#14181F] focus:border-[#0A5B8D] focus:outline-none"
                    />
                    <span className="text-xs text-[#68707D]">→</span>
                    <input
                      type="date"
                      value={lockedEndDate}
                      onChange={(e) => {
                        setLockedEndDate(e.target.value);
                        resetGenerated();
                      }}
                      className="flex-1 rounded-lg border border-black/10 bg-white px-2.5 py-1.5 text-xs text-[#14181F] focus:border-[#0A5B8D] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Security Info */}
          <div className="flex items-start gap-2 rounded-xl border border-[#0B6B2E]/15 bg-[#0B6B2E]/[0.05] px-3 py-2.5 text-[11px] text-[#14181F]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0B6B2E]" strokeWidth={1.75} />
            <p className="leading-relaxed text-[#374151]">
              Generates a <strong>short private link</strong> locked to{' '}
              <strong>{selectedProject?.label}</strong>. No login is required for the recipient, and
              visiting the main URL requires an authorized IKAAI team login.
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Generated Link Output */}
          {generatedUrl && (
            <div className="space-y-2 rounded-xl border border-[#0A5B8D]/25 bg-[#0A5B8D]/[0.04] p-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#0A5B8D]">
                  Ready to share {copied ? '· Copied to clipboard!' : ''}
                </span>
                <a
                  href={generatedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0A5B8D] hover:underline"
                >
                  Open preview
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  readOnly
                  value={generatedUrl}
                  onFocus={(e) => e.target.select()}
                  className="w-full rounded-lg border border-black/10 bg-white px-2.5 py-1.5 font-mono text-[11px] text-[#14181F] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#0A5B8D] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#084A73] transition-colors"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-black/[0.07] bg-[#F8F9FA] px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-black/10 bg-white px-3.5 py-2 text-xs font-medium text-[#525866] hover:bg-[#F1F3F5] transition-colors"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={generating}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A5B8D] px-4 py-2 text-xs font-medium text-white hover:bg-[#084A73] disabled:opacity-50 transition-colors"
          >
            <Share2 className="h-3.5 w-3.5" strokeWidth={1.75} />
            {generating ? 'Generating...' : generatedUrl ? 'Regenerate Link' : 'Generate & Copy Link'}
          </button>
        </div>
      </div>
    </div>
  );
}
