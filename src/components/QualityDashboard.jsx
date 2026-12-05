import React, { useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import {
  CheckCircle2,
  XCircle,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  ShieldCheck,
  Search,
  Calendar,
  Download,
  Filter,
  X,
} from 'lucide-react';
import { buildCfiQualitySummary } from '../utils/cfiQualityProcessor';

function formatShortDate(iso) {
  if (!iso || iso === 'Unknown') return iso;
  const [y, m, d] = iso.split('-');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${Number(d)} ${months[Number(m) - 1] || m}`;
}

function cellTone(correct, total) {
  if (!total) return 'bg-[#F5F5F7] text-[#86868B]';
  const pct = (correct / total) * 100;
  if (pct >= 90) return 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100';
  if (pct >= 50) return 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100';
  return 'bg-red-50 text-red-800 border-red-200 hover:bg-red-100';
}

function trendBadge(trend, delta) {
  if (trend === 'Passing (>=90%)') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
        <CheckCircle2 className="h-3 w-3" /> Passing
      </span>
    );
  }
  if (trend === 'Improving') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-semibold text-blue-800">
        <TrendingUp className="h-3 w-3" /> Improving (+{delta}%)
      </span>
    );
  }
  if (trend === 'Declining') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold text-red-800">
        <TrendingDown className="h-3 w-3" /> Declining ({delta}%)
      </span>
    );
  }
  if (trend === 'Persistent Errors') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold text-red-800">
        <AlertTriangle className="h-3 w-3" /> Persistent
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
      Steady
    </span>
  );
}

export default function QualityDashboard({ records, isCfiProject }) {
  const [strictMode, setStrictMode] = useState(true);
  const [excludeIncomeMismatch, setExcludeIncomeMismatch] = useState(true);
  const [stateFilter, setStateFilter] = useState('');
  const [districtFilter, setDistrictFilter] = useState('');
  const [surveyorFilter, setSurveyorFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [search, setSearch] = useState('');
  const [dateOrder, setDateOrder] = useState('desc');
  const [subView, setSubView] = useState('stateSummary'); // 'stateSummary' | 'matrix' | 'surveyors' | 'villages' | 'forms'
  const [drillFilter, setDrillFilter] = useState(null); // { surveyor, date }
  const [formStatusFilter, setFormStatusFilter] = useState('wrong'); // 'all' | 'wrong' | 'correct'

  const quality = useMemo(
    () =>
      buildCfiQualitySummary(
        records || [],
        strictMode,
        {
          state: stateFilter,
          district: districtFilter,
          surveyor: surveyorFilter,
          startDate,
          endDate,
          search,
        },
        excludeIncomeMismatch
      ),
    [records, strictMode, excludeIncomeMismatch, stateFilter, districtFilter, surveyorFilter, startDate, endDate, search]
  );

  const orderedDates = useMemo(() => {
    const arr = [...quality.dates];
    return dateOrder === 'desc' ? arr.reverse() : arr;
  }, [quality.dates, dateOrder]);

  const drillForms = useMemo(() => {
    return quality.evaluatedForms.filter((f) => {
      if (drillFilter?.surveyor && f.surveyor !== drillFilter.surveyor) return false;
      if (drillFilter?.date && f.date !== drillFilter.date) return false;
      if (formStatusFilter === 'wrong' && f.isCorrect) return false;
      if (formStatusFilter === 'correct' && !f.isCorrect) return false;
      return true;
    });
  }, [quality.evaluatedForms, drillFilter, formStatusFilter]);

  if (!isCfiProject) {
    return (
      <div className="rounded-2xl border border-black/[0.06] bg-white p-8 text-center">
        <ShieldCheck className="mx-auto h-8 w-8 text-[#0071E3]" />
        <h3 className="mt-2 text-sm font-semibold text-[#1D1D1F]">
          Quality Summary is configured for Child Fund India (CFI)
        </h3>
        <p className="mt-1 text-xs text-[#6E6E73]">
          Switch the project selector above to <strong>Child Fund India</strong> to view live CFI form quality, day-wise wrong vs. correct trends, and error patterns.
        </p>
      </div>
    );
  }

  const handleExportExcel = () => {
    const wb = XLSX.utils.book_new();
    const sRows = quality.surveyorRows.map((s) => ({
      State: s.state,
      District: s.districts,
      Surveyor: s.surveyor,
      'Total Forms': s.total,
      'Correct Forms': s.correct,
      'Wrong Forms': s.wrong,
      'Correct %': s.pct,
      '90% Target': s.passes90 ? 'PASS (>=90%)' : 'BELOW 90%',
      Trend: s.trend,
      'Top Error Pattern': s.topPatterns.map((p) => `${p.name} (${p.count})`).join('; '),
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(sRows), 'Surveyor Quality');

    const vRows = quality.villageRows.map((v) => ({
      State: v.state,
      District: v.district,
      Village: v.village,
      Surveyors: v.surveyors,
      'Total Forms': v.total,
      'Correct Forms': v.correct,
      'Wrong Forms': v.wrong,
      'Correct %': v.pct,
      '90% Target': v.passes90 ? 'PASS (>=90%)' : 'BELOW 90%',
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(vRows), 'Village Quality');

    const fRows = quality.evaluatedForms.map((f) => ({
      ID: f.id,
      Date: f.date,
      State: f.state,
      District: f.district,
      Village: f.village,
      Surveyor: f.surveyor,
      Respondent: f.respondent,
      Mobile: f.mobile,
      Status: f.isCorrect ? 'Correct' : 'Wrong',
      'Active Errors': f.activeErrors.map((e) => `[${e.severity}] ${e.err}: ${e.answer}`).join(' | '),
      'Ignored / Fixable': f.ignored.map((e) => e.err).join(' | '),
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(fRows), 'Form Details');

    XLSX.writeFile(wb, `CFI_Quality_Summary_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  const { summary } = quality;

  return (
    <div className="space-y-5">
      {/* KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-2xl border border-black/[0.06] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#6E6E73]">Correct Data % (Target ≥90%)</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                summary.passes90 ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
              }`}
            >
              {summary.passes90 ? 'PASS' : 'BELOW 90%'}
            </span>
          </div>
          <p className={`mt-2 text-2xl font-bold tabular-nums ${summary.passes90 ? 'text-emerald-700' : 'text-red-700'}`}>
            {summary.correctPct.toFixed(1)}%
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#F5F5F7]">
            <div
              className={`h-full rounded-full ${summary.passes90 ? 'bg-emerald-500' : 'bg-red-500'}`}
              style={{ width: `${Math.min(100, summary.correctPct)}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-black/[0.06] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <span className="text-xs font-medium text-[#6E6E73]">Correct vs. Wrong Forms</span>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[#1D1D1F]">
            <span className="text-emerald-700">{summary.correctForms}</span>
            <span className="mx-1 text-base font-normal text-[#86868B]">/</span>
            <span className="text-red-700">{summary.wrongForms}</span>
          </p>
          <p className="mt-1 text-xs text-[#86868B] tabular-nums">Out of {summary.totalForms} total forms</p>
        </div>

        <div className="rounded-2xl border border-black/[0.06] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <span className="text-xs font-medium text-[#6E6E73]">Surveyors ≥ 90%</span>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[#1D1D1F]">
            {summary.passingSurveyors} <span className="text-sm font-normal text-[#86868B]">/ {summary.totalSurveyors}</span>
          </p>
          <p className="mt-1 text-xs text-[#86868B]">Meeting quality benchmark</p>
        </div>

        <div className="rounded-2xl border border-black/[0.06] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <span className="text-xs font-medium text-[#6E6E73]">Villages ≥ 90%</span>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[#1D1D1F]">
            {summary.passingVillages} <span className="text-sm font-normal text-[#86868B]">/ {summary.totalVillages}</span>
          </p>
          <p className="mt-1 text-xs text-[#86868B]">Meeting quality benchmark</p>
        </div>

        <div className="rounded-2xl border border-black/[0.06] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <span className="text-xs font-medium text-[#6E6E73]">Desk-Fixable / Soft Flags</span>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[#0071E3]">{summary.ignoredFlagsCount}</p>
          <p className="mt-1 text-xs text-[#86868B]">Ignored in % (fixable at desk)</p>
        </div>
      </section>

      {/* Controls & Filters */}
      <section className="rounded-2xl border border-black/[0.06] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Sub-view switcher */}
          <div className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-[#F5F5F7] p-1">
            {[
              ['stateSummary', 'State-Wise Summary'],
              ['matrix', 'Day-wise Trend'],
              ['surveyors', 'Surveyor Quality'],
              ['villages', 'Village Quality'],
              ['forms', `Form Drilldown (${drillForms.length})`],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSubView(id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  subView === id ? 'bg-white text-[#1D1D1F] shadow-sm' : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-black/10 bg-[#F5F5F7] px-2.5 py-1.5 text-xs text-[#1D1D1F] select-none">
              <input
                type="checkbox"
                checked={excludeIncomeMismatch}
                onChange={(e) => setExcludeIncomeMismatch(e.target.checked)}
                className="rounded border-black/20 text-[#0071E3]"
              />
              <span>Exclude B4/B4a mismatch</span>
            </label>

            {/* Mode Toggle: Actionable (No High) vs Strict (No High+Med) */}
            <div className="inline-flex items-center rounded-xl border border-black/10 bg-[#F5F5F7] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setStrictMode(false)}
                className={`rounded-lg px-2.5 py-1 font-medium transition ${
                  !strictMode ? 'bg-white text-[#1D1D1F] shadow-sm' : 'text-[#6E6E73]'
                }`}
              >
                No-High (Actionable)
              </button>
              <button
                type="button"
                onClick={() => setStrictMode(true)}
                className={`rounded-lg px-2.5 py-1 font-medium transition ${
                  strictMode ? 'bg-white text-[#1D1D1F] shadow-sm' : 'text-[#6E6E73]'
                }`}
              >
                Strict (No High + Med)
              </button>
            </div>

            <button
              type="button"
              onClick={handleExportExcel}
              className="inline-flex items-center gap-1.5 rounded-xl border border-black/10 bg-white px-3 py-1.5 text-xs font-medium text-[#1D1D1F] hover:bg-[#F5F5F7]"
            >
              <Download className="h-3.5 w-3.5 text-emerald-700" />
              Export Quality Excel
            </button>
          </div>
        </div>

        {/* Filter Row */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Filter className="h-3.5 w-3.5 text-[#86868B]" />
          <select
            value={stateFilter}
            onChange={(e) => {
              setStateFilter(e.target.value);
              setDistrictFilter('');
            }}
            className="rounded-xl border border-black/10 bg-[#F5F5F7] px-3 py-1.5 text-xs text-[#1D1D1F]"
          >
            <option value="">All States</option>
            {quality.filterOptions.states.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            className="rounded-xl border border-black/10 bg-[#F5F5F7] px-3 py-1.5 text-xs text-[#1D1D1F]"
          >
            <option value="">All Districts</option>
            {quality.filterOptions.districts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={surveyorFilter}
            onChange={(e) => setSurveyorFilter(e.target.value)}
            className="rounded-xl border border-black/10 bg-[#F5F5F7] px-3 py-1.5 text-xs text-[#1D1D1F]"
          >
            <option value="">All Surveyors</option>
            {quality.filterOptions.surveyors.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1.5 text-xs text-[#6E6E73]">
            <Calendar className="h-3.5 w-3.5" />
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="rounded-xl border border-black/10 bg-[#F5F5F7] px-2.5 py-1 text-xs text-[#1D1D1F]"
            />
            <span>to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="rounded-xl border border-black/10 bg-[#F5F5F7] px-2.5 py-1 text-xs text-[#1D1D1F]"
            />
          </div>

          <div className="relative flex-1 min-w-[180px]">
            <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-[#86868B]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search surveyor, village, respondent, mobile..."
              className="w-full rounded-xl border border-black/10 bg-[#F5F5F7] py-1.5 pl-8 pr-3 text-xs text-[#1D1D1F]"
            />
          </div>

          {(stateFilter || districtFilter || surveyorFilter || startDate || endDate || search) && (
            <button
              type="button"
              onClick={() => {
                setStateFilter('');
                setDistrictFilter('');
                setSurveyorFilter('');
                setStartDate('');
                setEndDate('');
                setSearch('');
              }}
              className="inline-flex items-center gap-1 rounded-xl bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100"
            >
              <X className="h-3 w-3" /> Clear
            </button>
          )}
        </div>
      </section>

      {/* VIEW 0: STATE-WISE SURVEYOR QUALITY SUMMARY (MATCHING REFERENCE REPORT) */}
      {subView === 'stateSummary' && (
        <section className="rounded-2xl border border-black/[0.08] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden">
          <div className="border-b-2 border-[#1E3342] px-5 py-4">
            <h2 className="text-lg font-bold tracking-tight text-[#1E3342]">
              CFI Endline — State-Wise Surveyor Quality Summary
            </h2>
            <p className="mt-0.5 text-xs text-[#6E6E73] tabular-nums">
              {summary.totalForms} Total Forms | {summary.correctForms} Correct Forms (≥90% Ready: {summary.correctPct.toFixed(1)}%) | {summary.wrongForms} Incorrect Forms |{' '}
              {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="bg-[#1E3342] text-white">
                  <th className="px-4 py-2.5 text-left font-semibold">Surveyor</th>
                  <th className="px-4 py-2.5 text-left font-semibold">District</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Total Forms</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Correct Forms</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Incorrect Forms</th>
                  <th className="px-4 py-2.5 text-left font-semibold">Issues</th>
                </tr>
              </thead>
              <tbody>
                {quality.stateGroups.map((g) => (
                  <React.Fragment key={g.state}>
                    <tr className="bg-[#DCE3E8] border-y border-black/10">
                      <td colSpan={6} className="px-4 py-2 font-bold text-[#1E3342] tracking-wide">
                        {g.state.toUpperCase()}{' '}
                        <span className="font-semibold text-[#475569]">
                          ({g.surveyors.length} Surveyors · {g.total} Forms · {g.pct.toFixed(1)}% Correct)
                        </span>
                      </td>
                    </tr>
                    {g.surveyors.map((s) => (
                      <tr
                        key={s.surveyor}
                        onClick={() => {
                          setDrillFilter({ surveyor: s.surveyor, date: null });
                          setFormStatusFilter('wrong');
                          setSubView('forms');
                        }}
                        className="cursor-pointer border-b border-black/[0.06] hover:bg-[#F8FAFC]"
                      >
                        <td className="px-4 py-2 font-semibold text-[#1D1D1F]">{s.surveyor}</td>
                        <td className="px-4 py-2 text-[#475569]">{s.districts}</td>
                        <td className="px-4 py-2 text-right tabular-nums text-[#1D1D1F]">{s.total}</td>
                        <td className="px-4 py-2 text-right tabular-nums font-bold text-emerald-700">{s.correct}</td>
                        <td className="px-4 py-2 text-right tabular-nums font-bold text-red-600">{s.wrong}</td>
                        <td className="px-4 py-2 text-[#475569]">
                          {s.topPatterns.length ? (
                            s.topPatterns.map((p) => `${p.name} (${p.count})`).join(', ')
                          ) : (
                            <span className="italic text-[#94A3B8]">None</span>
                          )}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-[#EEF2F5] border-b border-black/15 font-bold text-[#1E3342]">
                      <td className="px-4 py-2">{g.state} Subtotal</td>
                      <td className="px-4 py-2">{g.surveyors.length} surveyors</td>
                      <td className="px-4 py-2 text-right tabular-nums">{g.total}</td>
                      <td className="px-4 py-2 text-right tabular-nums text-emerald-700">
                        {g.correct} ({g.pct.toFixed(1)}%)
                      </td>
                      <td className="px-4 py-2 text-right tabular-nums text-red-600">{g.wrong}</td>
                      <td className="px-4 py-2" />
                    </tr>
                  </React.Fragment>
                ))}
                <tr className="bg-[#1E3342] text-white font-bold">
                  <td className="px-4 py-3">Grand Total</td>
                  <td className="px-4 py-3">
                    {summary.totalSurveyors} surveyors ({summary.totalStates} states)
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">{summary.totalForms}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-emerald-300">
                    {summary.correctForms} ({summary.correctPct.toFixed(1)}%)
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-red-300">{summary.wrongForms}</td>
                  <td className="px-4 py-3 text-xs font-normal text-white/80">
                    GPS {excludeIncomeMismatch ? '& B4/B4a income mismatch ' : ''}excluded
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="px-5 py-2.5 text-[11px] text-[#86868B] bg-[#F8FAFC] border-t border-black/[0.05]">
            IKAAI India | CFI Endline — State-Wise Surveyor Quality Summary | Click any surveyor row to inspect their flagged forms
          </div>
        </section>
      )}

      {/* VIEW 1: DAY-WISE SURVEYOR MATRIX */}
      {subView === 'matrix' && (
        <section className="rounded-2xl border border-black/[0.06] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.02)] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] px-4 py-3">
            <div>
              <h3 className="text-sm font-semibold text-[#1D1D1F]">
                Day-wise Correct vs. Total Forms by Surveyor
              </h3>
              <p className="text-xs text-[#6E6E73]">
                Each cell shows <strong>Correct / Total</strong> forms on that date. Click any cell to inspect exact wrong &amp; correct forms.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDateOrder((o) => (o === 'desc' ? 'asc' : 'desc'))}
              className="rounded-xl border border-black/10 bg-[#F5F5F7] px-3 py-1.5 text-xs font-medium text-[#1D1D1F]"
            >
              Dates: {dateOrder === 'desc' ? 'Newest First' : 'Oldest First'}
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="border-b border-black/[0.06] bg-[#F5F5F7] text-[#6E6E73]">
                  <th className="sticky left-0 z-10 bg-[#F5F5F7] px-3 py-2.5 text-left font-semibold">Surveyor</th>
                  <th className="px-3 py-2.5 text-left font-semibold">State / District</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Correct %</th>
                  <th className="px-3 py-2.5 text-left font-semibold">Trend</th>
                  {orderedDates.map((d) => (
                    <th key={d} className="px-2.5 py-2.5 text-center font-semibold whitespace-nowrap">
                      {formatShortDate(d)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.05]">
                {quality.surveyorRows.map((s) => (
                  <tr key={s.surveyor} className="hover:bg-[#F5F5F7]/50">
                    <td className="sticky left-0 z-10 bg-white px-3 py-2.5 font-semibold text-[#1D1D1F] whitespace-nowrap">
                      {s.surveyor}
                    </td>
                    <td className="px-3 py-2.5 text-[#6E6E73] whitespace-nowrap">
                      {s.state} · {s.districts}
                    </td>
                    <td className="px-3 py-2.5 text-right font-bold tabular-nums whitespace-nowrap">
                      <span className={s.passes90 ? 'text-emerald-700' : 'text-red-700'}>
                        {s.pct.toFixed(1)}%
                      </span>
                      <span className="ml-1 text-[10px] font-normal text-[#86868B]">
                        ({s.correct}/{s.total})
                      </span>
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">{trendBadge(s.trend, s.trendDelta)}</td>
                    {orderedDates.map((d) => {
                      const cell = s.byDate.get(d);
                      if (!cell) {
                        return (
                          <td key={d} className="px-2 py-2 text-center text-[#C7C7CC]">
                            —
                          </td>
                        );
                      }
                      return (
                        <td key={d} className="px-1.5 py-1.5 text-center">
                          <button
                            type="button"
                            onClick={() => {
                              setDrillFilter({ surveyor: s.surveyor, date: d });
                              setFormStatusFilter('all');
                              setSubView('forms');
                            }}
                            title={`${s.surveyor} on ${d}: ${cell.correct} correct, ${cell.wrong} wrong`}
                            className={`w-full min-w-[46px] rounded-lg border px-1.5 py-1 text-[11px] font-semibold tabular-nums transition ${cellTone(
                              cell.correct,
                              cell.total
                            )}`}
                          >
                            {cell.correct}/{cell.total}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* VIEW 2: SURVEYOR QUALITY + PATTERNS */}
      {subView === 'surveyors' && (
        <section className="rounded-2xl border border-black/[0.06] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.02)] overflow-hidden">
          <div className="border-b border-black/[0.06] px-4 py-3">
            <h3 className="text-sm font-semibold text-[#1D1D1F]">Surveyor-wise Quality &amp; Error Patterns</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="border-b border-black/[0.06] bg-[#F5F5F7] text-[#6E6E73]">
                  <th className="px-3 py-2.5 text-left font-semibold">State</th>
                  <th className="px-3 py-2.5 text-left font-semibold">District</th>
                  <th className="px-3 py-2.5 text-left font-semibold">Surveyor</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Forms</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Correct</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Wrong</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Correct %</th>
                  <th className="px-3 py-2.5 text-center font-semibold">90% Target</th>
                  <th className="px-3 py-2.5 text-left font-semibold">Trend</th>
                  <th className="px-3 py-2.5 text-left font-semibold">Top Error Pattern(s)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.05]">
                {quality.surveyorRows.map((s) => (
                  <tr
                    key={s.surveyor}
                    onClick={() => {
                      setDrillFilter({ surveyor: s.surveyor, date: null });
                      setFormStatusFilter('wrong');
                      setSubView('forms');
                    }}
                    className="cursor-pointer hover:bg-[#F5F5F7]/70"
                  >
                    <td className="px-3 py-2.5">{s.state}</td>
                    <td className="px-3 py-2.5 text-[#6E6E73]">{s.districts}</td>
                    <td className="px-3 py-2.5 font-semibold text-[#0071E3]">{s.surveyor}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{s.total}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-emerald-700 font-semibold">{s.correct}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-red-700 font-semibold">{s.wrong}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums font-bold">{s.pct.toFixed(1)}%</td>
                    <td className="px-3 py-2.5 text-center">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          s.passes90 ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {s.passes90 ? 'PASS' : 'BELOW 90%'}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">{trendBadge(s.trend, s.trendDelta)}</td>
                    <td className="px-3 py-2.5 text-[#6E6E73]">
                      {s.topPatterns.length
                        ? s.topPatterns.map((p) => `${p.name} (${p.count})`).join(' · ')
                        : 'No unfixable errors'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* VIEW 3: VILLAGE QUALITY */}
      {subView === 'villages' && (
        <section className="rounded-2xl border border-black/[0.06] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.02)] overflow-hidden">
          <div className="border-b border-black/[0.06] px-4 py-3">
            <h3 className="text-sm font-semibold text-[#1D1D1F]">Village-wise Correct Submission % (Target ≥ 90%)</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="border-b border-black/[0.06] bg-[#F5F5F7] text-[#6E6E73]">
                  <th className="px-3 py-2.5 text-left font-semibold">State</th>
                  <th className="px-3 py-2.5 text-left font-semibold">District</th>
                  <th className="px-3 py-2.5 text-left font-semibold">Village</th>
                  <th className="px-3 py-2.5 text-left font-semibold">Surveyors</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Forms</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Correct</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Wrong</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Correct %</th>
                  <th className="px-3 py-2.5 text-center font-semibold">90% Target</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.05]">
                {quality.villageRows.map((v) => (
                  <tr key={`${v.state}-${v.district}-${v.village}`} className="hover:bg-[#F5F5F7]/50">
                    <td className="px-3 py-2.5">{v.state}</td>
                    <td className="px-3 py-2.5 text-[#6E6E73]">{v.district}</td>
                    <td className="px-3 py-2.5 font-semibold text-[#1D1D1F]">{v.village}</td>
                    <td className="px-3 py-2.5 text-[#6E6E73]">{v.surveyors}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{v.total}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-emerald-700 font-semibold">{v.correct}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-red-700 font-semibold">{v.wrong}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums font-bold">{v.pct.toFixed(1)}%</td>
                    <td className="px-3 py-2.5 text-center">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          v.passes90 ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {v.passes90 ? 'PASS' : 'BELOW 90%'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* VIEW 4: FORM-BY-FORM DRILLDOWN */}
      {subView === 'forms' && (
        <section className="rounded-2xl border border-black/[0.06] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.02)] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] px-4 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-semibold text-[#1D1D1F]">Form-by-Form Audit</h3>
              {drillFilter && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-800">
                  {drillFilter.surveyor} {drillFilter.date ? `· ${formatShortDate(drillFilter.date)}` : ''}
                  <button type="button" onClick={() => setDrillFilter(null)}>
                    <X className="h-3 w-3" />
                  </button>
                </span>
              )}
            </div>
            <div className="inline-flex items-center gap-1 rounded-xl bg-[#F5F5F7] p-1 text-xs">
              {[
                ['all', 'All'],
                ['wrong', 'Wrong Only'],
                ['correct', 'Correct Only'],
              ].map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setFormStatusFilter(k)}
                  className={`rounded-lg px-2.5 py-1 font-medium ${
                    formStatusFilter === k ? 'bg-white text-[#1D1D1F] shadow-sm' : 'text-[#6E6E73]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto max-h-[540px]">
            <table className="w-full border-collapse text-xs">
              <thead className="sticky top-0 bg-[#F5F5F7]">
                <tr className="border-b border-black/[0.06] text-[#6E6E73]">
                  <th className="px-3 py-2 text-left font-semibold">Date</th>
                  <th className="px-3 py-2 text-left font-semibold">Surveyor</th>
                  <th className="px-3 py-2 text-left font-semibold">Village</th>
                  <th className="px-3 py-2 text-left font-semibold">Respondent</th>
                  <th className="px-3 py-2 text-center font-semibold">Status</th>
                  <th className="px-3 py-2 text-left font-semibold">Unfixable Errors Flagged</th>
                  <th className="px-3 py-2 text-left font-semibold">Ignored / Fixable</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.05]">
                {drillForms.slice(0, 250).map((f) => (
                  <tr key={f.id} className="hover:bg-[#F5F5F7]/50">
                    <td className="px-3 py-2 whitespace-nowrap tabular-nums">{f.date}</td>
                    <td className="px-3 py-2 font-medium whitespace-nowrap">{f.surveyor}</td>
                    <td className="px-3 py-2 whitespace-nowrap">{f.village}</td>
                    <td className="px-3 py-2 whitespace-nowrap">{f.respondent}</td>
                    <td className="px-3 py-2 text-center">
                      {f.isCorrect ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                          <CheckCircle2 className="h-3 w-3" /> Correct
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-800">
                          <XCircle className="h-3 w-3" /> Wrong
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-red-900">
                      {f.activeErrors.length ? (
                        <ul className="list-disc pl-4 space-y-0.5">
                          {f.activeErrors.map((e, idx) => (
                            <li key={idx}>
                              <strong>[{e.severity}]</strong> {e.err} <span className="text-[#6E6E73]">({e.answer})</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <span className="text-[#86868B]">—</span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-[#6E6E73]">
                      {f.ignored.length ? f.ignored.map((e) => e.err).join('; ') : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TOP RECURRING ERROR PATTERNS */}
      <section className="rounded-2xl border border-black/[0.06] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
        <h3 className="text-sm font-semibold text-[#1D1D1F] mb-2">
          Top Recurring Unfixable Error Patterns
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {quality.patterns.slice(0, 9).map((p) => (
            <div key={p.err} className="rounded-xl border border-black/[0.06] bg-[#F5F5F7]/60 p-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    p.severity === 'High' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {p.severity}
                </span>
                <span className="font-bold tabular-nums text-[#1D1D1F]">
                  {p.count} forms ({p.pctOfForms}%)
                </span>
              </div>
              <p className="mt-1.5 font-semibold text-[#1D1D1F]">{p.err}</p>
              <p className="mt-1 text-[11px] text-[#6E6E73] truncate" title={p.surveyors.join(', ')}>
                Surveyors: {p.surveyors.join(', ')}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
