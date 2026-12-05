import React, { useState } from 'react';
import {
  Search,
  X,
  CheckCircle2,
  Clock,
  CircleDashed,
  Target,
  AlertCircle,
  ChevronDown,
  ChevronRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  MapPin,
} from 'lucide-react';

function SortIcon({ active, dir }) {
  if (!active) return <ArrowUpDown className="h-3 w-3 opacity-35" />;
  return dir === 'asc' ? (
    <ArrowUp className="h-3 w-3 text-[#0071E3]" />
  ) : (
    <ArrowDown className="h-3 w-3 text-[#0071E3]" />
  );
}

function StatusBadge({ status }) {
  if (status === 'completed') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
        <CheckCircle2 className="h-3 w-3" />
        Completed
      </span>
    );
  }
  if (status === 'over_target') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-semibold text-blue-800">
        <CheckCircle2 className="h-3 w-3" />
        Over Target
      </span>
    );
  }
  if (status === 'in_progress') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
        <Clock className="h-3 w-3" />
        In Progress
      </span>
    );
  }
  if (status === 'extra') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2.5 py-0.5 text-[11px] font-semibold text-purple-800">
        Extra Village
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#F5F5F7] px-2.5 py-0.5 text-[11px] font-medium text-[#6E6E73]">
      <CircleDashed className="h-3 w-3" />
      Not Started
    </span>
  );
}

export default function VillageTracker({
  comparison,
  hasForm2,
  form1Name,
  form2Name,
  groupFilter,
  onGroupFilterChange,
  districtFilter,
  onDistrictFilterChange,
  statusFilter,
  onStatusFilterChange,
  searchQuery,
  onSearchQueryChange,
  sortBy,
  sortDir,
  onSort,
}) {
  const [expandedId, setExpandedId] = useState(null);
  const { rows, unmatched, groups, districts, groupByField, summary } = comparison;

  const toggleExpand = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const f1Short = form1Name.split(' - ').pop() || 'Form 1';
  const f2Short = form2Name.split(' - ').pop() || 'Form 2';

  return (
    <div className="space-y-5">
      {/* Village KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-black/[0.06] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#6E6E73]">Collected vs Sample Target</span>
            <Target className="h-4 w-4 text-[#0071E3]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold tracking-tight tabular-nums text-[#1D1D1F]">
              {summary.matchedCollected.toLocaleString()}
            </span>
            <span className="text-sm font-medium text-[#86868B] tabular-nums">
              / {summary.totalTarget.toLocaleString()}
            </span>
            <span className="ml-auto text-xs font-semibold text-[#0071E3] tabular-nums">
              {summary.overallPct}%
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#F5F5F7]">
            <div
              className="h-full rounded-full bg-[#0071E3] transition-all duration-300"
              style={{ width: `${Math.min(100, summary.overallPct)}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-black/[0.06] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#6E6E73]">Target Reached</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums text-emerald-700">
            {summary.completedCount}{' '}
            <span className="text-sm font-medium text-[#86868B]">/ {summary.totalSampleVillages}</span>
          </p>
          <p className="mt-1 text-xs text-[#86868B]">
            {summary.overTargetCount > 0
              ? `Includes ${summary.overTargetCount} over target`
              : 'Villages at or above sample target'}
          </p>
        </div>

        <div className="rounded-2xl border border-black/[0.06] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#6E6E73]">In Progress</span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums text-amber-600">
            {summary.inProgressCount}
          </p>
          <p className="mt-1 text-xs text-[#86868B]">Started, below target sample</p>
        </div>

        <div className="rounded-2xl border border-black/[0.06] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#6E6E73]">Not Started</span>
            <CircleDashed className="h-4 w-4 text-[#86868B]" />
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums text-[#1D1D1F]">
            {summary.notStartedCount}
          </p>
          <p className="mt-1 text-xs text-[#86868B]">
            {summary.unmatchedCollected > 0
              ? `${summary.unmatchedCollected} unmatched/blank records below`
              : '0 submissions collected yet'}
          </p>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/[0.06] bg-white p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
        {/* Group Filter Pills (Sample / Control / Extra OR State) */}
        <div className="inline-flex flex-wrap rounded-xl bg-[#F5F5F7] p-1">
          <button
            type="button"
            onClick={() => onGroupFilterChange('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              groupFilter === 'all'
                ? 'bg-white text-[#1D1D1F] shadow-sm'
                : 'text-[#6E6E73] hover:text-[#1D1D1F]'
            }`}
          >
            All {groupByField === 'state' ? 'States' : 'Villages'}
          </button>
          {groups.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => onGroupFilterChange(g)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                groupFilter === g
                  ? 'bg-white text-[#1D1D1F] shadow-sm'
                  : 'text-[#6E6E73] hover:text-[#1D1D1F]'
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        {/* Search + District + Status Filters */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#86868B]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchQueryChange(e.target.value)}
              placeholder="Search village, block, Pashu Sakhi, CRP..."
              className="w-48 rounded-xl border border-black/10 bg-[#FAFAFC] pl-8 pr-7 py-1.5 text-xs text-[#1D1D1F] focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchQueryChange('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#86868B] hover:text-[#1D1D1F]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <select
            value={districtFilter}
            onChange={(e) => onDistrictFilterChange(e.target.value)}
            className="rounded-xl border border-black/10 bg-[#FAFAFC] px-3 py-1.5 text-xs font-medium text-[#1D1D1F] focus:border-blue-500 focus:bg-white focus:outline-none"
          >
            <option value="all">All Districts</option>
            {districts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            className="rounded-xl border border-black/10 bg-[#FAFAFC] px-3 py-1.5 text-xs font-medium text-[#1D1D1F] focus:border-blue-500 focus:bg-white focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="done">Target Reached (Done + Over)</option>
            <option value="in_progress">In Progress</option>
            <option value="not_started">Not Started</option>
            <option value="over_target">Over Target Only</option>
          </select>
        </div>
      </section>

      {/* Main Village Comparison Table */}
      <div className="rounded-2xl border border-black/[0.07] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.03)] overflow-hidden">
        <div className="matrix-scroll overflow-x-auto max-h-[68vh]">
          <table className="w-full border-separate border-spacing-0 text-left text-sm">
            <thead className="sticky top-0 z-20 bg-[#FAFAFC]">
              <tr>
                <th
                  onClick={() => onSort('name')}
                  className="cursor-pointer select-none border-b border-black/[0.07] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#6E6E73] hover:text-[#1D1D1F]"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Village ({rows.length})</span>
                    <SortIcon active={sortBy === 'name'} dir={sortDir} />
                  </div>
                </th>

                <th
                  onClick={() => onSort('district')}
                  className="cursor-pointer select-none border-b border-black/[0.07] px-3 py-3 text-xs font-semibold uppercase tracking-wider text-[#6E6E73] hover:text-[#1D1D1F]"
                >
                  <div className="flex items-center gap-1.5">
                    <span>District / Block</span>
                    <SortIcon active={sortBy === 'district'} dir={sortDir} />
                  </div>
                </th>

                <th
                  onClick={() => onSort('pashuSakhi')}
                  className="min-w-[140px] cursor-pointer select-none border-b border-black/[0.07] px-3 py-3 text-xs font-semibold uppercase tracking-wider text-[#6E6E73] hover:text-[#1D1D1F]"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Pashu Sakhi</span>
                    <SortIcon active={sortBy === 'pashuSakhi'} dir={sortDir} />
                  </div>
                </th>

                <th
                  onClick={() => onSort('crp')}
                  className="min-w-[140px] cursor-pointer select-none border-b border-black/[0.07] px-3 py-3 text-xs font-semibold uppercase tracking-wider text-[#6E6E73] hover:text-[#1D1D1F]"
                >
                  <div className="flex items-center gap-1.5">
                    <span>CRP</span>
                    <SortIcon active={sortBy === 'crp'} dir={sortDir} />
                  </div>
                </th>

                <th
                  onClick={() => onSort('target')}
                  className="cursor-pointer select-none border-b border-black/[0.07] px-3 py-3 text-right text-xs font-semibold uppercase tracking-wider text-[#6E6E73] hover:text-[#1D1D1F]"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Target</span>
                    <SortIcon active={sortBy === 'target'} dir={sortDir} />
                  </div>
                </th>

                {hasForm2 && (
                  <>
                    <th
                      onClick={() => onSort('form1')}
                      title={form1Name}
                      className="cursor-pointer select-none border-b border-black/[0.07] px-3 py-3 text-right text-xs font-semibold text-blue-700"
                    >
                      <div className="flex items-center justify-end gap-1">
                        <span className="h-2 w-2 rounded-full bg-blue-500" />
                        <span>{f1Short}</span>
                        <SortIcon active={sortBy === 'form1'} dir={sortDir} />
                      </div>
                    </th>
                    <th
                      onClick={() => onSort('form2')}
                      title={form2Name}
                      className="cursor-pointer select-none border-b border-black/[0.07] px-3 py-3 text-right text-xs font-semibold text-emerald-700"
                    >
                      <div className="flex items-center justify-end gap-1">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        <span>{f2Short}</span>
                        <SortIcon active={sortBy === 'form2'} dir={sortDir} />
                      </div>
                    </th>
                  </>
                )}

                <th
                  onClick={() => onSort('collected')}
                  className="cursor-pointer select-none border-b border-black/[0.07] px-3 py-3 text-right text-xs font-semibold uppercase tracking-wider text-[#1D1D1F]"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Collected</span>
                    <SortIcon active={sortBy === 'collected'} dir={sortDir} />
                  </div>
                </th>

                <th
                  onClick={() => onSort('remaining')}
                  className="cursor-pointer select-none border-b border-black/[0.07] px-3 py-3 text-right text-xs font-semibold uppercase tracking-wider text-[#6E6E73]"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Diff / Left</span>
                    <SortIcon active={sortBy === 'remaining'} dir={sortDir} />
                  </div>
                </th>

                <th
                  onClick={() => onSort('pct')}
                  className="min-w-[150px] cursor-pointer select-none border-b border-black/[0.07] px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6E6E73]"
                >
                  <div className="flex items-center gap-1">
                    <span>Progress</span>
                    <SortIcon active={sortBy === 'pct'} dir={sortDir} />
                  </div>
                </th>

                <th className="border-b border-black/[0.07] px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-[#6E6E73]">
                  Status
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-black/[0.05]">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={hasForm2 ? 11 : 9} className="py-16 text-center text-sm text-[#6E6E73]">
                    No villages match the current filters.
                  </td>
                </tr>
              ) : (
                rows.map((row) => {
                  const isExpanded = expandedId === row.id;
                  const canExpand = row.surveyorList.length > 0;
                  const barColor =
                    row.status === 'over_target'
                      ? 'bg-[#0071E3]'
                      : row.status === 'completed'
                        ? 'bg-emerald-500'
                        : row.status === 'extra'
                          ? 'bg-purple-500'
                          : 'bg-amber-500';

                  return (
                    <React.Fragment key={row.id}>
                      <tr
                        onClick={() => canExpand && toggleExpand(row.id)}
                        className={`transition-colors ${canExpand ? 'cursor-pointer hover:bg-[#F5F5F7]/70' : ''}`}
                      >
                        <td className="border-b border-black/[0.05] px-4 py-3">
                          <div className="flex items-center gap-2">
                            {canExpand ? (
                              isExpanded ? (
                                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#86868B]" />
                              ) : (
                                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#86868B]" />
                              )
                            ) : (
                              <span className="w-3.5 shrink-0" />
                            )}
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-[#1D1D1F]">{row.name}</span>
                                {row.type && (
                                  <span
                                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                                      row.type === 'Sample'
                                        ? 'bg-blue-50 text-blue-700'
                                        : row.type === 'Control'
                                          ? 'bg-slate-100 text-slate-700'
                                          : 'bg-purple-50 text-purple-700'
                                    }`}
                                  >
                                    {row.type}
                                  </span>
                                )}
                                {row.isClc && (
                                  <span className="rounded-md bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700">
                                    CLC
                                  </span>
                                )}
                              </div>
                              {row.state && (
                                <span className="text-[11px] text-[#86868B]">{row.state}</span>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="border-b border-black/[0.05] px-3 py-3">
                          <div className="flex flex-col leading-tight">
                            <span className="text-xs font-medium text-[#1D1D1F]">{row.district}</span>
                            <span className="text-[11px] text-[#86868B]">{row.block}</span>
                          </div>
                        </td>

                        <td className="border-b border-black/[0.05] px-3 py-3">
                          {row.pashuSakhi?.name ? (
                            <div className="flex flex-col leading-tight">
                              <span className="text-xs font-medium text-[#1D1D1F]">{row.pashuSakhi.name}</span>
                              {row.pashuSakhi.phone && (
                                <a
                                  href={`tel:${row.pashuSakhi.phone}`}
                                  onClick={(e) => e.stopPropagation()}
                                  className="text-[11px] text-[#0071E3] hover:underline tabular-nums"
                                >
                                  {row.pashuSakhi.phone}
                                </a>
                              )}
                            </div>
                          ) : (
                            <span className="text-xs text-[#C7C7CC]">—</span>
                          )}
                        </td>

                        <td className="border-b border-black/[0.05] px-3 py-3">
                          {row.crp?.name ? (
                            <div className="flex flex-col leading-tight">
                              <span className="text-xs font-medium text-[#1D1D1F]">{row.crp.name}</span>
                              {row.crp.phone && (
                                <a
                                  href={`tel:${row.crp.phone}`}
                                  onClick={(e) => e.stopPropagation()}
                                  className="text-[11px] text-[#0071E3] hover:underline tabular-nums"
                                >
                                  {row.crp.phone}
                                </a>
                              )}
                            </div>
                          ) : (
                            <span className="text-xs text-[#C7C7CC]">—</span>
                          )}
                        </td>

                        <td className="border-b border-black/[0.05] px-3 py-3 text-right tabular-nums text-xs font-semibold text-[#6E6E73]">
                          {row.target > 0 ? row.target.toLocaleString() : '—'}
                        </td>

                        {hasForm2 && (
                          <>
                            <td className="border-b border-black/[0.05] px-3 py-3 text-right tabular-nums text-xs font-semibold text-blue-700">
                              {row.form1 > 0 ? row.form1.toLocaleString() : <span className="text-[#D2D2D7]">0</span>}
                            </td>
                            <td className="border-b border-black/[0.05] px-3 py-3 text-right tabular-nums text-xs font-semibold text-emerald-700">
                              {row.form2 > 0 ? row.form2.toLocaleString() : <span className="text-[#D2D2D7]">0</span>}
                            </td>
                          </>
                        )}

                        <td className="border-b border-black/[0.05] px-3 py-3 text-right tabular-nums text-sm font-bold text-[#1D1D1F]">
                          {row.collected.toLocaleString()}
                        </td>

                        <td className="border-b border-black/[0.05] px-3 py-3 text-right tabular-nums text-xs font-semibold">
                          {row.target <= 0 ? (
                            <span className="text-purple-700">+{row.collected}</span>
                          ) : row.diff > 0 ? (
                            <span className="text-blue-700">+{row.diff} over</span>
                          ) : row.diff === 0 ? (
                            <span className="text-emerald-700">Exact</span>
                          ) : (
                            <span className="text-amber-700">{row.remaining} left</span>
                          )}
                        </td>

                        <td className="border-b border-black/[0.05] px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#F5F5F7]">
                              <div
                                className={`h-full rounded-full transition-all ${barColor}`}
                                style={{ width: `${Math.min(100, row.pct)}%` }}
                              />
                            </div>
                            <span className="w-10 text-right text-xs font-semibold tabular-nums text-[#1D1D1F]">
                              {row.target > 0 ? `${row.pct}%` : '—'}
                            </span>
                          </div>
                        </td>

                        <td className="border-b border-black/[0.05] px-4 py-3 text-right">
                          <StatusBadge status={row.status} />
                        </td>
                      </tr>

                      {/* Expanded Surveyor Breakdown for this Village */}
                      {isExpanded && (
                        <tr className="bg-[#FAFAFC]">
                          <td colSpan={hasForm2 ? 11 : 9} className="border-b border-black/[0.06] px-10 py-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-[#6E6E73] mr-1">
                                <MapPin className="h-3 w-3" />
                                Surveyors in {row.name}:
                              </span>
                              {row.surveyorList.map((s) => (
                                <span
                                  key={s.name}
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-black/[0.08] bg-white px-2.5 py-1 text-xs"
                                >
                                  <span className="font-medium text-[#1D1D1F]">{s.name}</span>
                                  <span className="font-bold tabular-nums text-[#0071E3]">{s.total}</span>
                                  {hasForm2 && (
                                    <span className="text-[10px] text-[#86868B] tabular-nums">
                                      ({s.form1} / {s.form2})
                                    </span>
                                  )}
                                </span>
                              ))}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>

            {/* Sticky Totals Footer */}
            <tfoot className="sticky bottom-0 z-20 bg-[#F5F5F7]">
              <tr>
                <td className="border-t border-black/[0.08] px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1D1D1F]">
                  Totals ({rows.length} villages)
                </td>
                <td className="border-t border-black/[0.08] px-3 py-3 text-xs text-[#6E6E73]" />
                <td className="border-t border-black/[0.08] px-3 py-3 text-xs text-[#6E6E73]" />
                <td className="border-t border-black/[0.08] px-3 py-3 text-xs text-[#6E6E73]" />
                <td className="border-t border-black/[0.08] px-3 py-3 text-right tabular-nums text-xs font-bold text-[#1D1D1F]">
                  {summary.totalTarget.toLocaleString()}
                </td>
                {hasForm2 && (
                  <>
                    <td className="border-t border-black/[0.08] px-3 py-3 text-right tabular-nums text-xs font-bold text-blue-700">
                      {summary.totalForm1.toLocaleString()}
                    </td>
                    <td className="border-t border-black/[0.08] px-3 py-3 text-right tabular-nums text-xs font-bold text-emerald-700">
                      {summary.totalForm2.toLocaleString()}
                    </td>
                  </>
                )}
                <td className="border-t border-black/[0.08] px-3 py-3 text-right tabular-nums text-sm font-bold text-[#1D1D1F]">
                  {summary.matchedCollected.toLocaleString()}
                </td>
                <td className="border-t border-black/[0.08] px-3 py-3 text-right tabular-nums text-xs font-bold text-[#6E6E73]">
                  {summary.totalTarget > summary.matchedCollected
                    ? `${(summary.totalTarget - summary.matchedCollected).toLocaleString()} left`
                    : `+${(summary.matchedCollected - summary.totalTarget).toLocaleString()} over`}
                </td>
                <td className="border-t border-black/[0.08] px-4 py-3">
                  <span className="text-xs font-bold tabular-nums text-[#0071E3]">{summary.overallPct}%</span>
                </td>
                <td className="border-t border-black/[0.08] px-4 py-3 text-right text-xs font-semibold text-[#6E6E73]">
                  {summary.completedCount}/{summary.totalSampleVillages} done
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Unmatched / Blank Village Submissions Callout */}
      {unmatched.length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-900">
            <AlertCircle className="h-4 w-4 text-amber-600" />
            <span>
              Unmatched or Blank Village Submissions ({summary.unmatchedCollected} records not in sample list)
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {unmatched.map((u) => (
              <div
                key={u.id}
                className="inline-flex items-center gap-2 rounded-xl border border-amber-200/80 bg-white px-3 py-1.5 text-xs"
              >
                <span className="font-semibold text-[#1D1D1F]">{u.name}</span>
                <span className="rounded-full bg-amber-100 px-2 py-0.5 font-bold tabular-nums text-amber-900">
                  {u.collected}
                </span>
                <span className="text-[11px] text-[#6E6E73]">
                  ({u.surveyorList.map((s) => `${s.name}: ${s.total}`).join(', ')})
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
