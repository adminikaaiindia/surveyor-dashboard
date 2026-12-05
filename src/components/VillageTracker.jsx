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
  if (!active) return <ArrowUpDown className="h-3.5 w-3.5 opacity-35" strokeWidth={1.5} />;
  return dir === 'asc' ? (
    <ArrowUp className="h-3.5 w-3.5 text-[#0A5B8D]" strokeWidth={1.75} />
  ) : (
    <ArrowDown className="h-3.5 w-3.5 text-[#0A5B8D]" strokeWidth={1.75} />
  );
}

function StatusBadge({ status }) {
  if (status === 'completed') {
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-[#0B6B2E]/10 px-2 py-0.5 text-[11px] font-medium text-[#0B6B2E]">
        <CheckCircle2 className="h-3 w-3" strokeWidth={1.75} />
        Completed
      </span>
    );
  }
  if (status === 'over_target') {
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-[#0A5B8D]/10 px-2 py-0.5 text-[11px] font-medium text-[#0A5B8D]">
        <CheckCircle2 className="h-3 w-3" strokeWidth={1.75} />
        Over target
      </span>
    );
  }
  if (status === 'in_progress') {
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/12 px-2 py-0.5 text-[11px] font-medium text-amber-800">
        <Clock className="h-3 w-3" strokeWidth={1.75} />
        In progress
      </span>
    );
  }
  if (status === 'extra') {
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
        Extra village
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-[#F1F3F5] px-2 py-0.5 text-[11px] font-medium text-[#68707D]">
      <CircleDashed className="h-3 w-3" strokeWidth={1.5} />
      Not started
    </span>
  );
}

function ContactCell({ value }) {
  const list = Array.isArray(value) ? value : value ? [value] : [];
  if (list.length === 0) {
    return <span className="text-xs text-[#CBD2D9]">—</span>;
  }
  return (
    <div className="flex flex-col gap-1.5">
      {list.map((c, idx) => (
        <div key={`${c.name}-${idx}`} className="flex flex-col leading-tight">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-medium text-[#14181F]">{c.name}</span>
            {c.note && (
              <span className="rounded bg-amber-100 px-1 py-0.5 text-[9px] font-medium text-amber-800">
                {c.note}
              </span>
            )}
          </div>
          {c.phone && (
            <a
              href={`tel:${c.phone}`}
              onClick={(e) => e.stopPropagation()}
              className="text-[11px] text-[#0A5B8D] hover:underline tabular-nums"
            >
              {c.phone}
            </a>
          )}
        </div>
      ))}
    </div>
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
      {/* Village KPI Strip — primary progress card + 3 quiet stat cells */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="sm:col-span-2 rounded-xl border border-black/[0.08] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#525866]">Collected vs sample target</span>
            <span className="text-xs font-semibold text-[#0A5B8D] tabular-nums">
              {summary.overallPct}% complete
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-semibold tracking-tight tabular-nums text-[#14181F]">
              {summary.matchedCollected.toLocaleString()}
            </span>
            <span className="text-sm font-normal text-[#68707D] tabular-nums">
              of {summary.totalTarget.toLocaleString()} target households
            </span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#F1F3F5]">
            <div
              className="h-full rounded-full bg-[#0A5B8D] transition-[width] duration-200 ease-out"
              style={{ width: `${Math.min(100, summary.overallPct)}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-black/[0.08] bg-white p-5">
          <span className="text-xs font-medium text-[#525866]">Target reached</span>
          <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-[#0B6B2E]">
            {summary.completedCount}{' '}
            <span className="text-sm font-normal text-[#68707D]">/ {summary.totalSampleVillages}</span>
          </p>
          <p className="mt-1 text-xs text-[#68707D]">
            {summary.overTargetCount > 0
              ? `${summary.overTargetCount} above target`
              : 'At or above sample'}
          </p>
        </div>

        <div className="rounded-xl border border-black/[0.08] bg-white p-5">
          <span className="text-xs font-medium text-[#525866]">In progress</span>
          <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-amber-700">
            {summary.inProgressCount}
          </p>
          <p className="mt-1 text-xs text-[#68707D]">Below target sample</p>
        </div>

        <div className="rounded-xl border border-black/[0.08] bg-white p-5">
          <span className="text-xs font-medium text-[#525866]">Not started</span>
          <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-[#14181F]">
            {summary.notStartedCount}
          </p>
          <p className="mt-1 text-xs text-[#68707D]">
            {summary.unmatchedCollected > 0
              ? `${summary.unmatchedCollected} unmatched below`
              : '0 submissions yet'}
          </p>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-black/[0.08] bg-white p-3">
        <div className="inline-flex flex-wrap rounded-lg bg-[#F1F3F5] p-1">
          <button
            type="button"
            onClick={() => onGroupFilterChange('all')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              groupFilter === 'all'
                ? 'bg-white text-[#14181F] border border-black/[0.06]'
                : 'text-[#525866] hover:text-[#14181F]'
            }`}
          >
            All {groupByField === 'state' ? 'states' : 'villages'}
          </button>
          {groups.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => onGroupFilterChange(g)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                groupFilter === g
                  ? 'bg-white text-[#14181F] border border-black/[0.06]'
                  : 'text-[#525866] hover:text-[#14181F]'
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#68707D]" strokeWidth={1.5} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchQueryChange(e.target.value)}
              placeholder="Search village, block, or contact"
              className="w-52 rounded-lg border border-black/10 bg-[#F8F9FA] pl-8 pr-7 py-1.5 text-xs text-[#14181F] placeholder:text-[#68707D] focus:border-[#0A5B8D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0A5B8D]/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchQueryChange('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#68707D] hover:text-[#14181F]"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            )}
          </div>

          <select
            value={districtFilter}
            onChange={(e) => onDistrictFilterChange(e.target.value)}
            className="rounded-lg border border-black/10 bg-[#F8F9FA] px-3 py-1.5 text-xs font-medium text-[#14181F] focus:border-[#0A5B8D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0A5B8D]/20"
          >
            <option value="all">All districts</option>
            {districts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            className="rounded-lg border border-black/10 bg-[#F8F9FA] px-3 py-1.5 text-xs font-medium text-[#14181F] focus:border-[#0A5B8D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0A5B8D]/20"
          >
            <option value="all">All statuses</option>
            <option value="done">Target reached</option>
            <option value="in_progress">In progress</option>
            <option value="not_started">Not started</option>
            <option value="over_target">Over target only</option>
          </select>
        </div>
      </section>

      {/* Main Village Comparison Table */}
      <div className="rounded-xl border border-black/[0.08] bg-white overflow-hidden">
        <div className="matrix-scroll overflow-x-auto max-h-[68vh]">
          <table className="w-full border-separate border-spacing-0 text-left text-sm">
            <thead className="sticky top-0 z-20 bg-[#F8F9FA]">
              <tr>
                <th
                  onClick={() => onSort('name')}
                  className="cursor-pointer select-none border-b border-black/[0.08] px-4 py-3 text-xs font-medium text-[#525866] hover:text-[#14181F] transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Village ({rows.length})</span>
                    <SortIcon active={sortBy === 'name'} dir={sortDir} />
                  </div>
                </th>

                <th
                  onClick={() => onSort('district')}
                  className="cursor-pointer select-none border-b border-black/[0.08] px-3 py-3 text-xs font-medium text-[#525866] hover:text-[#14181F] transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    <span>District / Block</span>
                    <SortIcon active={sortBy === 'district'} dir={sortDir} />
                  </div>
                </th>

                <th
                  onClick={() => onSort('pashuSakhi')}
                  className="min-w-[140px] cursor-pointer select-none border-b border-black/[0.08] px-3 py-3 text-xs font-medium text-[#525866] hover:text-[#14181F] transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Pashu Sakhi</span>
                    <SortIcon active={sortBy === 'pashuSakhi'} dir={sortDir} />
                  </div>
                </th>

                <th
                  onClick={() => onSort('crp')}
                  className="min-w-[140px] cursor-pointer select-none border-b border-black/[0.08] px-3 py-3 text-xs font-medium text-[#525866] hover:text-[#14181F] transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    <span>CRP</span>
                    <SortIcon active={sortBy === 'crp'} dir={sortDir} />
                  </div>
                </th>

                <th
                  onClick={() => onSort('pi')}
                  className="min-w-[140px] cursor-pointer select-none border-b border-black/[0.08] px-3 py-3 text-xs font-medium text-[#525866] hover:text-[#14181F] transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    <span>PI</span>
                    <SortIcon active={sortBy === 'pi'} dir={sortDir} />
                  </div>
                </th>

                <th
                  onClick={() => onSort('target')}
                  className="cursor-pointer select-none border-b border-black/[0.08] px-3 py-3 text-right text-xs font-medium text-[#525866] hover:text-[#14181F] transition-colors"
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
                      className="cursor-pointer select-none border-b border-black/[0.08] px-3 py-3 text-right text-xs font-medium text-[#0A5B8D]"
                    >
                      <div className="flex items-center justify-end gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#0A5B8D]" />
                        <span>{f1Short}</span>
                        <SortIcon active={sortBy === 'form1'} dir={sortDir} />
                      </div>
                    </th>
                    <th
                      onClick={() => onSort('form2')}
                      title={form2Name}
                      className="cursor-pointer select-none border-b border-black/[0.08] px-3 py-3 text-right text-xs font-medium text-[#0B6B2E]"
                    >
                      <div className="flex items-center justify-end gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#0B6B2E]" />
                        <span>{f2Short}</span>
                        <SortIcon active={sortBy === 'form2'} dir={sortDir} />
                      </div>
                    </th>
                  </>
                )}

                <th
                  onClick={() => onSort('collected')}
                  className="cursor-pointer select-none border-b border-black/[0.08] px-3 py-3 text-right text-xs font-semibold text-[#14181F]"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Collected</span>
                    <SortIcon active={sortBy === 'collected'} dir={sortDir} />
                  </div>
                </th>

                <th
                  onClick={() => onSort('remaining')}
                  className="cursor-pointer select-none border-b border-black/[0.08] px-3 py-3 text-right text-xs font-medium text-[#525866]"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Diff / Left</span>
                    <SortIcon active={sortBy === 'remaining'} dir={sortDir} />
                  </div>
                </th>

                <th
                  onClick={() => onSort('pct')}
                  className="min-w-[150px] cursor-pointer select-none border-b border-black/[0.08] px-4 py-3 text-left text-xs font-medium text-[#525866]"
                >
                  <div className="flex items-center gap-1">
                    <span>Progress</span>
                    <SortIcon active={sortBy === 'pct'} dir={sortDir} />
                  </div>
                </th>

                <th className="border-b border-black/[0.08] px-4 py-3 text-right text-xs font-medium text-[#525866]">
                  Status
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-black/[0.05]">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={hasForm2 ? 12 : 10} className="py-16 text-center text-sm text-[#6E6E73]">
                    No villages match the current filters.
                  </td>
                </tr>
              ) : (
                rows.map((row) => {
                  const isExpanded = expandedId === row.id;
                  const canExpand = row.surveyorList.length > 0 || Boolean(row.pi?.name);
                  const barColor =
                    row.status === 'over_target'
                      ? 'bg-[#0A5B8D]'
                      : row.status === 'completed'
                        ? 'bg-[#0B6B2E]'
                        : row.status === 'extra'
                          ? 'bg-slate-500'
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
                          <ContactCell value={row.pashuSakhi} />
                        </td>

                        <td className="border-b border-black/[0.05] px-3 py-3">
                          <ContactCell value={row.crp} />
                        </td>

                        <td className="border-b border-black/[0.05] px-3 py-3">
                          <ContactCell value={row.pi} />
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

                      {/* Expanded Surveyor & PI Breakdown for this Village */}
                      {isExpanded && (
                        <tr className="bg-[#F8F9FA]">
                          <td colSpan={hasForm2 ? 12 : 10} className="border-b border-black/[0.06] px-10 py-3">
                            <div className="flex flex-wrap items-center gap-2">
                              {row.pi?.name && (
                                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#0A5B8D]/20 bg-[#0A5B8D]/5 px-2.5 py-1 text-xs mr-2">
                                  <span className="font-medium text-[#0A5B8D]">PI:</span>
                                  <span className="font-medium text-[#14181F]">{row.pi.name}</span>
                                  {row.pi.phone && (
                                    <a
                                      href={`tel:${row.pi.phone}`}
                                      onClick={(e) => e.stopPropagation()}
                                      className="text-[#0A5B8D] hover:underline tabular-nums"
                                    >
                                      {row.pi.phone}
                                    </a>
                                  )}
                                </span>
                              )}
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#525866] mr-1">
                                <MapPin className="h-3 w-3" strokeWidth={1.5} />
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
            <tfoot className="sticky bottom-0 z-20 bg-[#F1F3F5]">
              <tr>
                <td className="border-t border-black/[0.08] px-4 py-3 text-xs font-semibold text-[#14181F]">
                  Totals ({rows.length} villages)
                </td>
                <td className="border-t border-black/[0.08] px-3 py-3 text-xs text-[#525866]" />
                <td className="border-t border-black/[0.08] px-3 py-3 text-xs text-[#525866]" />
                <td className="border-t border-black/[0.08] px-3 py-3 text-xs text-[#525866]" />
                <td className="border-t border-black/[0.08] px-3 py-3 text-xs text-[#525866]" />
                <td className="border-t border-black/[0.08] px-3 py-3 text-right tabular-nums text-xs font-semibold text-[#14181F]">
                  {summary.totalTarget.toLocaleString()}
                </td>
                {hasForm2 && (
                  <>
                    <td className="border-t border-black/[0.08] px-3 py-3 text-right tabular-nums text-xs font-semibold text-[#0A5B8D]">
                      {summary.totalForm1.toLocaleString()}
                    </td>
                    <td className="border-t border-black/[0.08] px-3 py-3 text-right tabular-nums text-xs font-semibold text-[#0B6B2E]">
                      {summary.totalForm2.toLocaleString()}
                    </td>
                  </>
                )}
                <td className="border-t border-black/[0.08] px-3 py-3 text-right tabular-nums text-sm font-semibold text-[#14181F]">
                  {summary.matchedCollected.toLocaleString()}
                </td>
                <td className="border-t border-black/[0.08] px-3 py-3 text-right tabular-nums text-xs font-semibold text-[#525866]">
                  {summary.totalTarget > summary.matchedCollected
                    ? `${(summary.totalTarget - summary.matchedCollected).toLocaleString()} left`
                    : `+${(summary.matchedCollected - summary.totalTarget).toLocaleString()} over`}
                </td>
                <td className="border-t border-black/[0.08] px-4 py-3">
                  <span className="text-xs font-semibold tabular-nums text-[#0A5B8D]">{summary.overallPct}%</span>
                </td>
                <td className="border-t border-black/[0.08] px-4 py-3 text-right text-xs font-medium text-[#525866]">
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
