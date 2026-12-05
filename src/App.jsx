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
  Radio,
  ShieldCheck,
} from 'lucide-react';
import ApiConfigModal from './components/ApiConfigModal';
import MatrixTable from './components/MatrixTable';
import VillageTracker from './components/VillageTracker';
import QualityDashboard from './components/QualityDashboard';
import {
  buildSurveyorMatrix,
  extractLocationOptions,
  exportSubmissionsExcel,
  getFieldValue,
} from './utils/dataProcessor';
import { buildVillageComparison, exportVillageCsv } from './utils/villageProcessor';
import { VILLAGE_SAMPLES } from './data/villageSamples';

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
  const [autoRefresh, setAutoRefresh] = useState(false);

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

  // Optional Live Auto-Refresh every 60s during active field hours
  useEffect(() => {
    if (!autoRefresh) return undefined;
    const id = setInterval(() => {
      if (!document.hidden) {
        syncProject(activeProjectId, activeProject);
      }
    }, 60000);
    return () => clearInterval(id);
  }, [autoRefresh, activeProjectId, activeProject, syncProject]);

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

  const fmtDate = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  const applyQuickPreset = (preset) => {
    if (preset === 'all') {
      setStartDate('');
      setEndDate('');
      return;
    }
    const today = new Date();
    if (preset === 'today') {
      const s = fmtDate(today);
      setStartDate(s);
      setEndDate(s);
      return;
    }
    if (preset === 'yesterday') {
      const y = new Date(today);
      y.setDate(today.getDate() - 1);
      const s = fmtDate(y);
      setStartDate(s);
      setEndDate(s);
      return;
    }
    if (preset === '7d') {
      const start = new Date(today);
      start.setDate(today.getDate() - 6);
      setStartDate(fmtDate(start));
      setEndDate(fmtDate(today));
    }
  };

  const activePreset = useMemo(() => {
    if (!startDate && !endDate) return 'all';
    const today = new Date();
    const tStr = fmtDate(today);
    const y = new Date(today);
    y.setDate(today.getDate() - 1);
    const yStr = fmtDate(y);
    const s7 = new Date(today);
    s7.setDate(today.getDate() - 6);
    const s7Str = fmtDate(s7);
    if (startDate === tStr && endDate === tStr) return 'today';
    if (startDate === yStr && endDate === yStr) return 'yesterday';
    if (startDate === s7Str && endDate === tStr) return '7d';
    return 'custom';
  }, [startDate, endDate]);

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

  const districtProgress = useMemo(() => {
    const sample = VILLAGE_SAMPLES[activeProjectId];
    const map = new Map();
    if (sample?.villages) {
      for (const v of sample.villages) {
        if (!v.district) continue;
        if (!map.has(v.district)) {
          map.set(v.district, { district: v.district, target: 0, collected: 0 });
        }
        map.get(v.district).target += v.target || 0;
      }
    }

    const countForm = (records, cfg) => {
      if (!records?.length || !cfg) return;
      for (const rec of records) {
        const raw = getFieldValue(rec, cfg.districtField);
        if (raw === undefined || raw === null || raw === '') continue;
        const key = String(raw).trim();
        const label =
          cfg.districtLabels?.[key] ||
          cfg.districtLabels?.[key.toLowerCase()] ||
          key;
        if (!map.has(label)) {
          map.set(label, { district: label, target: 0, collected: 0 });
        }
        map.get(label).collected += 1;
      }
    };

    countForm(activeCache.form1Records, activeProject.form1);
    countForm(activeCache.form2Records, activeProject.form2);

    return Array.from(map.values()).map((d) => ({
      ...d,
      pct: d.target > 0 ? Math.min(100, Math.round((d.collected / d.target) * 100)) : 0,
    }));
  }, [activeProjectId, activeCache.form1Records, activeCache.form2Records, activeProject.form1, activeProject.form2]);

  const hasActiveFilters = Boolean(selectedState || selectedDistrict || searchQuery || startDate || endDate);

  const hasSyncErrors =
    (activeCache.form1Status && !activeCache.form1Status.ok) ||
    (activeCache.form2Status && !activeCache.form2Status.ok);

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F]">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-black/[0.06] bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <img
              src="/logo.svg"
              alt="Surveyor Daily Submissions Logo"
              className="h-9 w-9 rounded-xl shadow-sm select-none"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-semibold tracking-tight text-[#1D1D1F]">
                  Surveyor Daily Submissions
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Live Kobo APIs
                </span>
              </div>
              <p className="text-xs text-[#6E6E73]">
                {activeProject.label} — {activeProject.subtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAutoRefresh((v) => !v)}
              title="Automatically refresh every 60 seconds during active field hours"
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium shadow-sm transition ${
                autoRefresh
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  : 'border-black/10 bg-white text-[#6E6E73] hover:bg-[#F5F5F7] hover:text-[#1D1D1F]'
              }`}
            >
              <Radio className={`h-3.5 w-3.5 ${autoRefresh ? 'animate-pulse text-emerald-600' : ''}`} />
              {autoRefresh ? 'Live 60s: ON' : 'Auto-Refresh'}
            </button>

            <button
              type="button"
              onClick={() => syncProject(activeProjectId, activeProject)}
              disabled={activeCache.loading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-black/10 bg-white px-3.5 py-2 text-xs font-medium text-[#1D1D1F] shadow-sm hover:bg-[#F5F5F7] disabled:opacity-50 transition"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${activeCache.loading ? 'animate-spin text-[#0071E3]' : ''}`} />
              {activeCache.loading ? 'Syncing...' : 'Refresh'}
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
              className="inline-flex items-center gap-1.5 rounded-xl border border-black/10 bg-white px-3.5 py-2 text-xs font-medium text-[#1D1D1F] shadow-sm hover:bg-[#F5F5F7] disabled:opacity-50 transition"
            >
              <Download className="h-3.5 w-3.5 text-emerald-700" />
              {activeTab === 'villages' ? 'Export Village CSV' : 'Export Excel'}
            </button>

            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0071E3] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#0077ED] active:scale-[0.99] transition"
            >
              <Plug className="h-3.5 w-3.5" />
              Configure APIs
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1600px] px-5 py-5 space-y-5">
        {/* Project Switcher Bar: AKRSP (Goat & Poultry) | Child Fund India */}
        <section className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-2xl border border-black/[0.07] bg-white p-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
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
                  className={`inline-flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-left transition ${
                    isActive
                      ? 'bg-[#0071E3] text-white shadow-sm'
                      : 'text-[#1D1D1F] hover:bg-[#F5F5F7]'
                  }`}
                >
                  <Building2 className={`h-4 w-4 ${isActive ? 'text-white/90' : 'text-[#6E6E73]'}`} />
                  <div className="flex flex-col leading-tight">
                    <span className="text-xs font-semibold">{proj.label}</span>
                    <span className={`text-[10px] ${isActive ? 'text-white/80' : 'text-[#86868B]'}`}>
                      {proj.subtitle}
                    </span>
                  </div>
                  <span
                    className={`ml-1 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                      isActive ? 'bg-white/20 text-white' : 'bg-[#F5F5F7] text-[#6E6E73]'
                    }`}
                  >
                    {cache.loading ? '...' : totalCount.toLocaleString()}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Primary Tabs: Surveyor | Villages */}
            <div className="inline-flex items-center gap-1 rounded-2xl border border-black/[0.07] bg-white p-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <button
                type="button"
                onClick={() => setActiveTab('surveyor')}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  activeTab === 'surveyor'
                    ? 'bg-[#1D1D1F] text-white shadow-sm'
                    : 'text-[#6E6E73] hover:bg-[#F5F5F7] hover:text-[#1D1D1F]'
                }`}
              >
                <Users className="h-3.5 w-3.5" />
                <span>Surveyor</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('villages')}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  activeTab === 'villages'
                    ? 'bg-[#1D1D1F] text-white shadow-sm'
                    : 'text-[#6E6E73] hover:bg-[#F5F5F7] hover:text-[#1D1D1F]'
                }`}
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>Villages</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                    activeTab === 'villages'
                      ? 'bg-white/20 text-white'
                      : 'bg-[#F5F5F7] text-[#6E6E73]'
                  }`}
                >
                  {villageComparison.summary.completedCount}/{villageComparison.summary.totalSampleVillages}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('quality')}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  activeTab === 'quality'
                    ? 'bg-[#1D1D1F] text-white shadow-sm'
                    : 'text-[#6E6E73] hover:bg-[#F5F5F7] hover:text-[#1D1D1F]'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Quality Summary</span>
              </button>
            </div>

            {activeCache.loading && (
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#0071E3]">
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                Fetching latest submissions...
              </div>
            )}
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
        <section className={`grid grid-cols-1 sm:grid-cols-2 ${hasForm2 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-4`}>
          <div className="rounded-2xl border border-black/[0.06] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#6E6E73]">
                {hasForm2 ? 'Combined Submissions' : 'Total Submissions'}
              </span>
              <Layers className="h-4 w-4 text-[#0071E3]" />
            </div>
            <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums text-[#1D1D1F]">
              {matrix.summary.grandTotal.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-[#86868B] tabular-nums">
              Avg {matrix.summary.avgPerDay.toLocaleString()} / day across {matrix.summary.totalDays} days
            </p>
          </div>

          <div className="rounded-2xl border border-black/[0.06] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#6E6E73] truncate" title={activeProject.form1.name}>
                {activeProject.form1.name || 'Form 1'}
              </span>
              <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-blue-500" />
            </div>
            <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums text-blue-700">
              {matrix.summary.totalForm1.toLocaleString()}
            </p>
            <p className="mt-1 flex items-center gap-1 text-xs text-[#86868B]">
              {activeCache.form1Status?.ok && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />}
              <span>
                {matrix.summary.grandTotal > 0
                  ? `${Math.round((matrix.summary.totalForm1 / matrix.summary.grandTotal) * 100)}% of total`
                  : '0% of total'}
              </span>
            </p>
          </div>

          {hasForm2 && (
            <div className="rounded-2xl border border-black/[0.06] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#6E6E73] truncate" title={activeProject.form2.name}>
                  {activeProject.form2.name || 'Form 2'}
                </span>
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-500" />
              </div>
              <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums text-emerald-700">
                {matrix.summary.totalForm2.toLocaleString()}
              </p>
              <p className="mt-1 flex items-center gap-1 text-xs text-[#86868B]">
                {activeCache.form2Status?.ok && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />}
                <span>
                  {matrix.summary.grandTotal > 0
                    ? `${Math.round((matrix.summary.totalForm2 / matrix.summary.grandTotal) * 100)}% of total`
                    : '0% of total'}
                </span>
              </p>
            </div>
          )}

          <div className="rounded-2xl border border-black/[0.06] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#6E6E73]">Active Surveyors</span>
              <Users className="h-4 w-4 text-[#6E6E73]" />
            </div>
            <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums text-[#1D1D1F]">
              {matrix.summary.activeSurveyors.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-[#86868B]">
              {activeCache.lastSyncedAt
                ? `Synced ${new Date(activeCache.lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                : 'Syncing...'}
            </p>
          </div>
        </section>

        {/* District Progress Bars */}
        {districtProgress.length > 0 && (
          <section className="rounded-2xl border border-black/[0.06] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#0071E3]" />
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6E6E73]">
                  District Sample Progress ({activeProject.label})
                </h2>
              </div>
              <span className="text-[11px] text-[#86868B]">
                Click a district to filter {selectedDistrict ? '(click again to clear)' : ''}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {districtProgress.map((d) => {
                const isSelected = selectedDistrict === d.district;
                const barColor =
                  d.pct >= 100 ? 'bg-emerald-500' : d.pct >= 60 ? 'bg-[#0071E3]' : 'bg-amber-500';
                return (
                  <button
                    key={d.district}
                    type="button"
                    onClick={() =>
                      setSelectedDistrict((prev) => (prev === d.district ? '' : d.district))
                    }
                    className={`rounded-xl border p-3 text-left transition ${
                      isSelected
                        ? 'border-[#0071E3] bg-blue-50/60 ring-2 ring-[#0071E3]/20'
                        : 'border-black/[0.06] bg-[#FAFAFC] hover:bg-white hover:border-black/15'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-semibold text-[#1D1D1F]" title={d.district}>
                        {d.district}
                      </span>
                      <span className="shrink-0 text-[11px] font-semibold tabular-nums text-[#6E6E73]">
                        {d.target > 0 ? `${d.pct}%` : '—'}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-baseline justify-between text-xs tabular-nums">
                      <span className="font-bold text-[#1D1D1F]">{d.collected.toLocaleString()}</span>
                      <span className="text-[11px] text-[#86868B]">
                        {d.target > 0 ? `/ ${d.target.toLocaleString()} target` : 'collected'}
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-black/[0.06]">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                        style={{ width: `${d.target > 0 ? d.pct : 0}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Controls Bar */}
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/[0.06] bg-white p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          {/* Segmented View Switcher (shown when 2 forms are connected) */}
          {hasForm2 ? (
            <div className="inline-flex rounded-xl bg-[#F5F5F7] p-1">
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
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    viewMode === tab.id
                      ? 'bg-white text-[#1D1D1F] shadow-sm'
                      : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#1D1D1F]">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
              <span>{activeProject.form1.name}</span>
            </div>
          )}

          {/* State, District, Search & Date Filters */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex items-center">
              <MapPin className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#86868B]" />
              <select
                value={selectedState}
                onChange={(e) => handleStateChange(e.target.value)}
                aria-label="Filter by State"
                className="rounded-xl border border-black/10 bg-[#FAFAFC] pl-8 pr-7 py-1.5 text-xs font-medium text-[#1D1D1F] focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="">All States</option>
                {locationOptions.states.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative flex items-center">
              <MapPin className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#86868B]" />
              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                aria-label="Filter by District"
                className="rounded-xl border border-black/10 bg-[#FAFAFC] pl-8 pr-7 py-1.5 text-xs font-medium text-[#1D1D1F] focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="">All Districts</option>
                {locationOptions.districts.map((dist) => (
                  <option key={dist} value={dist}>
                    {dist}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#86868B]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter surveyor..."
                className="w-40 rounded-xl border border-black/10 bg-[#FAFAFC] pl-8 pr-7 py-1.5 text-xs text-[#1D1D1F] focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#86868B] hover:text-[#1D1D1F]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 rounded-xl border border-black/10 bg-[#FAFAFC] px-2.5 py-1">
              <Calendar className="h-3.5 w-3.5 text-[#86868B]" />
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                aria-label="Start date"
                className="bg-transparent text-xs text-[#1D1D1F] focus:outline-none"
              />
              <span className="text-xs text-[#AEAEB2]">→</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                aria-label="End date"
                className="bg-transparent text-xs text-[#1D1D1F] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1 rounded-xl bg-[#F5F5F7] p-1">
              {[
                { id: 'today', label: 'Today' },
                { id: 'yesterday', label: 'Yesterday' },
                { id: '7d', label: 'Last 7 Days' },
                { id: 'all', label: 'All' },
              ].map((q) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => applyQuickPreset(q.id)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                    activePreset === q.id
                      ? 'bg-white text-[#1D1D1F] shadow-sm'
                      : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                  }`}
                >
                  {q.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setDateOrder((o) => (o === 'desc' ? 'asc' : 'desc'))}
              title="Toggle date column order"
              className="inline-flex items-center gap-1 rounded-xl border border-black/10 bg-white px-2.5 py-1.5 text-xs font-medium text-[#6E6E73] hover:bg-[#F5F5F7] hover:text-[#1D1D1F] transition"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              {dateOrder === 'desc' ? 'Newest first' : 'Oldest first'}
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100 transition"
              >
                <X className="h-3.5 w-3.5" />
                Clear
              </button>
            )}
          </div>
        </section>

        {/* Legend + Case-Insensitive Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#6E6E73]">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
              <strong className="font-medium text-[#1D1D1F]">Form 1:</strong> {activeProject.form1.name}
            </span>
            {hasForm2 && (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  <strong className="font-medium text-[#1D1D1F]">Form 2:</strong> {activeProject.form2.name}
                </span>
                {viewMode === 'split' && (
                  <span className="text-[#86868B]">
                    Cell format: <strong className="text-[#1D1D1F]">Total</strong> (
                    <span className="text-blue-600">F1</span> / <span className="text-emerald-600">F2</span>)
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
              className="rounded border-black/20 text-[#0071E3] focus:ring-[#0071E3]"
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

        {/* TAB 3: CFI QUALITY SUMMARY DASHBOARD */}
        {activeTab === 'quality' && (
          <QualityDashboard
            records={activeCache.form1Records}
            isCfiProject={activeProjectId === 'cfi'}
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
