import React, { useState, useEffect, useMemo, useCallback, lazy, Suspense } from 'react';
import {
  Plug,
  RefreshCw,
  Download,
  Search,
  Calendar,
  ArrowLeftRight,
  Users,
  FileSpreadsheet,
  Layers,
  AlertTriangle,
  CheckCircle2,
  X,
  Building2,
  MapPin,
  Share2,
  ShieldAlert,
  Lock,
  LogOut,
} from 'lucide-react';
import LoginScreen from './components/LoginScreen';
import MatrixTable from './components/MatrixTable';
import VillageTracker from './components/VillageTracker';

const ApiConfigModal = lazy(() => import('./components/ApiConfigModal'));
const ShareLinkModal = lazy(() => import('./components/ShareLinkModal'));
import {
  buildSurveyorMatrix,
  extractLocationOptions,
  exportSubmissionsExcel,
} from './utils/dataProcessor';
import { buildVillageComparison, exportVillageCsv } from './utils/villageProcessor';
import { VILLAGE_SAMPLES } from './data/villageSamples';

const STORAGE_KEY = 'surveyor_dashboard_projects_v2';
const DATA_CACHE_KEY = 'surveyor_dashboard_data_cache_v1';
// Leave blank in client code: the backend proxy automatically uses KOBO_TOKEN from server env (.env locally / Cloudflare Pages Secret in production).
const KOBO_TOKEN = '';

const AKRSP_DISTRICT_LABELS = {
  '1': 'Khandwa',
  '2': 'Khargone',
  '3': 'Burhanpur',
  '4': 'Barwani',
  '5': 'Dhar',
};

const CFI_STATE_LABELS = {
  '1': 'Rajasthan',
  '2': 'Telangana',
  '3': 'Andhra Pradesh',
  rajasthan: 'Rajasthan',
  telangana: 'Telangana',
  andhra_pradesh: 'Andhra Pradesh',
};

const CFI_DISTRICT_LABELS = {
  '101': 'Jaisalmer',
  '102': 'Barmer',
  '201': 'Jayashankar Bhupalapalli (Mulugu)',
  '301': 'East Godavari (ASR)',
  '302': 'West Godavari (Eluru)',
  jaisalmer: 'Jaisalmer',
  barmer: 'Barmer',
  jayashankar_bhupalapalli_mulugu: 'Jayashankar Bhupalapalli (Mulugu)',
  east_godavari_asr: 'East Godavari (ASR)',
  west_godavari_eluru: 'West Godavari (Eluru)',
};

const GOA_DISTRICT_LABELS = {
  '1': 'North Goa',
  '2': 'South Goa',
  north_goa: 'North Goa',
  south_goa: 'South Goa',
};

const AGNAT_C3_DISTRICT_LABELS = {
  dumka: 'Dumka',
  east_singhbhum: 'East Singhbhum',
};

const DEFAULT_PROJECTS = {
  akrsp: {
    id: 'akrsp',
    label: 'AKRSP',
    subtitle: 'Goat Rearing & Poultry Farming',
    form1: {
      name: 'MP Household Survey - Goat Rearing',
      preset: 'kobo',
      url: 'https://kf.kobotoolbox.org/api/v2/assets/a9r723sH7QLnZtPkPjZQNe/data/?format=json',
      authType: 'kobo_token',
      token: KOBO_TOKEN,
      username: '',
      password: '',
      customHeaderName: '',
      customHeaderValue: '',
      dataPath: 'results',
      surveyorField: '_submitted_by',
      dateField: '_submission_time',
      stateField: '',
      defaultState: 'Madhya Pradesh',
      districtField: 'ident/id_district',
      stateLabels: {},
      districtLabels: AKRSP_DISTRICT_LABELS,
      detectedFields: [],
    },
    form2: {
      name: 'MP Household Survey - Poultry Farming',
      preset: 'kobo',
      url: 'https://kf.kobotoolbox.org/api/v2/assets/aC78hLMhpR5vcNivF4MDjf/data/?format=json',
      authType: 'kobo_token',
      token: KOBO_TOKEN,
      username: '',
      password: '',
      customHeaderName: '',
      customHeaderValue: '',
      dataPath: 'results',
      surveyorField: '_submitted_by',
      dateField: '_submission_time',
      stateField: '',
      defaultState: 'Madhya Pradesh',
      districtField: 'ident/id_place/id_district',
      stateLabels: {},
      districtLabels: AKRSP_DISTRICT_LABELS,
      detectedFields: [],
    },
  },
  cfi: {
    id: 'cfi',
    label: 'Child Fund India',
    subtitle: 'CFI Endline Household Survey',
    form1: {
      name: 'CFI Endline – Household Survey Tool1',
      preset: 'kobo',
      url: 'https://kf.kobotoolbox.org/api/v2/assets/aFYRkB6AeqgWdtW4bDeiQY/data/?format=json',
      authType: 'kobo_token',
      token: KOBO_TOKEN,
      username: '',
      password: '',
      customHeaderName: '',
      customHeaderValue: '',
      dataPath: 'results',
      surveyorField: '_submitted_by',
      dateField: '_submission_time',
      stateField: 'g_id/g_loc/state',
      defaultState: '',
      districtField: 'g_id/g_loc/district',
      stateLabels: CFI_STATE_LABELS,
      districtLabels: CFI_DISTRICT_LABELS,
      detectedFields: [],
    },
    form2: {
      name: 'Child Fund India — Form 2 (Optional)',
      preset: 'kobo',
      url: '',
      authType: 'kobo_token',
      token: KOBO_TOKEN,
      username: '',
      password: '',
      customHeaderName: '',
      customHeaderValue: '',
      dataPath: 'results',
      surveyorField: '_submitted_by',
      dateField: '_submission_time',
      stateField: 'g_id/g_loc/state',
      defaultState: '',
      districtField: 'g_id/g_loc/district',
      stateLabels: CFI_STATE_LABELS,
      districtLabels: CFI_DISTRICT_LABELS,
      detectedFields: [],
    },
  },
  swayampurna_goa: {
    id: 'swayampurna_goa',
    label: 'Swayampurna Goa',
    subtitle: 'Household Beneficiary Survey',
    form1: {
      name: 'Swayampurna Goa — Household Beneficiary Questionnaire',
      preset: 'kobo',
      url: 'https://kf.kobotoolbox.org/api/v2/assets/athpjqC54XQxa3vpy2T43D/data/?format=json',
      authType: 'kobo_token',
      token: KOBO_TOKEN,
      username: '',
      password: '',
      customHeaderName: '',
      customHeaderValue: '',
      dataPath: 'results',
      surveyorField: '_submitted_by',
      dateField: '_submission_time',
      stateField: '',
      defaultState: 'Goa',
      districtField: 'main_survey/sec_a/district',
      stateLabels: {},
      districtLabels: GOA_DISTRICT_LABELS,
      detectedFields: [],
    },
    form2: {
      name: 'Swayampurna Goa — Form 2 (Optional)',
      preset: 'kobo',
      url: '',
      authType: 'kobo_token',
      token: KOBO_TOKEN,
      username: '',
      password: '',
      customHeaderName: '',
      customHeaderValue: '',
      dataPath: 'results',
      surveyorField: '_submitted_by',
      dateField: '_submission_time',
      stateField: '',
      defaultState: 'Goa',
      districtField: 'main_survey/sec_a/district',
      stateLabels: {},
      districtLabels: GOA_DISTRICT_LABELS,
      detectedFields: [],
    },
  },
  agnat_c3: {
    id: 'agnat_c3',
    label: 'AGNAT C3',
    subtitle: 'Jharkhand Student Survey (20 Schools)',
    form1: {
      name: 'AGNAT C3 — Age 10–14 (A1)',
      preset: 'static_json',
      url: '/data/agnat_c3_a1.json',
      authType: 'none',
      token: '',
      username: '',
      password: '',
      customHeaderName: '',
      customHeaderValue: '',
      dataPath: 'results',
      surveyorField: 'username',
      dateField: 'today',
      stateField: '',
      defaultState: 'Jharkhand',
      districtField: 'district',
      stateLabels: {},
      districtLabels: AGNAT_C3_DISTRICT_LABELS,
      detectedFields: [],
    },
    form2: {
      name: 'AGNAT C3 — Age 15–19 (A2)',
      preset: 'static_json',
      url: '/data/agnat_c3_a2.json',
      authType: 'none',
      token: '',
      username: '',
      password: '',
      customHeaderName: '',
      customHeaderValue: '',
      dataPath: 'results',
      surveyorField: 'username',
      dateField: 'today',
      stateField: '',
      defaultState: 'Jharkhand',
      districtField: 'district',
      stateLabels: {},
      districtLabels: AGNAT_C3_DISTRICT_LABELS,
      detectedFields: [],
    },
  },
};

const PROJECT_ORDER = ['akrsp', 'cfi', 'swayampurna_goa', 'agnat_c3'];

function getShareTokenFromLocation() {
  if (typeof window === 'undefined') return null;
  const match = window.location.pathname.match(/^\/s\/([^/?#]+)\/?$/);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

function formatRelativeTime(isoString, nowMs = Date.now()) {
  if (!isoString) return '';
  const ts = Date.parse(isoString);
  if (!Number.isFinite(ts)) return '';
  const diffSec = Math.max(0, Math.floor((nowMs - ts) / 1000));
  if (diffSec < 45) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} ${diffMin === 1 ? 'min' : 'mins'} ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} ${diffHr === 1 ? 'hour' : 'hours'} ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay} ${diffDay === 1 ? 'day' : 'days'} ago`;
  const diffMo = Math.floor(diffDay / 30);
  if (diffMo < 12) return `${diffMo} ${diffMo === 1 ? 'month' : 'months'} ago`;
  const diffYr = Math.floor(diffDay / 365);
  return `${diffYr} ${diffYr === 1 ? 'year' : 'years'} ago`;
}

function findLatestRecordTimestamp(records = []) {
  let latestMs = 0;
  for (const r of records) {
    if (!r || typeof r !== 'object') continue;
    const raw = r.SubmissionDate || r._submission_time || r.end || r.today;
    if (!raw) continue;
    const ms = Date.parse(String(raw));
    if (Number.isFinite(ms) && ms > latestMs) latestMs = ms;
  }
  return latestMs > 0 ? new Date(latestMs).toISOString() : null;
}

function loadShareSessionCache(token) {
  if (!token) return null;
  try {
    const raw = sessionStorage.getItem(`share_cache_v1_${token}`);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveShareSessionCache(token, projectId, entry) {
  if (!token || !projectId || !entry) return;
  try {
    sessionStorage.setItem(
      `share_cache_v1_${token}`,
      JSON.stringify({
        projectId,
        form1Records: entry.form1Records || [],
        form2Records: entry.form2Records || [],
        lastSyncedAt: entry.lastSyncedAt || null,
        form1Status: entry.form1Status || null,
        form2Status: entry.form2Status || null,
      })
    );
  } catch {
    // ignore quota errors
  }
}

function loadSavedProjects() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROJECTS;
    const parsed = JSON.parse(raw);
    return Object.fromEntries(
      PROJECT_ORDER.map((pid) => [
        pid,
        {
          ...DEFAULT_PROJECTS[pid],
          ...(parsed[pid] || {}),
          form1: { ...DEFAULT_PROJECTS[pid].form1, ...(parsed[pid]?.form1 || {}) },
          form2: { ...DEFAULT_PROJECTS[pid].form2, ...(parsed[pid]?.form2 || {}) },
        },
      ]),
    );
  } catch {
    return DEFAULT_PROJECTS;
  }
}

function getSlimFieldsForForm(projectId, formKey, formCfg) {
  if (!formCfg) return null;
  const isKobo =
    formCfg.preset === 'kobo' ||
    String(formCfg.url || '').toLowerCase().includes('kobo');
  if (!isKobo) return null;

  const sampleDef = VILLAGE_SAMPLES[projectId];
  const villageField =
    formKey === 'form1' ? sampleDef?.form1VillageField : sampleDef?.form2VillageField;
  const fields = [
    formCfg.surveyorField,
    formCfg.dateField,
    formCfg.stateField,
    formCfg.districtField,
    villageField,
    sampleDef?.typeField,
  ]
    .map((f) => (f ? String(f).trim() : ''))
    .filter(Boolean);

  return fields.length > 0 ? Array.from(new Set(fields)) : null;
}

function createEmptyProjectCache() {
  return Object.fromEntries(
    PROJECT_ORDER.map((pid) => [
      pid,
      {
        form1Records: [],
        form2Records: [],
        loading: false,
        lastSyncedAt: null,
        form1Status: null,
        form2Status: null,
        hasFullRecords: false,
      },
    ]),
  );
}

function loadCachedProjectData() {
  const base = createEmptyProjectCache();
  try {
    const raw = localStorage.getItem(DATA_CACHE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    for (const pid of PROJECT_ORDER) {
      if (parsed?.[pid]) {
        base[pid] = {
          ...base[pid],
          form1Records: Array.isArray(parsed[pid].form1Records) ? parsed[pid].form1Records : [],
          form2Records: Array.isArray(parsed[pid].form2Records) ? parsed[pid].form2Records : [],
          lastSyncedAt: parsed[pid].lastSyncedAt || null,
          form1Status: parsed[pid].form1Status || null,
          form2Status: parsed[pid].form2Status || null,
          loading: false,
          hasFullRecords: false,
        };
      }
    }
  } catch {
    // ignore corrupt cache
  }
  return base;
}

function saveCachedProjectData(nextMap) {
  try {
    const slim = {};
    for (const pid of PROJECT_ORDER) {
      const entry = nextMap[pid];
      if (!entry) continue;
      slim[pid] = {
        form1Records: entry.form1Records || [],
        form2Records: entry.form2Records || [],
        lastSyncedAt: entry.lastSyncedAt || null,
        form1Status: entry.form1Status || null,
        form2Status: entry.form2Status || null,
      };
    }
    localStorage.setItem(DATA_CACHE_KEY, JSON.stringify(slim));
  } catch {
    // ignore storage quota errors
  }
}

export default function App() {
  const [shareToken] = useState(getShareTokenFromLocation);
  const [shareState, setShareState] = useState(() =>
    shareToken
      ? { status: 'verifying', config: null, error: '' }
      : { status: 'none', config: null, error: '' }
  );
  const isShareMode = shareState.status === 'valid';
  const shareConfig = shareState.config;

  const [authState, setAuthState] = useState(() => ({
    status: shareToken ? 'share_bypass' : 'checking',
    user: null,
    supabaseUrl: '',
    googleAuthEnabled: false,
    error: '',
  }));

  const [projects, setProjects] = useState(() => (shareToken ? DEFAULT_PROJECTS : loadSavedProjects()));
  const [activeProjectId, setActiveProjectId] = useState('akrsp');
  const [activeTab, setActiveTab] = useState('surveyor'); // 'surveyor' | 'villages'
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [exportingExcel, setExportingExcel] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  // Refresh relative "last synced" labels every 30s
  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  // Per-project fetched data cache (skip shared localStorage cache in share mode for strict isolation)
  const [projectData, setProjectData] = useState(() =>
    shareToken ? createEmptyProjectCache() : loadCachedProjectData()
  );

  // View & Filter state
  const [viewMode, setViewMode] = useState('split'); // 'split' | 'combined' | 'form1' | 'form2'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [dateOrder, setDateOrder] = useState('desc');
  const [sortBy, setSortBy] = useState('grandTotal');
  const [sortDir, setSortDir] = useState('desc');
  const [caseInsensitiveMerge, setCaseInsensitiveMerge] = useState(true);

  // Villages Tab Filter & Sort state
  const [villageGroupFilter, setVillageGroupFilter] = useState('all');
  const [villageDistrictFilter, setVillageDistrictFilter] = useState('all');
  const [villageStatusFilter, setVillageStatusFilter] = useState('all');
  const [villageSearchQuery, setVillageSearchQuery] = useState('');
  const [villageSortBy, setVillageSortBy] = useState('default');
  const [villageSortDir, setVillageSortDir] = useState('asc');

  const activeProject = projects[activeProjectId];
  const activeCache = projectData[activeProjectId];
  const hasForm2 = Boolean(activeProject.form2?.url?.trim());

  const syncProject = useCallback(async (projectId, customProjectCfg, { forceRefresh = false, full = false } = {}) => {
    const cfg = customProjectCfg || projects[projectId];
    if (!cfg) return null;

    setProjectData((prev) => ({
      ...prev,
      [projectId]: { ...prev[projectId], loading: true },
    }));

    const fetchOne = async (formKey, formCfg) => {
      if (!formCfg?.url?.trim()) {
        return { ok: true, records: [], count: 0, skipped: true };
      }
      if (formCfg.preset === 'static_json') {
        try {
          const res = await fetch(formCfg.url, {
            headers: shareToken ? { 'X-Share-Token': shareToken } : undefined,
          });
          if (!res.ok) {
            return { ok: false, records: [], count: 0, error: `HTTP ${res.status}`, syncedAt: null };
          }
          const lastModified = res.headers.get('last-modified');
          const data = await res.json();
          const records = Array.isArray(data) ? data : (data[formCfg.dataPath || 'results'] || []);
          const syncedAt =
            data?.syncedAt ||
            data?.fetchedAt ||
            (lastModified && Number.isFinite(Date.parse(lastModified))
              ? new Date(lastModified).toISOString()
              : null) ||
            findLatestRecordTimestamp(records);
          return { ok: true, records, count: records.length, syncedAt };
        } catch (err) {
          return { ok: false, records: [], count: 0, error: err.message, syncedAt: null };
        }
      }
      const fields = full ? null : getSlimFieldsForForm(projectId, formKey, formCfg);
      try {
        const res = await fetch('/api/proxy-fetch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...formCfg,
            paginate: true,
            maxPages: 25,
            fields,
            limit: 5000,
            forceRefresh,
            ...(shareToken ? { shareToken } : {}),
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          return { ok: false, records: [], count: 0, error: data.error || `HTTP ${res.status}`, syncedAt: null };
        }
        return {
          ok: true,
          records: data.records || [],
          count: data.totalFetched ?? (data.records?.length || 0),
          syncedAt: data.fetchedAt || new Date().toISOString(),
        };
      } catch (err) {
        return { ok: false, records: [], count: 0, error: err.message, syncedAt: null };
      }
    };

    const [r1, r2] = await Promise.all([
      fetchOne('form1', cfg.form1),
      fetchOne('form2', cfg.form2),
    ]);

    const syncedCandidates = [r1.syncedAt, r2.syncedAt]
      .filter(Boolean)
      .map((iso) => ({ iso, ms: Date.parse(iso) }))
      .filter((x) => Number.isFinite(x.ms))
      .sort((a, b) => b.ms - a.ms);
    const resolvedSyncedAt = syncedCandidates[0]?.iso || new Date().toISOString();

    const nextEntry = {
      form1Records: r1.records,
      form2Records: r2.records,
      loading: false,
      lastSyncedAt: resolvedSyncedAt,
      form1Status: r1.skipped ? null : { ok: r1.ok, count: r1.count, error: r1.error },
      form2Status: r2.skipped ? null : { ok: r2.ok, count: r2.count, error: r2.error },
      hasFullRecords: full,
    };

    setProjectData((prev) => {
      const prevEntry = prev[projectId] || {};
      const safeEntry = full
        ? {
            ...nextEntry,
            form1Records: r1.ok ? r1.records : (prevEntry.form1Records || []),
            form2Records: r2.ok ? r2.records : (prevEntry.form2Records || []),
            hasFullRecords: r1.ok && r2.ok,
          }
        : nextEntry;
      const updated = {
        ...prev,
        [projectId]: safeEntry,
      };
      if (!full && (r1.ok || r2.ok)) {
        if (shareToken) {
          saveShareSessionCache(shareToken, projectId, safeEntry);
        } else {
          saveCachedProjectData(updated);
        }
      }
      return updated;
    });

    return nextEntry;
  }, [projects, shareToken]);

  const startNormalProjectSync = useCallback(async () => {
    await syncProject(activeProjectId, projects[activeProjectId]);
    const others = PROJECT_ORDER.filter((pid) => pid !== activeProjectId);
    await Promise.all(others.map((pid) => syncProject(pid, projects[pid])));
  }, [activeProjectId, projects, syncProject]);

  // Initial auth / share verification & sync:
  // - In share mode (/s/<id>): NO login required. Verify short link, then fetch ONLY the shared project.
  // - In normal mode (/): verify team session (or Google OAuth callback hash) before loading any projects.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (shareToken) {
        try {
          const res = await fetch('/api/share/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token: shareToken }),
          });
          const data = await res.json();
          if (cancelled) return;
          if (!res.ok || !data.ok || !data.config || !projects[data.config.projectId]) {
            setShareState({
              status: 'invalid',
              config: null,
              error: data?.error || 'This share link is invalid or has expired.',
            });
            return;
          }

          const cfg = data.config;
          const targetProj = projects[cfg.projectId];
          const sampleDef = VILLAGE_SAMPLES[cfg.projectId];

          setShareState({ status: 'valid', config: cfg, error: '' });
          setActiveProjectId(cfg.projectId);
          setActiveTab(cfg.tabs === 'villages' ? 'villages' : 'surveyor');
          setViewMode(targetProj.form2?.url?.trim() ? 'split' : 'form1');
          if (cfg.state) {
            setSelectedState(cfg.state);
            if (sampleDef?.groupByField === 'state') {
              setVillageGroupFilter(cfg.state);
            }
          }
          if (cfg.district) {
            setSelectedDistrict(cfg.district);
            setVillageDistrictFilter(cfg.district);
          }
          if (cfg.startDate) setStartDate(cfg.startDate);
          if (cfg.endDate) setEndDate(cfg.endDate);

          document.title = `${targetProj.label} — Survey Tracker`;
          const cachedShare = loadShareSessionCache(shareToken);
          if (cachedShare && cachedShare.projectId === cfg.projectId) {
            setProjectData((prev) => ({
              ...prev,
              [cfg.projectId]: {
                ...prev[cfg.projectId],
                form1Records: cachedShare.form1Records || [],
                form2Records: cachedShare.form2Records || [],
                lastSyncedAt: cachedShare.lastSyncedAt || null,
                form1Status: cachedShare.form1Status || null,
                form2Status: cachedShare.form2Status || null,
                loading: false,
              },
            }));
          }
          await syncProject(cfg.projectId, targetProj);
        } catch {
          if (!cancelled) {
            setShareState({
              status: 'invalid',
              config: null,
              error: 'Unable to verify this share link. Please try again later.',
            });
          }
        }
        return;
      }

      // Normal mode: check Google OAuth hash callback first, then /api/auth/me
      try {
        const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
        const oauthAccessToken = hashParams.get('access_token');
        const oauthErrorDesc = hashParams.get('error_description');

        if (oauthAccessToken || oauthErrorDesc) {
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
        }

        if (oauthAccessToken) {
          const sRes = await fetch('/api/auth/supabase-session', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ access_token: oauthAccessToken }),
          });
          const sData = await sRes.json();
          if (cancelled) return;
          if (sRes.ok && sData.ok && sData.user) {
            setAuthState({
              status: 'authenticated',
              user: sData.user,
              supabaseUrl: '',
              googleAuthEnabled: true,
              error: '',
            });
            await startNormalProjectSync();
            return;
          }
          // Fall through to /api/auth/me to fetch config & show error on LoginScreen
          const meRes = await fetch('/api/auth/me');
          const meData = await meRes.json().catch(() => ({}));
          if (cancelled) return;
          setAuthState({
            status: 'unauthenticated',
            user: null,
            supabaseUrl: meData.supabaseUrl || '',
            googleAuthEnabled: Boolean(meData.googleAuthEnabled),
            error: sData.error || 'Your Google account is not authorized to access this dashboard.',
          });
          return;
        }

        const meRes = await fetch('/api/auth/me');
        const meData = await meRes.json();
        if (cancelled) return;

        if (meData.authenticated && meData.user) {
          setAuthState({
            status: 'authenticated',
            user: meData.user,
            supabaseUrl: meData.supabaseUrl || '',
            googleAuthEnabled: Boolean(meData.googleAuthEnabled),
            error: '',
          });
          await startNormalProjectSync();
        } else {
          setAuthState({
            status: 'unauthenticated',
            user: null,
            supabaseUrl: meData.supabaseUrl || '',
            googleAuthEnabled: Boolean(meData.googleAuthEnabled),
            error: oauthErrorDesc || '',
          });
        }
      } catch {
        if (!cancelled) {
          setAuthState({
            status: 'unauthenticated',
            user: null,
            supabaseUrl: '',
            googleAuthEnabled: false,
            error: 'Could not verify session. Please sign in.',
          });
        }
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    try {
      localStorage.removeItem(DATA_CACHE_KEY);
    } catch {
      // ignore
    }
    setProjectData(createEmptyProjectCache());
    setAuthState((prev) => ({
      ...prev,
      status: 'unauthenticated',
      user: null,
      error: '',
    }));
  };

  const handleSwitchProject = (nextId) => {
    setActiveProjectId(nextId);
    setSearchQuery('');
    setSelectedState('');
    setSelectedDistrict('');
    setStartDate('');
    setEndDate('');
    setVillageGroupFilter('all');
    setVillageDistrictFilter('all');
    setVillageStatusFilter('all');
    setVillageSearchQuery('');
    setVillageSortBy('default');
    if (!projects[nextId].form2?.url?.trim()) {
      setViewMode('form1');
    } else if (viewMode === 'form1' || viewMode === 'form2') {
      setViewMode('split');
    }
    const nextCache = projectData[nextId];
    if (nextCache && !nextCache.loading && !nextCache.lastSyncedAt) {
      syncProject(nextId, projects[nextId]);
    }
  };

  const handleStateChange = (nextState) => {
    setSelectedState(nextState);
    setSelectedDistrict('');
  };

  const clearAllFilters = () => {
    if (!shareConfig?.state) setSelectedState('');
    if (!shareConfig?.district) setSelectedDistrict('');
    setSearchQuery('');
    if (!shareConfig?.startDate) setStartDate('');
    if (!shareConfig?.endDate) setEndDate('');
  };

  const handleSaveAndFetch = ({ form1, form2 }) => {
    const updatedProject = { ...activeProject, form1, form2 };
    const nextProjects = { ...projects, [activeProjectId]: updatedProject };
    setProjects(nextProjects);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextProjects));
    } catch {
      // ignore storage quota
    }
    setIsModalOpen(false);
    syncProject(activeProjectId, updatedProject, { forceRefresh: true });
  };

  const handleSort = (columnKey) => {
    if (sortBy === columnKey) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(columnKey);
      setSortDir(columnKey === 'surveyor' ? 'asc' : 'desc');
    }
  };

  const handleVillageSort = (columnKey) => {
    if (villageSortBy === columnKey) {
      setVillageSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setVillageSortBy(columnKey);
      setVillageSortDir(columnKey === 'name' || columnKey === 'district' ? 'asc' : 'desc');
    }
  };

  const applyQuickRange = (daysBack) => {
    if (daysBack === null) {
      setStartDate('');
      setEndDate('');
      return;
    }
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - (daysBack - 1));
    const fmt = (d) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    setStartDate(fmt(start));
    setEndDate(fmt(end));
  };

  const locationOptions = useMemo(
    () =>
      extractLocationOptions({
        form1Records: activeCache.form1Records,
        form2Records: activeCache.form2Records,
        form1Config: activeProject.form1,
        form2Config: activeProject.form2,
        selectedState,
      }),
    [
      activeCache.form1Records,
      activeCache.form2Records,
      activeProject.form1,
      activeProject.form2,
      selectedState,
    ]
  );

  const matrix = useMemo(
    () =>
      buildSurveyorMatrix({
        form1Records: activeCache.form1Records,
        form2Records: activeCache.form2Records,
        form1Config: activeProject.form1,
        form2Config: activeProject.form2,
        startDate,
        endDate,
        selectedState,
        selectedDistrict,
        searchQuery,
        dateOrder,
        sortBy,
        sortDir,
        caseInsensitiveMerge,
      }),
    [
      activeCache.form1Records,
      activeCache.form2Records,
      activeProject.form1,
      activeProject.form2,
      startDate,
      endDate,
      selectedState,
      selectedDistrict,
      searchQuery,
      dateOrder,
      sortBy,
      sortDir,
      caseInsensitiveMerge,
    ]
  );

  const villageComparison = useMemo(
    () =>
      buildVillageComparison({
        projectId: activeProjectId,
        form1Records: activeCache.form1Records,
        form2Records: activeCache.form2Records,
        form1Config: activeProject.form1,
        form2Config: activeProject.form2,
        groupFilter: villageGroupFilter,
        districtFilter: villageDistrictFilter,
        statusFilter: villageStatusFilter,
        searchQuery: villageSearchQuery,
        sortBy: villageSortBy,
        sortDir: villageSortDir,
      }),
    [
      activeProjectId,
      activeCache.form1Records,
      activeCache.form2Records,
      activeProject.form1,
      activeProject.form2,
      villageGroupFilter,
      villageDistrictFilter,
      villageStatusFilter,
      villageSearchQuery,
      villageSortBy,
      villageSortDir,
    ]
  );

  const locationOptionsByProject = useMemo(() => {
    if (shareToken) return {};
    return Object.fromEntries(
      PROJECT_ORDER.map((pid) => {
        const proj = projects[pid];
        const cache = projectData[pid];
        return [
          pid,
          extractLocationOptions({
            form1Records: cache?.form1Records || [],
            form2Records: cache?.form2Records || [],
            form1Config: proj.form1,
            form2Config: proj.form2,
            selectedState: '',
          }),
        ];
      })
    );
  }, [projects, projectData, shareToken]);

  const entityPluralByProject = useMemo(
    () =>
      Object.fromEntries(
        PROJECT_ORDER.map((pid) => [pid, VILLAGE_SAMPLES[pid]?.entityPlural || 'Villages'])
      ),
    []
  );

  const hasActiveFilters = Boolean(
    (!shareConfig?.state && selectedState) ||
      (!shareConfig?.district && selectedDistrict) ||
      searchQuery ||
      (!shareConfig?.startDate && startDate) ||
      (!shareConfig?.endDate && endDate)
  );

  const hasSyncErrors =
    (activeCache.form1Status && !activeCache.form1Status.ok) ||
    (activeCache.form2Status && !activeCache.form2Status.ok);

  const isStaticProject = activeProject.form1?.preset === 'static_json';
  const relativeSyncedLabel = formatRelativeTime(activeCache.lastSyncedAt, nowMs);
  const exactSyncedTitle = activeCache.lastSyncedAt
    ? `Last synced: ${new Date(activeCache.lastSyncedAt).toLocaleString()}`
    : 'Not synced yet';
  const canExport = !isShareMode || shareConfig?.allowExport !== false;
  const allowSurveyorTab = !isShareMode || shareConfig?.tabs !== 'villages';
  const allowVillagesTab = !isShareMode || shareConfig?.tabs !== 'surveyor';
  const showTabSwitcher = !isShareMode || shareConfig?.tabs === 'both';

  // Auth gate for main dashboard (never flash projects before sign-in)
  if (!shareToken && authState.status === 'checking') {
    return (
      <div className="min-h-screen bg-[#F6F7F8] flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-black/[0.08] bg-white px-8 py-7 shadow-sm">
          <RefreshCw className="h-6 w-6 animate-spin text-[#0A5B8D]" strokeWidth={1.75} />
          <p className="text-sm font-medium text-[#14181F]">Checking session...</p>
        </div>
      </div>
    );
  }

  if (!shareToken && authState.status !== 'authenticated') {
    return (
      <LoginScreen
        supabaseUrl={authState.supabaseUrl}
        googleAuthEnabled={authState.googleAuthEnabled}
        initialError={authState.error}
        onLoginSuccess={(user) => {
          setAuthState((prev) => ({ ...prev, status: 'authenticated', user, error: '' }));
          startNormalProjectSync();
        }}
      />
    );
  }

  // Share link verification gate (never flash other projects)
  if (shareState.status === 'verifying') {
    return (
      <div className="min-h-screen bg-[#F6F7F8] flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-black/[0.08] bg-white px-8 py-7 shadow-sm">
          <RefreshCw className="h-6 w-6 animate-spin text-[#0A5B8D]" strokeWidth={1.75} />
          <p className="text-sm font-medium text-[#14181F]">Opening shared dashboard...</p>
        </div>
      </div>
    );
  }

  if (shareState.status === 'invalid') {
    return (
      <div className="min-h-screen bg-[#F6F7F8] flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-2xl border border-black/[0.08] bg-white p-6 sm:p-8 text-center shadow-sm space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <ShieldAlert className="h-6 w-6" strokeWidth={1.75} />
          </div>
          <h1 className="text-base font-semibold text-[#14181F]">Share Link Unavailable</h1>
          <p className="text-xs sm:text-sm text-[#525866] leading-relaxed">
            {shareState.error || 'This link is invalid or has expired.'}
          </p>
          <p className="text-[11px] text-[#68707D] pt-1">
            Please contact the project coordinator for a new link.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F7F8] text-[#14181F] overflow-x-clip">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-black/[0.07] bg-white">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2.5 sm:gap-3 px-3 sm:px-6 py-2.5 sm:py-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <img
              src="/logo.svg"
              alt="IKAAI Surveyor Dashboard"
              className="h-8 w-8 sm:h-9 sm:w-9 rounded-lg select-none shrink-0"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <h1 className="text-sm sm:text-[15px] font-semibold tracking-tight text-[#14181F] truncate">
                  {isShareMode ? activeProject.label : 'Surveyor & Village Tracker'}
                </h1>
                <span
                  title={exactSyncedTitle}
                  className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs text-[#525866] shrink-0"
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${activeCache.loading ? 'bg-[#0A5B8D]' : 'bg-[#0B6B2E]'}`} />
                  {activeCache.loading
                    ? 'Syncing...'
                    : relativeSyncedLabel
                      ? `Synced ${relativeSyncedLabel}`
                      : isStaticProject
                        ? 'Synced'
                        : 'Kobo synced'}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-[#68707D] truncate">
                {isShareMode ? activeProject.subtitle : `${activeProject.label} — ${activeProject.subtitle}`}
              </p>
            </div>
          </div>

          <div className="flex w-full sm:w-auto items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => syncProject(activeProjectId, activeProject, { forceRefresh: true })}
              disabled={activeCache.loading}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-lg border border-black/10 bg-white px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs font-medium text-[#14181F] hover:bg-[#F1F3F5] disabled:opacity-50 transition-colors"
            >
              <RefreshCw className={`h-3.5 w-3.5 shrink-0 ${activeCache.loading ? 'animate-spin text-[#0A5B8D]' : 'text-[#525866]'}`} strokeWidth={1.5} />
              <span>{activeCache.loading ? 'Syncing' : 'Refresh'}</span>
            </button>

            {canExport && (
              <button
                type="button"
                onClick={async () => {
                  if (activeTab === 'villages') {
                    exportVillageCsv({
                      comparison: villageComparison,
                      projectLabel: activeProject.label,
                      hasForm2,
                      form1Name: activeProject.form1.name || 'Form 1',
                      form2Name: activeProject.form2.name || 'Form 2',
                    });
                  } else {
                    let form1Records = activeCache.form1Records;
                    let form2Records = activeCache.form2Records;
                    if (!activeCache.hasFullRecords) {
                      setExportingExcel(true);
                      try {
                        const fullEntry = await syncProject(activeProjectId, activeProject, { full: true });
                        if (fullEntry) {
                          form1Records = fullEntry.form1Records;
                          form2Records = fullEntry.form2Records;
                        }
                      } finally {
                        setExportingExcel(false);
                      }
                    }
                    await exportSubmissionsExcel({
                      form1Records,
                      form2Records,
                      form1Config: activeProject.form1,
                      form2Config: activeProject.form2,
                      hasForm2,
                      viewMode: hasForm2 ? viewMode : 'form1',
                      projectLabel: activeProject.label,
                      filters: {
                        selectedState,
                        selectedDistrict,
                        startDate,
                        endDate,
                        searchQuery,
                      },
                    });
                  }
                }}
                disabled={
                  exportingExcel ||
                  (activeTab === 'surveyor' ? matrix.rows.length === 0 : villageComparison.rows.length === 0)
                }
                title={
                  activeTab === 'villages'
                    ? 'Export village sample status to CSV'
                    : hasActiveFilters
                      ? 'Export filtered form submissions to Excel (.xlsx)'
                      : 'Export all form submissions to Excel (.xlsx)'
                }
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-lg border border-black/10 bg-white px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs font-medium text-[#14181F] hover:bg-[#F1F3F5] disabled:opacity-50 transition-colors"
              >
                <Download className={`h-3.5 w-3.5 shrink-0 ${exportingExcel ? 'animate-pulse text-[#0A5B8D]' : 'text-[#0B6B2E]'}`} strokeWidth={1.5} />
                <span className="sm:hidden">{exportingExcel ? 'Exporting' : 'Export'}</span>
                <span className="hidden sm:inline">
                  {activeTab === 'villages' ? 'Export CSV' : exportingExcel ? 'Exporting...' : 'Export Excel'}
                </span>
              </button>
            )}

            {!isShareMode && (
              <>
                <button
                  type="button"
                  onClick={() => setIsShareModalOpen(true)}
                  title="Create an isolated share link for a single project"
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#0A5B8D]/25 bg-[#0A5B8D]/[0.06] px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs font-medium text-[#0A5B8D] hover:bg-[#0A5B8D]/[0.12] transition-colors"
                >
                  <Share2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                  <span className="sm:hidden">Share</span>
                  <span className="hidden sm:inline">Share Link</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsModalOpen(true)}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0A5B8D] px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-xs font-medium text-white hover:bg-[#084A73] active:scale-[0.99] transition-colors"
                >
                  <Plug className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                  <span className="sm:hidden">APIs</span>
                  <span className="hidden sm:inline">Configure APIs</span>
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  title={authState.user?.email ? `Sign out (${authState.user.email})` : 'Sign out'}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-black/10 bg-white px-2.5 py-1.5 sm:py-2 text-xs font-medium text-[#525866] hover:bg-[#F1F3F5] hover:text-[#14181F] transition-colors"
                >
                  <LogOut className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                  <span className="hidden xl:inline">Sign out</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1600px] px-3 sm:px-6 py-3 sm:py-5 space-y-3 sm:space-y-5">
        {/* Project Switcher (hidden in Share Mode) & View Tabs (Surveyor | Villages) */}
        {(!isShareMode || showTabSwitcher || shareConfig?.state || shareConfig?.district || shareConfig?.startDate || shareConfig?.endDate) && (
          <section className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2.5 sm:gap-3">
            {!isShareMode ? (
              <div className="grid grid-cols-2 sm:inline-flex sm:flex-wrap items-center gap-1.5 rounded-xl border border-black/[0.08] bg-white p-1 w-full sm:w-auto">
                {PROJECT_ORDER.map((pid) => {
                  const proj = projects[pid];
                  const cache = projectData[pid];
                  const isActive = activeProjectId === pid;
                  const totalCount = (cache.form1Records?.length || 0) + (cache.form2Records?.length || 0);

                  return (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => handleSwitchProject(pid)}
                      className={`inline-flex items-center justify-between sm:justify-start gap-2 sm:gap-2.5 rounded-lg px-2.5 sm:px-3.5 py-2 text-left transition-colors min-w-0 ${
                        isActive
                          ? 'bg-[#0A5B8D] text-white'
                          : 'text-[#14181F] hover:bg-[#F1F3F5]'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Building2 className={`h-4 w-4 shrink-0 hidden sm:block ${isActive ? 'text-white/85' : 'text-[#525866]'}`} strokeWidth={1.5} />
                        <div className="flex flex-col leading-tight min-w-0">
                          <span className="text-xs font-semibold truncate">{proj.label}</span>
                          <span className={`hidden sm:inline text-[11px] truncate ${isActive ? 'text-white/80' : 'text-[#68707D]'}`}>
                            {proj.subtitle}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-medium tabular-nums ${
                          isActive ? 'bg-white/15 text-white' : 'bg-[#F1F3F5] text-[#525866]'
                        }`}
                      >
                        {cache.loading ? '—' : totalCount.toLocaleString()}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-1.5">
                {shareConfig?.state && (
                  <span className="inline-flex items-center gap-1 rounded-lg border border-black/[0.08] bg-white px-2.5 py-1 text-xs font-medium text-[#14181F]">
                    <Lock className="h-3 w-3 text-[#0A5B8D]" />
                    State: {shareConfig.state}
                  </span>
                )}
                {shareConfig?.district && (
                  <span className="inline-flex items-center gap-1 rounded-lg border border-black/[0.08] bg-white px-2.5 py-1 text-xs font-medium text-[#14181F]">
                    <Lock className="h-3 w-3 text-[#0A5B8D]" />
                    District: {shareConfig.district}
                  </span>
                )}
                {(shareConfig?.startDate || shareConfig?.endDate) && (
                  <span className="inline-flex items-center gap-1 rounded-lg border border-black/[0.08] bg-white px-2.5 py-1 text-xs font-medium text-[#14181F]">
                    <Lock className="h-3 w-3 text-[#0A5B8D]" />
                    Dates: {shareConfig.startDate || 'Start'} → {shareConfig.endDate || 'Latest'}
                  </span>
                )}
              </div>
            )}

            {showTabSwitcher && (
              <div className="flex items-center gap-3 w-full sm:w-auto">
                {/* Primary Tabs: Surveyor | Villages */}
                <div className="grid grid-cols-2 sm:inline-flex items-center gap-1 rounded-xl border border-black/[0.08] bg-white p-1 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setActiveTab('surveyor')}
                    className={`inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
                      activeTab === 'surveyor'
                        ? 'bg-[#14181F] text-white'
                        : 'text-[#525866] hover:bg-[#F1F3F5] hover:text-[#14181F]'
                    }`}
                  >
                    <Users className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Surveyor</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('villages')}
                    className={`inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
                      activeTab === 'villages'
                        ? 'bg-[#14181F] text-white'
                        : 'text-[#525866] hover:bg-[#F1F3F5] hover:text-[#14181F]'
                    }`}
                  >
                    <MapPin className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>{villageComparison.entityPlural || 'Villages'}</span>
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[11px] font-medium tabular-nums ${
                        activeTab === 'villages'
                          ? 'bg-white/15 text-white'
                          : 'bg-[#F1F3F5] text-[#525866]'
                      }`}
                    >
                      {villageComparison.summary.completedCount}/{villageComparison.summary.totalSampleVillages}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* Sync Error Alert */}
        {hasSyncErrors && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-900 space-y-1">
            <div className="flex items-center gap-2 font-semibold">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              <span>One or more APIs failed to sync</span>
            </div>
            {activeCache.form1Status && !activeCache.form1Status.ok && (
              <p>
                <strong>{activeProject.form1.name}:</strong> {activeCache.form1Status.error}
              </p>
            )}
            {activeCache.form2Status && !activeCache.form2Status.ok && (
              <p>
                <strong>{activeProject.form2.name}:</strong> {activeCache.form2Status.error}
              </p>
            )}
          </div>
        )}

        {/* TAB 1: SURVEYOR DAILY SUBMISSIONS */}
        {activeTab === 'surveyor' && allowSurveyorTab && (
          <>
        {/* KPI Cards */}
        <section className={`grid grid-cols-2 ${hasForm2 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-2 sm:gap-3`}>
          <div className={`rounded-xl border border-black/[0.08] bg-white p-3 sm:p-5 ${!hasForm2 ? 'col-span-2 lg:col-span-1' : ''}`}>
            <span className="text-[11px] sm:text-xs font-medium text-[#525866] block truncate">
              {hasForm2 ? 'Combined submissions' : 'Total submissions'}
            </span>
            <p className="mt-1 sm:mt-2 text-xl sm:text-2xl font-semibold tracking-tight tabular-nums text-[#14181F]">
              {matrix.summary.grandTotal.toLocaleString()}
            </p>
            <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs text-[#68707D] tabular-nums truncate">
              Avg {matrix.summary.avgPerDay.toLocaleString()}/d · {matrix.summary.totalDays} days
            </p>
          </div>

          <div className="rounded-xl border border-black/[0.08] bg-white p-3 sm:p-5">
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[11px] sm:text-xs font-medium text-[#525866] truncate" title={activeProject.form1.name}>
                <span className="sm:hidden">{activeProject.form1.name.split(' - ').pop() || 'Form 1'}</span>
                <span className="hidden sm:inline">{activeProject.form1.name || 'Form 1'}</span>
              </span>
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#0A5B8D]" />
            </div>
            <p className="mt-1 sm:mt-2 text-xl sm:text-2xl font-semibold tracking-tight tabular-nums text-[#0A5B8D]">
              {matrix.summary.totalForm1.toLocaleString()}
            </p>
            <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs text-[#68707D] tabular-nums">
              {matrix.summary.grandTotal > 0
                ? `${Math.round((matrix.summary.totalForm1 / matrix.summary.grandTotal) * 100)}% of total`
                : '0% of total'}
            </p>
          </div>

          {hasForm2 && (
            <div className="rounded-xl border border-black/[0.08] bg-white p-3 sm:p-5">
              <div className="flex items-center justify-between gap-1.5">
                <span className="text-[11px] sm:text-xs font-medium text-[#525866] truncate" title={activeProject.form2.name}>
                  <span className="sm:hidden">{activeProject.form2.name.split(' - ').pop() || 'Form 2'}</span>
                  <span className="hidden sm:inline">{activeProject.form2.name || 'Form 2'}</span>
                </span>
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#0B6B2E]" />
              </div>
              <p className="mt-1 sm:mt-2 text-xl sm:text-2xl font-semibold tracking-tight tabular-nums text-[#0B6B2E]">
                {matrix.summary.totalForm2.toLocaleString()}
              </p>
              <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs text-[#68707D] tabular-nums">
                {matrix.summary.grandTotal > 0
                  ? `${Math.round((matrix.summary.totalForm2 / matrix.summary.grandTotal) * 100)}% of total`
                  : '0% of total'}
              </p>
            </div>
          )}

          <div className="rounded-xl border border-black/[0.08] bg-white p-3 sm:p-5">
            <span className="text-[11px] sm:text-xs font-medium text-[#525866] block truncate">Active surveyors</span>
            <p className="mt-1 sm:mt-2 text-xl sm:text-2xl font-semibold tracking-tight tabular-nums text-[#14181F]">
              {matrix.summary.activeSurveyors.toLocaleString()}
            </p>
            <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs text-[#68707D] truncate" title={exactSyncedTitle}>
              {relativeSyncedLabel
                ? `Synced ${relativeSyncedLabel}`
                : activeCache.loading
                  ? 'Syncing...'
                  : 'Not synced'}
            </p>
          </div>
        </section>

        {/* Controls Bar */}
        <section className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2.5 sm:gap-3 rounded-xl border border-black/[0.08] bg-white p-2.5 sm:p-3">
          {hasForm2 ? (
            <div className="grid grid-cols-2 sm:inline-flex rounded-lg bg-[#F1F3F5] p-1 w-full sm:w-auto gap-0.5 sm:gap-0">
              {[
                { id: 'split', label: 'Split (F1 / F2)' },
                { id: 'combined', label: 'Combined' },
                { id: 'form1', label: activeProject.form1.name.split(' - ').pop() || 'Form 1' },
                { id: 'form2', label: activeProject.form2.name.split(' - ').pop() || 'Form 2' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setViewMode(tab.id)}
                  className={`rounded-md px-2.5 sm:px-3 py-1.5 text-xs font-medium transition-colors truncate ${
                    viewMode === tab.id
                      ? 'bg-white text-[#14181F] border border-black/[0.06]'
                      : 'text-[#525866] hover:text-[#14181F]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#14181F] min-w-0">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#0A5B8D]" />
              <span className="truncate">{activeProject.form1.name}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 w-full sm:w-auto">
            {(!shareConfig?.state || !shareConfig?.district) && (
              <div className="grid grid-cols-2 sm:flex items-center gap-2">
                {!shareConfig?.state && (
                  <select
                    value={selectedState}
                    onChange={(e) => handleStateChange(e.target.value)}
                    aria-label="Filter by State"
                    className="min-w-0 w-full sm:w-auto rounded-lg border border-black/10 bg-[#F8F9FA] px-2.5 sm:px-3 py-1.5 text-xs font-medium text-[#14181F] focus:border-[#0A5B8D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0A5B8D]/20"
                  >
                    <option value="">All states</option>
                    {locationOptions.states.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                )}

                {!shareConfig?.district && (
                  <select
                    value={selectedDistrict}
                    onChange={(e) => setSelectedDistrict(e.target.value)}
                    aria-label="Filter by District"
                    className="min-w-0 w-full sm:w-auto rounded-lg border border-black/10 bg-[#F8F9FA] px-2.5 sm:px-3 py-1.5 text-xs font-medium text-[#14181F] focus:border-[#0A5B8D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0A5B8D]/20"
                  >
                    <option value="">All districts</option>
                    {locationOptions.districts.map((dist) => (
                      <option key={dist} value={dist}>
                        {dist}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}

            <div className="relative w-full sm:w-40">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#68707D]" strokeWidth={1.5} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search surveyor"
                className="w-full rounded-lg border border-black/10 bg-[#F8F9FA] pl-8 pr-7 py-1.5 text-xs text-[#14181F] placeholder:text-[#68707D] focus:border-[#0A5B8D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0A5B8D]/20"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#68707D] hover:text-[#14181F]"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                </button>
              )}
            </div>

            {!(shareConfig?.startDate || shareConfig?.endDate) && (
              <>
                <div className="flex items-center gap-1.5 rounded-lg border border-black/10 bg-[#F8F9FA] px-2 sm:px-2.5 py-1.5 sm:py-1 w-full sm:w-auto">
                  <Calendar className="h-3.5 w-3.5 shrink-0 text-[#68707D]" strokeWidth={1.5} />
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    aria-label="Start date"
                    className="min-w-0 flex-1 sm:flex-none bg-transparent text-xs text-[#14181F] focus:outline-none"
                  />
                  <span className="text-xs text-[#9AA5B1] shrink-0">→</span>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    aria-label="End date"
                    className="min-w-0 flex-1 sm:flex-none bg-transparent text-xs text-[#14181F] focus:outline-none"
                  />
                </div>

                <div className="hidden xl:flex items-center gap-1">
                  {[
                    { label: 'All', days: null },
                    { label: '7d', days: 7 },
                    { label: '14d', days: 14 },
                    { label: '30d', days: 30 },
                  ].map((q) => (
                    <button
                      key={q.label}
                      type="button"
                      onClick={() => applyQuickRange(q.days)}
                      className="rounded-md border border-black/[0.08] bg-white px-2 py-1 text-[11px] font-medium text-[#525866] hover:bg-[#F1F3F5] hover:text-[#14181F] transition-colors"
                    >
                      {q.label}
                    </button>
                  ))}
                </div>
              </>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDateOrder((o) => (o === 'desc' ? 'asc' : 'desc'))}
                title="Toggle date column order"
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1 rounded-lg border border-black/10 bg-white px-2.5 py-1.5 text-xs font-medium text-[#525866] hover:bg-[#F1F3F5] hover:text-[#14181F] transition-colors"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                {dateOrder === 'desc' ? 'Newest first' : 'Oldest first'}
              </button>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="inline-flex items-center justify-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100 transition-colors"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Clear
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Legend + Case-Insensitive Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] sm:text-xs text-[#525866]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#0A5B8D]" />
              <strong className="font-medium text-[#14181F]">Form 1:</strong> {activeProject.form1.name}
            </span>
            {hasForm2 && (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-[#0B6B2E]" />
                  <strong className="font-medium text-[#14181F]">Form 2:</strong> {activeProject.form2.name}
                </span>
                {viewMode === 'split' && (
                  <span className="text-[#68707D]">
                    Cell format: <strong className="font-medium text-[#14181F]">Total</strong> (
                    <span className="text-[#0A5B8D]">F1</span> / <span className="text-[#0B6B2E]">F2</span>)
                  </span>
                )}
              </>
            )}
          </div>

          <label className="inline-flex cursor-pointer items-center gap-1.5 select-none">
            <input
              type="checkbox"
              checked={caseInsensitiveMerge}
              onChange={(e) => setCaseInsensitiveMerge(e.target.checked)}
              className="rounded border-black/20 text-[#0A5B8D] focus:ring-[#0A5B8D]"
            />
            <span>Merge surveyor names ignoring capitalization</span>
          </label>
        </div>

        {/* Main Surveyor x Date Matrix */}
        <MatrixTable
          matrix={matrix}
          viewMode={viewMode}
          form1Name={activeProject.form1.name || 'Form 1'}
          form2Name={activeProject.form2.name || 'Form 2'}
          hasForm2={hasForm2}
          sortBy={sortBy}
          sortDir={sortDir}
          onSort={handleSort}
        />
          </>
        )}

        {/* TAB 2: VILLAGES VS SAMPLE TARGETS */}
        {activeTab === 'villages' && allowVillagesTab && (
          <VillageTracker
            comparison={villageComparison}
            hasForm2={hasForm2}
            form1Name={activeProject.form1.name || 'Form 1'}
            form2Name={activeProject.form2.name || 'Form 2'}
            groupFilter={villageGroupFilter}
            onGroupFilterChange={setVillageGroupFilter}
            districtFilter={villageDistrictFilter}
            onDistrictFilterChange={setVillageDistrictFilter}
            statusFilter={villageStatusFilter}
            onStatusFilterChange={setVillageStatusFilter}
            searchQuery={villageSearchQuery}
            onSearchQueryChange={setVillageSearchQuery}
            sortBy={villageSortBy}
            sortDir={villageSortDir}
            onSort={handleVillageSort}
            lockStateFilter={Boolean(shareConfig?.state)}
            lockDistrictFilter={Boolean(shareConfig?.district)}
          />
        )}
      </main>

      {/* API Connection & Share Modals (Admin only, lazy-loaded) */}
      {!isShareMode && (
        <Suspense fallback={null}>
          {isModalOpen && (
            <ApiConfigModal
              isOpen={isModalOpen}
              onClose={() => setIsModalOpen(false)}
              projectLabel={activeProject.label}
              initialConfig={{ form1: activeProject.form1, form2: activeProject.form2 }}
              onSaveAndFetch={handleSaveAndFetch}
            />
          )}
          {isShareModalOpen && (
            <ShareLinkModal
              isOpen={isShareModalOpen}
              onClose={() => setIsShareModalOpen(false)}
              projects={projects}
              projectOrder={PROJECT_ORDER}
              activeProjectId={activeProjectId}
              locationOptionsByProject={locationOptionsByProject}
              entityPluralByProject={entityPluralByProject}
            />
          )}
        </Suspense>
      )}
    </div>
  );
}
