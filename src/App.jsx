import React, { useState, useEffect, useMemo, useCallback } from 'react';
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
} from 'lucide-react';
import ApiConfigModal from './components/ApiConfigModal';
import MatrixTable from './components/MatrixTable';
import VillageTracker from './components/VillageTracker';
import {
  buildSurveyorMatrix,
  extractLocationOptions,
  exportSubmissionsExcel,
} from './utils/dataProcessor';
import { buildVillageComparison, exportVillageCsv } from './utils/villageProcessor';

const STORAGE_KEY = 'surveyor_dashboard_projects_v2';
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
};

const PROJECT_ORDER = ['akrsp', 'cfi'];

function loadSavedProjects() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROJECTS;
    const parsed = JSON.parse(raw);
    return {
      akrsp: {
        ...DEFAULT_PROJECTS.akrsp,
        ...(parsed.akrsp || {}),
        form1: { ...DEFAULT_PROJECTS.akrsp.form1, ...(parsed.akrsp?.form1 || {}) },
        form2: { ...DEFAULT_PROJECTS.akrsp.form2, ...(parsed.akrsp?.form2 || {}) },
      },
      cfi: {
        ...DEFAULT_PROJECTS.cfi,
        ...(parsed.cfi || {}),
        form1: { ...DEFAULT_PROJECTS.cfi.form1, ...(parsed.cfi?.form1 || {}) },
        form2: { ...DEFAULT_PROJECTS.cfi.form2, ...(parsed.cfi?.form2 || {}) },
      },
    };
  } catch {
    return DEFAULT_PROJECTS;
  }
}

export default function App() {
  const [projects, setProjects] = useState(loadSavedProjects);
  const [activeProjectId, setActiveProjectId] = useState('akrsp');
  const [activeTab, setActiveTab] = useState('surveyor'); // 'surveyor' | 'villages'
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Per-project fetched data cache
  const [projectData, setProjectData] = useState({
    akrsp: { form1Records: [], form2Records: [], loading: false, lastSyncedAt: null, form1Status: null, form2Status: null },
    cfi: { form1Records: [], form2Records: [], loading: false, lastSyncedAt: null, form1Status: null, form2Status: null },
  });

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

  const syncProject = useCallback(async (projectId, customProjectCfg) => {
    const cfg = customProjectCfg || projects[projectId];
    if (!cfg) return;

    setProjectData((prev) => ({
      ...prev,
      [projectId]: { ...prev[projectId], loading: true },
    }));

    const fetchOne = async (formCfg) => {
      if (!formCfg?.url?.trim()) {
        return { ok: true, records: [], count: 0, skipped: true };
      }
      try {
        const res = await fetch('/api/proxy-fetch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...formCfg, paginate: true, maxPages: 25 }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          return { ok: false, records: [], count: 0, error: data.error || `HTTP ${res.status}` };
        }
        return {
          ok: true,
          records: data.records || [],
          count: data.totalFetched ?? (data.records?.length || 0),
        };
      } catch (err) {
        return { ok: false, records: [], count: 0, error: err.message };
      }
    };

    const [r1, r2] = await Promise.all([fetchOne(cfg.form1), fetchOne(cfg.form2)]);

    setProjectData((prev) => ({
      ...prev,
      [projectId]: {
        form1Records: r1.records,
        form2Records: r2.records,
        loading: false,
        lastSyncedAt: new Date().toISOString(),
        form1Status: r1.skipped ? null : { ok: r1.ok, count: r1.count, error: r1.error },
        form2Status: r2.skipped ? null : { ok: r2.ok, count: r2.count, error: r2.error },
      },
    }));
  }, [projects]);

  // Initial sync for both projects so switching between AKRSP and Child Fund India is instant
  useEffect(() => {
    syncProject('akrsp', projects.akrsp);
    syncProject('cfi', projects.cfi);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
  };

  const handleStateChange = (nextState) => {
    setSelectedState(nextState);
    setSelectedDistrict('');
  };

  const clearAllFilters = () => {
    setSelectedState('');
    setSelectedDistrict('');
    setSearchQuery('');
    setStartDate('');
    setEndDate('');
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
    syncProject(activeProjectId, updatedProject);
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

  const hasActiveFilters = Boolean(selectedState || selectedDistrict || searchQuery || startDate || endDate);

  const hasSyncErrors =
    (activeCache.form1Status && !activeCache.form1Status.ok) ||
    (activeCache.form2Status && !activeCache.form2Status.ok);

  return (
    <div className="min-h-screen bg-[#F6F7F8] text-[#14181F]">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-black/[0.07] bg-white">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-6 py-3">
          <div className="flex items-center gap-3">
            <img
              src="/logo.svg"
              alt="IKAAI Surveyor Dashboard"
              className="h-9 w-9 rounded-lg select-none"
            />
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-[15px] font-semibold tracking-tight text-[#14181F]">
                  Surveyor &amp; Village Tracker
                </h1>
                <span className="inline-flex items-center gap-1.5 text-xs text-[#525866]">
                  <span className={`h-1.5 w-1.5 rounded-full ${activeCache.loading ? 'bg-[#0A5B8D]' : 'bg-[#0B6B2E]'}`} />
                  {activeCache.loading ? 'Syncing' : 'Kobo synced'}
                </span>
              </div>
              <p className="text-xs text-[#68707D]">
                {activeProject.label} — {activeProject.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => syncProject(activeProjectId, activeProject)}
              disabled={activeCache.loading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-black/10 bg-white px-3 py-2 text-xs font-medium text-[#14181F] hover:bg-[#F1F3F5] disabled:opacity-50 transition-colors"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${activeCache.loading ? 'animate-spin text-[#0A5B8D]' : 'text-[#525866]'}`} strokeWidth={1.5} />
              {activeCache.loading ? 'Syncing' : 'Refresh'}
            </button>

            <button
              type="button"
              onClick={() => {
                if (activeTab === 'villages') {
                  exportVillageCsv({
                    comparison: villageComparison,
                    projectLabel: activeProject.label,
                    hasForm2,
                    form1Name: activeProject.form1.name || 'Form 1',
                    form2Name: activeProject.form2.name || 'Form 2',
                  });
                } else {
                  exportSubmissionsExcel({
                    form1Records: activeCache.form1Records,
                    form2Records: activeCache.form2Records,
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
              disabled={activeTab === 'surveyor' ? matrix.rows.length === 0 : villageComparison.rows.length === 0}
              title={
                activeTab === 'villages'
                  ? 'Export village sample status to CSV'
                  : hasActiveFilters
                    ? 'Export filtered form submissions to Excel (.xlsx)'
                    : 'Export all form submissions to Excel (.xlsx)'
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-black/10 bg-white px-3 py-2 text-xs font-medium text-[#14181F] hover:bg-[#F1F3F5] disabled:opacity-50 transition-colors"
            >
              <Download className="h-3.5 w-3.5 text-[#0B6B2E]" strokeWidth={1.5} />
              {activeTab === 'villages' ? 'Export CSV' : 'Export Excel'}
            </button>

            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A5B8D] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#084A73] active:scale-[0.99] transition-colors"
            >
              <Plug className="h-3.5 w-3.5" strokeWidth={1.5} />
              Configure APIs
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1600px] px-6 py-5 space-y-5">
        {/* Project Switcher (AKRSP | Child Fund India) & View Tabs (Surveyor | Villages) */}
        <section className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-black/[0.08] bg-white p-1">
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
                  className={`inline-flex items-center gap-2.5 rounded-lg px-3.5 py-2 text-left transition-colors ${
                    isActive
                      ? 'bg-[#0A5B8D] text-white'
                      : 'text-[#14181F] hover:bg-[#F1F3F5]'
                  }`}
                >
                  <Building2 className={`h-4 w-4 ${isActive ? 'text-white/85' : 'text-[#525866]'}`} strokeWidth={1.5} />
                  <div className="flex flex-col leading-tight">
                    <span className="text-xs font-semibold">{proj.label}</span>
                    <span className={`text-[11px] ${isActive ? 'text-white/80' : 'text-[#68707D]'}`}>
                      {proj.subtitle}
                    </span>
                  </div>
                  <span
                    className={`ml-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium tabular-nums ${
                      isActive ? 'bg-white/15 text-white' : 'bg-[#F1F3F5] text-[#525866]'
                    }`}
                  >
                    {cache.loading ? '—' : totalCount.toLocaleString()}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Primary Tabs: Surveyor | Villages */}
            <div className="inline-flex items-center gap-1 rounded-xl border border-black/[0.08] bg-white p-1">
              <button
                type="button"
                onClick={() => setActiveTab('surveyor')}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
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
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
                  activeTab === 'villages'
                    ? 'bg-[#14181F] text-white'
                    : 'text-[#525866] hover:bg-[#F1F3F5] hover:text-[#14181F]'
                }`}
              >
                <MapPin className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Villages</span>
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
        </section>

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
        {activeTab === 'surveyor' && (
          <>
        {/* KPI Cards */}
        <section className={`grid grid-cols-1 sm:grid-cols-2 ${hasForm2 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-3`}>
          <div className="rounded-xl border border-black/[0.08] bg-white p-5">
            <span className="text-xs font-medium text-[#525866]">
              {hasForm2 ? 'Combined submissions' : 'Total submissions'}
            </span>
            <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-[#14181F]">
              {matrix.summary.grandTotal.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-[#68707D] tabular-nums">
              Avg {matrix.summary.avgPerDay.toLocaleString()} / day across {matrix.summary.totalDays} days
            </p>
          </div>

          <div className="rounded-xl border border-black/[0.08] bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#525866] truncate" title={activeProject.form1.name}>
                {activeProject.form1.name || 'Form 1'}
              </span>
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#0A5B8D]" />
            </div>
            <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-[#0A5B8D]">
              {matrix.summary.totalForm1.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-[#68707D] tabular-nums">
              {matrix.summary.grandTotal > 0
                ? `${Math.round((matrix.summary.totalForm1 / matrix.summary.grandTotal) * 100)}% of total`
                : '0% of total'}
            </p>
          </div>

          {hasForm2 && (
            <div className="rounded-xl border border-black/[0.08] bg-white p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#525866] truncate" title={activeProject.form2.name}>
                  {activeProject.form2.name || 'Form 2'}
                </span>
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#0B6B2E]" />
              </div>
              <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-[#0B6B2E]">
                {matrix.summary.totalForm2.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-[#68707D] tabular-nums">
                {matrix.summary.grandTotal > 0
                  ? `${Math.round((matrix.summary.totalForm2 / matrix.summary.grandTotal) * 100)}% of total`
                  : '0% of total'}
              </p>
            </div>
          )}

          <div className="rounded-xl border border-black/[0.08] bg-white p-5">
            <span className="text-xs font-medium text-[#525866]">Active surveyors</span>
            <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-[#14181F]">
              {matrix.summary.activeSurveyors.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-[#68707D]">
              {activeCache.lastSyncedAt
                ? `Synced ${new Date(activeCache.lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                : 'Syncing'}
            </p>
          </div>
        </section>

        {/* Controls Bar */}
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-black/[0.08] bg-white p-3">
          {hasForm2 ? (
            <div className="inline-flex rounded-lg bg-[#F1F3F5] p-1">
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
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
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
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#14181F]">
              <span className="h-2 w-2 rounded-full bg-[#0A5B8D]" />
              <span>{activeProject.form1.name}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedState}
              onChange={(e) => handleStateChange(e.target.value)}
              aria-label="Filter by State"
              className="rounded-lg border border-black/10 bg-[#F8F9FA] px-3 py-1.5 text-xs font-medium text-[#14181F] focus:border-[#0A5B8D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0A5B8D]/20"
            >
              <option value="">All states</option>
              {locationOptions.states.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              aria-label="Filter by District"
              className="rounded-lg border border-black/10 bg-[#F8F9FA] px-3 py-1.5 text-xs font-medium text-[#14181F] focus:border-[#0A5B8D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0A5B8D]/20"
            >
              <option value="">All districts</option>
              {locationOptions.districts.map((dist) => (
                <option key={dist} value={dist}>
                  {dist}
                </option>
              ))}
            </select>

            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#68707D]" strokeWidth={1.5} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search surveyor"
                className="w-40 rounded-lg border border-black/10 bg-[#F8F9FA] pl-8 pr-7 py-1.5 text-xs text-[#14181F] placeholder:text-[#68707D] focus:border-[#0A5B8D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0A5B8D]/20"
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

            <div className="flex items-center gap-1.5 rounded-lg border border-black/10 bg-[#F8F9FA] px-2.5 py-1">
              <Calendar className="h-3.5 w-3.5 text-[#68707D]" strokeWidth={1.5} />
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                aria-label="Start date"
                className="bg-transparent text-xs text-[#14181F] focus:outline-none"
              />
              <span className="text-xs text-[#9AA5B1]">→</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                aria-label="End date"
                className="bg-transparent text-xs text-[#14181F] focus:outline-none"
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

            <button
              type="button"
              onClick={() => setDateOrder((o) => (o === 'desc' ? 'asc' : 'desc'))}
              title="Toggle date column order"
              className="inline-flex items-center gap-1 rounded-lg border border-black/10 bg-white px-2.5 py-1.5 text-xs font-medium text-[#525866] hover:bg-[#F1F3F5] hover:text-[#14181F] transition-colors"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              {dateOrder === 'desc' ? 'Newest first' : 'Oldest first'}
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100 transition-colors"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                Clear
              </button>
            )}
          </div>
        </section>

        {/* Legend + Case-Insensitive Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#525866]">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#0A5B8D]" />
              <strong className="font-medium text-[#14181F]">Form 1:</strong> {activeProject.form1.name}
            </span>
            {hasForm2 && (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#0B6B2E]" />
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
        {activeTab === 'villages' && (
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
          />
        )}
      </main>

      {/* API Connection Modal */}
      <ApiConfigModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        projectLabel={activeProject.label}
        initialConfig={{ form1: activeProject.form1, form2: activeProject.form2 }}
        onSaveAndFetch={handleSaveAndFetch}
      />
    </div>
  );
}
