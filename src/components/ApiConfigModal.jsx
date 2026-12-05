import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Plug,
  Eye,
  EyeOff,
  Check,
  HelpCircle,
} from 'lucide-react';

const PRESETS = {
  kobo: {
    label: 'KoboToolbox (v2 API)',
    authType: 'kobo_token',
    dataPath: 'results',
    surveyorField: '_submitted_by',
    dateField: '_submission_time',
    urlPlaceholder: 'https://kf.kobotoolbox.org/api/v2/assets/<ASSET_UID>/data/?format=json',
    hint: 'Find your API token at kf.kobotoolbox.org/token/ or eu.kobotoolbox.org/token/. Asset UID is in your form URL.',
  },
  odk: {
    label: 'ODK Central (OData)',
    authType: 'basic',
    dataPath: 'value',
    surveyorField: '__system.submitterName',
    dateField: '__system.submissionDate',
    urlPlaceholder: 'https://your-odk.org/v1/projects/1/forms/<XML_ID>.svc/Submissions',
    hint: 'Use Basic Auth with your ODK Central email and password, or Bearer Token.',
  },
  surveycto: {
    label: 'SurveyCTO',
    authType: 'basic',
    dataPath: '',
    surveyorField: 'username',
    dateField: 'SubmissionDate',
    urlPlaceholder: 'https://<server>.surveycto.com/api/v2/forms/data/wide/json/<form_id>',
    hint: 'Use Basic Auth with your SurveyCTO username and password.',
  },
  custom: {
    label: 'Custom REST API',
    authType: 'bearer',
    dataPath: '',
    surveyorField: 'surveyor',
    dateField: 'date',
    urlPlaceholder: 'https://api.example.com/v1/submissions',
    hint: 'Leave Data Array Path blank if the API returns a root JSON array or standard results/data key.',
  },
};

function FormConnectionCard({ formKey, title, badgeColor, config, onChange }) {
  const [showSecret, setShowSecret] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);

  const presetMeta = PRESETS[config.preset || 'kobo'];

  const handlePresetChange = (newPreset) => {
    const p = PRESETS[newPreset];
    onChange({
      ...config,
      preset: newPreset,
      authType: p.authType,
      dataPath: p.dataPath,
      surveyorField: p.surveyorField,
      dateField: p.dateField,
    });
    setTestResult(null);
  };

  const handleTest = async () => {
    if (!config.url?.trim()) {
      setTestResult({ ok: false, error: 'Please enter an API URL first.' });
      return;
    }
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch('/api/test-connection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
      const data = await res.json();
      setTestResult(data);
      if (data.ok) {
        const nextConfig = {
          ...config,
          detectedFields: data.detectedFields || [],
        };
        if (data.suggested?.surveyorField && (!config.surveyorField || !data.detectedFields.includes(config.surveyorField))) {
          nextConfig.surveyorField = data.suggested.surveyorField;
        }
        if (data.suggested?.dateField && (!config.dateField || !data.detectedFields.includes(config.dateField))) {
          nextConfig.dateField = data.suggested.dateField;
        }
        onChange(nextConfig);
      }
    } catch (err) {
      setTestResult({ ok: false, error: `Proxy unreachable: ${err.message}` });
    } finally {
      setTesting(false);
    }
  };

  const detectedFields = config.detectedFields || [];

  return (
    <div className="rounded-2xl border border-black/[0.08] bg-[#FAFAFC] p-5 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className={`inline-block h-2.5 w-2.5 rounded-full ${badgeColor}`} />
          <h3 className="text-[15px] font-semibold text-[#1D1D1F]">{title}</h3>
        </div>
        <select
          value={config.preset || 'kobo'}
          onChange={(e) => handlePresetChange(e.target.value)}
          className="rounded-lg border border-black/10 bg-white px-2.5 py-1.5 text-xs font-medium text-[#1D1D1F] focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        >
          {Object.entries(PRESETS).map(([k, p]) => (
            <option key={k} value={k}>
              {p.label}
            </option>
          ))}
        </select>
      </div>

      {/* Form Display Name */}
      <div>
        <label className="block text-xs font-medium text-[#6E6E73] mb-1">
          Display Label
        </label>
        <input
          type="text"
          value={config.name}
          onChange={(e) => onChange({ ...config, name: e.target.value })}
          placeholder={formKey === 'form1' ? 'e.g. Form 1 — Household Survey' : 'e.g. Form 2 — Follow-up'}
          className="w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-sm text-[#1D1D1F] focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      {/* API Endpoint URL */}
      <div>
        <label className="block text-xs font-medium text-[#6E6E73] mb-1">
          API Endpoint URL
        </label>
        <input
          type="url"
          value={config.url}
          onChange={(e) => onChange({ ...config, url: e.target.value })}
          placeholder={presetMeta.urlPlaceholder}
          className="w-full rounded-xl border border-black/10 bg-white px-3 py-2 font-mono text-xs text-[#1D1D1F] focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
        <p className="mt-1.5 flex items-start gap-1.5 text-[11px] text-[#6E6E73]">
          <HelpCircle className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#86868B]" />
          <span>{presetMeta.hint}</span>
        </p>
      </div>

      {/* Auth Type & Credentials */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-medium text-[#6E6E73] mb-1">
            Authentication
          </label>
          <select
            value={config.authType || 'kobo_token'}
            onChange={(e) => onChange({ ...config, authType: e.target.value })}
            className="w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-xs font-medium text-[#1D1D1F] focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="kobo_token">Kobo API Token</option>
            <option value="bearer">Bearer Token</option>
            <option value="basic">Basic Auth (User/Pass)</option>
            <option value="api_key">Custom Header</option>
            <option value="none">No Auth (Public)</option>
          </select>
        </div>

        {(config.authType === 'kobo_token' || config.authType === 'bearer') && (
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#6E6E73] mb-1">
              {config.authType === 'kobo_token' ? 'Kobo API Token' : 'Bearer Token'}
            </label>
            <div className="relative">
              <input
                type={showSecret ? 'text' : 'password'}
                value={config.token || ''}
                onChange={(e) => onChange({ ...config, token: e.target.value })}
                placeholder="Paste API token (without 'Token ' prefix)"
                className="w-full rounded-xl border border-black/10 bg-white pl-3 pr-9 py-2 font-mono text-xs text-[#1D1D1F] focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              <button
                type="button"
                onClick={() => setShowSecret((s) => !s)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#86868B] hover:text-[#1D1D1F]"
                aria-label={showSecret ? 'Hide token' : 'Show token'}
              >
                {showSecret ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
        )}

        {config.authType === 'basic' && (
          <>
            <div>
              <label className="block text-xs font-medium text-[#6E6E73] mb-1">Username</label>
              <input
                type="text"
                value={config.username || ''}
                onChange={(e) => onChange({ ...config, username: e.target.value })}
                className="w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-xs text-[#1D1D1F] focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6E6E73] mb-1">Password</label>
              <input
                type={showSecret ? 'text' : 'password'}
                value={config.password || ''}
                onChange={(e) => onChange({ ...config, password: e.target.value })}
                className="w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-xs text-[#1D1D1F] focus:border-blue-500 focus:outline-none"
              />
            </div>
          </>
        )}

        {config.authType === 'api_key' && (
          <>
            <div>
              <label className="block text-xs font-medium text-[#6E6E73] mb-1">Header Name</label>
              <input
                type="text"
                value={config.customHeaderName || ''}
                onChange={(e) => onChange({ ...config, customHeaderName: e.target.value })}
                placeholder="X-API-Key"
                className="w-full rounded-xl border border-black/10 bg-white px-3 py-2 font-mono text-xs text-[#1D1D1F] focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6E6E73] mb-1">Header Value</label>
              <input
                type={showSecret ? 'text' : 'password'}
                value={config.customHeaderValue || ''}
                onChange={(e) => onChange({ ...config, customHeaderValue: e.target.value })}
                className="w-full rounded-xl border border-black/10 bg-white px-3 py-2 font-mono text-xs text-[#1D1D1F] focus:border-blue-500 focus:outline-none"
              />
            </div>
          </>
        )}
      </div>

      {/* Test & Auto-Detect Button */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={handleTest}
          disabled={testing}
          className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-black/10 px-3.5 py-1.5 text-xs font-medium text-[#14181F] hover:bg-[#F1F3F5] disabled:opacity-50 transition-colors"
        >
          {testing ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0A5B8D]" strokeWidth={1.5} />
          ) : (
            <Check className="h-3.5 w-3.5 text-[#0A5B8D]" strokeWidth={1.75} />
          )}
          {testing ? 'Testing & detecting fields' : 'Test connection & auto-detect fields'}
        </button>

        {testResult && (
          <div
            className={`inline-flex items-center gap-1.5 text-xs font-medium ${
              testResult.ok ? 'text-emerald-700' : 'text-red-600'
            }`}
          >
            {testResult.ok ? (
              <>
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>
                  Connected ({testResult.totalCount.toLocaleString()} submissions, {testResult.detectedFields?.length || 0} fields)
                </span>
              </>
            ) : (
              <>
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span className="max-w-xs truncate" title={testResult.error}>
                  {testResult.error}
                </span>
              </>
            )}
          </div>
        )}
      </div>

      {/* Field Mapping */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-black/[0.06]">
        <div>
          <label className="block text-xs font-medium text-[#6E6E73] mb-1">
            Surveyor Field Key
          </label>
          {detectedFields.length > 0 ? (
            <select
              value={config.surveyorField}
              onChange={(e) => onChange({ ...config, surveyorField: e.target.value })}
              className="w-full rounded-xl border border-black/10 bg-white px-2.5 py-2 font-mono text-xs text-[#1D1D1F] focus:border-blue-500 focus:outline-none"
            >
              {!detectedFields.includes(config.surveyorField) && config.surveyorField && (
                <option value={config.surveyorField}>{config.surveyorField}</option>
              )}
              {detectedFields.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              value={config.surveyorField}
              onChange={(e) => onChange({ ...config, surveyorField: e.target.value })}
              placeholder="_submitted_by"
              className="w-full rounded-xl border border-black/10 bg-white px-3 py-2 font-mono text-xs text-[#1D1D1F] focus:border-blue-500 focus:outline-none"
            />
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6E6E73] mb-1">
            Submission Date Field
          </label>
          {detectedFields.length > 0 ? (
            <select
              value={config.dateField}
              onChange={(e) => onChange({ ...config, dateField: e.target.value })}
              className="w-full rounded-xl border border-black/10 bg-white px-2.5 py-2 font-mono text-xs text-[#1D1D1F] focus:border-blue-500 focus:outline-none"
            >
              {!detectedFields.includes(config.dateField) && config.dateField && (
                <option value={config.dateField}>{config.dateField}</option>
              )}
              {detectedFields.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              value={config.dateField}
              onChange={(e) => onChange({ ...config, dateField: e.target.value })}
              placeholder="_submission_time"
              className="w-full rounded-xl border border-black/10 bg-white px-3 py-2 font-mono text-xs text-[#1D1D1F] focus:border-blue-500 focus:outline-none"
            />
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6E6E73] mb-1">
            Data Array Path
          </label>
          <input
            type="text"
            value={config.dataPath ?? 'results'}
            onChange={(e) => onChange({ ...config, dataPath: e.target.value })}
            placeholder="results"
            className="w-full rounded-xl border border-black/10 bg-white px-3 py-2 font-mono text-xs text-[#1D1D1F] focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}

export default function ApiConfigModal({ isOpen, onClose, projectLabel, initialConfig, onSaveAndFetch }) {
  const [form1, setForm1] = useState(initialConfig.form1);
  const [form2, setForm2] = useState(initialConfig.form2);

  React.useEffect(() => {
    setForm1(initialConfig.form1);
    setForm2(initialConfig.form2);
  }, [initialConfig, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveAndFetch({ form1, form2 });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 overflow-y-auto">
      <div className="w-full max-w-4xl rounded-2xl bg-white shadow-xl border border-black/[0.08] overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-black/[0.06]">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0A5B8D]/10 text-[#0A5B8D]">
              <Plug className="h-4 w-4" strokeWidth={1.5} />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#14181F]">
                Connect Form APIs{projectLabel ? ` — ${projectLabel}` : ''}
              </h2>
              <p className="text-xs text-[#525866]">
                Requests route through the local Node/Edge proxy — paste any Kobo v2 API or Kobo table URL.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-[#86868B] hover:bg-[#F5F5F7] hover:text-[#1D1D1F] transition"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-5 flex-1">
          <FormConnectionCard
            formKey="form1"
            title="Form 1 API Connection"
            badgeColor="bg-blue-500"
            config={form1}
            onChange={setForm1}
          />
          <FormConnectionCard
            formKey="form2"
            title="Form 2 API Connection"
            badgeColor="bg-emerald-500"
            config={form2}
            onChange={setForm2}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-black/[0.06]">
            <p className="text-[11px] text-[#86868B]">
              Credentials are saved locally in your browser&apos;s localStorage and sent only to your local proxy server.
            </p>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl px-4 py-2 text-sm font-medium text-[#6E6E73] hover:bg-[#F5F5F7] transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#0A5B8D] px-5 py-2 text-sm font-medium text-white hover:bg-[#084A73] active:scale-[0.99] transition-colors"
              >
                Save &amp; sync APIs
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
