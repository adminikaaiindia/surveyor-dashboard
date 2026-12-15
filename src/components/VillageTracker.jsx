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
  lockStateFilter = false,
  lockDistrictFilter = false,
}) {
  const [expandedId, setExpandedId] = useState(null);
  const {
    rows,
    unmatched,
    groups,
    districts,
    groupByField,
    entityLabel = 'Village',
    entityPlural = 'Villages',
    showContacts = false,
    showGenderAgeQuotas = false,
    summary,
  } = comparison;
  const entityLabelLower = entityLabel.toLowerCase();
  const entityPluralLower = entityPlural.toLowerCase();
  const colCount = 7 + (showContacts ? 3 : 0) + (showGenderAgeQuotas ? 4 : (hasForm2 ? 2 : 0));

  const renderQuotaCell = (collected, target) => {
    const isZeroViolation = collected > 0 && target === 0;
    const isOver = target > 0 && collected > target;
    const isDone = target > 0 && collected === target;
    const cls = isZeroViolation
      ? 'text-red-700 bg-red-50/80'
      : isOver
        ? 'text-amber-800 bg-amber-50/80'
        : isDone
          ? 'text-emerald-700'
          : collected > 0
            ? 'text-[#14181F]'
            : 'text-[#9AA5B1]';
    return (
      <td className={`border-b border-black/[0.05] px-2.5 py-3 text-right tabular-nums text-xs font-semibold ${cls}`}>
        <span>{collected}</span>
        <span className="font-normal text-[#86868B]"> / {target}</span>
      </td>
    );
  };

  const toggleExpand = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const f1Short = form1Name.split(' - ').pop() || 'Form 1';
  const f2Short = form2Name.split(' - ').pop() || 'Form 2';

  return (
    <div className="space-y-3 sm:space-y-5">
      {/* Village KPI Strip — primary progress card + 3 quiet stat cells */}
      <section className="grid grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3">
        <div className="col-span-3 lg:col-span-2 rounded-xl border border-black/[0.08] bg-white p-3.5 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#525866]">Collected vs sample target</span>
            <span className="text-xs font-semibold text-[#0A5B8D] tabular-nums shrink-0">
              {summary.overallPct}% complete
            </span>
          </div>
          <div className="mt-1.5 sm:mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-xl sm:text-2xl font-semibold tracking-tight tabular-nums text-[#14181F]">
              {summary.matchedCollected.toLocaleString()}
            </span>
            <span className="text-xs sm:text-sm font-normal text-[#68707D] tabular-nums">
              of {summary.totalTarget.toLocaleString()} target {showGenderAgeQuotas ? 'students' : 'households'}
            </span>
          </div>
          <div className="mt-2.5 sm:mt-3 h-2 w-full overflow-hidden rounded-full bg-[#F1F3F5]">
            <div
              className="h-full rounded-full bg-[#0A5B8D] transition-[width] duration-200 ease-out"
              style={{ width: `${Math.min(100, summary.overallPct)}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-black/[0.08] bg-white p-3 sm:p-5">
          <span className="text-[11px] sm:text-xs font-medium text-[#525866] block truncate">Target reached</span>
          <p className="mt-1 sm:mt-2 text-lg sm:text-2xl font-semibold tracking-tight tabular-nums text-[#0B6B2E]">
            {summary.completedCount}{' '}
            <span className="text-xs sm:text-sm font-normal text-[#68707D]">/ {summary.totalSampleVillages}</span>
          </p>
          <p className="mt-0.5 sm:mt-1 text-[10px] sm:text-xs text-[#68707D] truncate">
            {summary.overTargetCount > 0
              ? `${summary.overTargetCount} above target`
              : 'At or above'}
          </p>
        </div>

        <div className="rounded-xl border border-black/[0.08] bg-white p-3 sm:p-5">
          <span className="text-[11px] sm:text-xs font-medium text-[#525866] block truncate">In progress</span>
          <p className="mt-1 sm:mt-2 text-lg sm:text-2xl font-semibold tracking-tight tabular-nums text-amber-700">
            {summary.inProgressCount}
          </p>
          <p className="mt-0.5 sm:mt-1 text-[10px] sm:text-xs text-[#68707D] truncate">Below target</p>
        </div>

        <div className="rounded-xl border border-black/[0.08] bg-white p-3 sm:p-5">
          <span className="text-[11px] sm:text-xs font-medium text-[#525866] block truncate">Not started</span>
          <p className="mt-1 sm:mt-2 text-lg sm:text-2xl font-semibold tracking-tight tabular-nums text-[#14181F]">
            {summary.notStartedCount}
          </p>
          <p className="mt-0.5 sm:mt-1 text-[10px] sm:text-xs text-[#68707D] truncate">
            {summary.unmatchedCollected > 0
              ? `${summary.unmatchedCollected} unmatched`
              : '0 submissions'}
          </p>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2.5 sm:gap-3 rounded-xl border border-black/[0.08] bg-white p-2.5 sm:p-3">
        {!(lockStateFilter && groupByField === 'state') ? (
          <div className="flex flex-wrap rounded-lg bg-[#F1F3F5] p-1 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => onGroupFilterChange('all')}
              className={`flex-1 sm:flex-none rounded-md px-2.5 sm:px-3 py-1.5 text-xs font-medium transition-colors ${
                groupFilter === 'all'
                  ? 'bg-white text-[#14181F] border border-black/[0.06]'
                  : 'text-[#525866] hover:text-[#14181F]'
              }`}
            >
              All {groupByField === 'state' ? 'states' : entityPluralLower}
            </button>
            {groups.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => onGroupFilterChange(g)}
                className={`flex-1 sm:flex-none rounded-md px-2.5 sm:px-3 py-1.5 text-xs font-medium transition-colors ${
                  groupFilter === g
                    ? 'bg-white text-[#14181F] border border-black/[0.06]'
                    : 'text-[#525866] hover:text-[#14181F]'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        ) : (
          <div className="text-xs font-medium text-[#525866]">
            State: <strong className="text-[#14181F]">{groupFilter}</strong>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 w-full sm:w-auto">
          <div className="relative w-full sm:w-52">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#68707D]" strokeWidth={1.5} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchQueryChange(e.target.value)}
              placeholder={showContacts ? `Search ${entityLabelLower}, block, or contact` : `Search ${entityLabelLower} or block`}
              className="w-full rounded-lg border border-black/10 bg-[#F8F9FA] pl-8 pr-7 py-1.5 text-xs text-[#14181F] placeholder:text-[#68707D] focus:border-[#0A5B8D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0A5B8D]/20"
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

          <div className="grid grid-cols-2 sm:flex items-center gap-2">
            {!lockDistrictFilter && (
              <select
                value={districtFilter}
                onChange={(e) => onDistrictFilterChange(e.target.value)}
                className="min-w-0 w-full sm:w-auto rounded-lg border border-black/10 bg-[#F8F9FA] px-2.5 sm:px-3 py-1.5 text-xs font-medium text-[#14181F] focus:border-[#0A5B8D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0A5B8D]/20"
              >
                <option value="all">All districts</option>
                {districts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            )}

            <select
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value)}
              className="min-w-0 w-full sm:w-auto rounded-lg border border-black/10 bg-[#F8F9FA] px-2.5 sm:px-3 py-1.5 text-xs font-medium text-[#14181F] focus:border-[#0A5B8D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0A5B8D]/20"
            >
              <option value="all">All statuses</option>
              <option value="done">Target reached</option>
              <option value="in_progress">In progress</option>
              <option value="not_started">Not started</option>
              <option value="over_target">Over target only</option>
            </select>
          </div>
        </div>
      </section>

      {/* Mobile & Tablet Village Cards (No horizontal scroll) */}
      <div className="lg:hidden space-y-2.5">
        {/* Sort & Summary Bar */}
        <div className="rounded-xl border border-black/[0.08] bg-white p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#14181F]">
              {entityPlural} ({rows.length})
            </span>
            <div className="flex items-center gap-1.5">
              <select
                value={sortBy === 'default' ? 'name' : sortBy}
                onChange={(e) => onSort(e.target.value)}
                aria-label="Sort villages by"
                className="rounded-lg border border-black/10 bg-[#F8F9FA] px-2.5 py-1 text-xs font-medium text-[#14181F] focus:border-[#0A5B8D] focus:bg-white focus:outline-none"
              >
                <option value="name">Sort: {entityLabel}</option>
                <option value="district">Sort: District</option>
                <option value="collected">Sort: Collected</option>
                <option value="target">Sort: Target</option>
                <option value="remaining">Sort: Diff / Left</option>
                <option value="pct">Sort: Progress</option>
              </select>
              <button
                type="button"
                onClick={() => onSort(sortBy === 'default' ? 'name' : sortBy)}
                aria-label="Toggle sort direction"
                className="inline-flex items-center justify-center rounded-lg border border-black/10 bg-[#F8F9FA] p-1.5 text-[#525866] active:bg-[#E8ECF0]"
              >
                <SortIcon active={sortBy !== 'default'} dir={sortDir} />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-lg bg-[#F8F9FA] px-2.5 py-1.5 text-[11px] tabular-nums">
            <span className="font-medium text-[#525866]">
              Total:{' '}
              <strong className="text-[#14181F]">{summary.matchedCollected.toLocaleString()}</strong> /{' '}
              {summary.totalTarget.toLocaleString()} ({summary.overallPct}%)
            </span>
            {hasForm2 && (
              <span className="font-medium">
                <span className="text-[#0A5B8D]">{f1Short}: {summary.totalForm1.toLocaleString()}</span>
                <span className="text-[#9AA5B1]"> · </span>
                <span className="text-[#0B6B2E]">{f2Short}: {summary.totalForm2.toLocaleString()}</span>
              </span>
            )}
          </div>
        </div>

        {rows.length === 0 ? (
          <div className="rounded-xl border border-black/[0.08] bg-white py-12 px-4 text-center text-sm text-[#6E6E73]">
            No {entityPluralLower} match the current filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {rows.map((row) => {
              const isExpanded = expandedId === row.id;
              const hasContacts =
                showContacts &&
                Boolean(
                  (Array.isArray(row.pashuSakhi) ? row.pashuSakhi.length > 0 : row.pashuSakhi) ||
                    (Array.isArray(row.crp) ? row.crp.length > 0 : row.crp) ||
                    (Array.isArray(row.pi) ? row.pi.length > 0 : row.pi?.name)
                );
              const canExpand = row.surveyorList.length > 0 || hasContacts;
              const barColor =
                row.status === 'over_target'
                  ? 'bg-[#0A5B8D]'
                  : row.status === 'completed'
                    ? 'bg-[#0B6B2E]'
                    : row.status === 'extra'
                      ? 'bg-slate-500'
                      : 'bg-amber-500';

              return (
                <div
                  key={row.id}
                  className="rounded-xl border border-black/[0.08] bg-white overflow-hidden"
                >
                  <div
                    onClick={() => canExpand && toggleExpand(row.id)}
                    className={`p-3 space-y-2.5 ${canExpand ? 'cursor-pointer active:bg-[#F8F9FA]' : ''}`}
                  >
                    {/* Header: Village Name + Status */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-semibold text-[#1D1D1F] leading-snug">
                            {row.name}
                          </span>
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
                        <p className="mt-0.5 text-[11px] text-[#68707D]">
                          {[row.district, row.block, row.state].filter(Boolean).join(' · ')}
                        </p>
                      </div>
                      <div className="shrink-0">
                        <StatusBadge status={row.status} />
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="flex items-center gap-2">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#F1F3F5]">
                        <div
                          className={`h-full rounded-full transition-all ${barColor}`}
                          style={{ width: `${Math.min(100, row.pct)}%` }}
                        />
                      </div>
                      <span className="text-xs font-semibold tabular-nums text-[#14181F] shrink-0">
                        {row.target > 0 ? `${row.pct}%` : '—'}
                      </span>
                    </div>

                    {/* Key Metrics Row */}
                    <div className="grid grid-cols-3 gap-1.5 rounded-lg bg-[#F8F9FA] p-2 text-center">
                      <div>
                        <div className="text-[10px] font-medium text-[#68707D]">Collected</div>
                        <div className="text-sm font-bold tabular-nums text-[#14181F]">
                          {row.collected.toLocaleString()}
                        </div>
                      </div>
                      <div className="border-x border-black/[0.06]">
                        <div className="text-[10px] font-medium text-[#68707D]">Target</div>
                        <div className="text-sm font-semibold tabular-nums text-[#525866]">
                          {row.target > 0 ? row.target.toLocaleString() : '—'}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] font-medium text-[#68707D]">Diff / Left</div>
                        <div className="text-xs font-semibold tabular-nums mt-0.5">
                          {row.target <= 0 ? (
                            <span className="text-purple-700">+{row.collected}</span>
                          ) : row.diff > 0 ? (
                            <span className="text-blue-700">+{row.diff} over</span>
                          ) : row.diff === 0 ? (
                            <span className="text-emerald-700">Exact</span>
                          ) : (
                            <span className="text-amber-700">{row.remaining} left</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Gender/Age Quotas or Form 1 / Form 2 split + Expand hint */}
                    {showGenderAgeQuotas && (
                      <div className="grid grid-cols-2 gap-1.5 text-[11px] tabular-nums">
                        <div className="flex items-center justify-between rounded-md bg-blue-50/70 px-2 py-1">
                          <span className="font-medium text-blue-800">Boys 10–14</span>
                          {renderQuotaCell(row.boys10_14, row.targetBoys10_14)}
                        </div>
                        <div className="flex items-center justify-between rounded-md bg-sky-50/70 px-2 py-1">
                          <span className="font-medium text-sky-800">Boys 15–18</span>
                          {renderQuotaCell(row.boys15_18, row.targetBoys15_18)}
                        </div>
                        <div className="flex items-center justify-between rounded-md bg-pink-50/70 px-2 py-1">
                          <span className="font-medium text-pink-800">Girls 10–14</span>
                          {renderQuotaCell(row.girls10_14, row.targetGirls10_14)}
                        </div>
                        <div className="flex items-center justify-between rounded-md bg-rose-50/70 px-2 py-1">
                          <span className="font-medium text-rose-800">Girls 15–18</span>
                          {renderQuotaCell(row.girls15_18, row.targetGirls15_18)}
                        </div>
                      </div>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11px]">
                      {!showGenderAgeQuotas && hasForm2 ? (
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 tabular-nums font-medium">
                          <span className="inline-flex items-center gap-1 text-[#0A5B8D] whitespace-nowrap">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#0A5B8D]" />
                            {f1Short}: {row.form1.toLocaleString()}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[#0B6B2E] whitespace-nowrap">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#0B6B2E]" />
                            {f2Short}: {row.form2.toLocaleString()}
                          </span>
                        </div>
                      ) : (
                        <span />
                      )}

                      {canExpand && (
                        <span className="inline-flex items-center gap-1 font-medium text-[#0A5B8D] shrink-0">
                          {isExpanded ? 'Hide details' : showContacts ? 'Contacts & surveyors' : 'Surveyors'}
                          {isExpanded ? (
                            <ChevronDown className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronRight className="h-3.5 w-3.5" />
                          )}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Expanded Contacts & Surveyors */}
                  {isExpanded && (
                    <div className="border-t border-black/[0.06] bg-[#F8F9FA] p-3 space-y-2.5">
                      {hasContacts && (
                        <div className="grid grid-cols-1 gap-2 text-xs">
                          {(Array.isArray(row.pashuSakhi) ? row.pashuSakhi.length > 0 : row.pashuSakhi) && (
                            <div className="flex items-start justify-between gap-2 rounded-lg bg-white border border-black/[0.06] px-2.5 py-1.5">
                              <span className="text-[11px] font-medium text-[#68707D] shrink-0">Pashu Sakhi</span>
                              <div className="text-right">
                                <ContactCell value={row.pashuSakhi} />
                              </div>
                            </div>
                          )}
                          {(Array.isArray(row.crp) ? row.crp.length > 0 : row.crp) && (
                            <div className="flex items-start justify-between gap-2 rounded-lg bg-white border border-black/[0.06] px-2.5 py-1.5">
                              <span className="text-[11px] font-medium text-[#68707D] shrink-0">CRP</span>
                              <div className="text-right">
                                <ContactCell value={row.crp} />
                              </div>
                            </div>
                          )}
                          {(Array.isArray(row.pi) ? row.pi.length > 0 : row.pi?.name) && (
                            <div className="flex items-start justify-between gap-2 rounded-lg bg-white border border-black/[0.06] px-2.5 py-1.5">
                              <span className="text-[11px] font-medium text-[#68707D] shrink-0">PI</span>
                              <div className="text-right">
                                <ContactCell value={row.pi} />
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {row.surveyorList.length > 0 && (
                        <div className="space-y-1.5">
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#525866]">
                            <MapPin className="h-3 w-3" strokeWidth={1.5} />
                            Surveyors in {row.name}
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {row.surveyorList.map((s) => (
                              <span
                                key={s.name}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-black/[0.08] bg-white px-2 py-1 text-xs"
                              >
                                <span className="font-medium text-[#1D1D1F]">{s.name}</span>
                                <span className="font-bold tabular-nums text-[#0071E3]">{s.total}</span>
                                {hasForm2 && (
                                  <span className="text-[10px] text-[#86868B] tabular-nums">
                                    ({s.form1}/{s.form2})
                                  </span>
                                )}
                              </span>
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

      {/* Main Village Comparison Table (Desktop) */}
      <div className="hidden lg:block rounded-xl border border-black/[0.08] bg-white overflow-hidden">
        <div className="matrix-scroll overflow-x-auto max-h-[68vh]">
          <table className="w-full border-separate border-spacing-0 text-left text-sm">
            <thead className="sticky top-0 z-20 bg-[#F8F9FA]">
              <tr>
                <th
                  onClick={() => onSort('name')}
                  className="cursor-pointer select-none border-b border-black/[0.08] px-4 py-3 text-xs font-medium text-[#525866] hover:text-[#14181F] transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    <span>{entityLabel} ({rows.length})</span>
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

                {showContacts && (
                  <>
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
                  </>
                )}

                <th
                  onClick={() => onSort('target')}
                  className="cursor-pointer select-none border-b border-black/[0.08] px-3 py-3 text-right text-xs font-medium text-[#525866] hover:text-[#14181F] transition-colors"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Target</span>
                    <SortIcon active={sortBy === 'target'} dir={sortDir} />
                  </div>
                </th>

                {showGenderAgeQuotas ? (
                  <>
                    <th
                      onClick={() => onSort('boys10_14')}
                      title="Boys 10–14 (Collected / Target)"
                      className="cursor-pointer select-none border-b border-black/[0.08] px-2.5 py-3 text-right text-xs font-medium text-[#0A5B8D]"
                    >
                      <div className="flex items-center justify-end gap-1">
                        <span>Boys 10–14</span>
                        <SortIcon active={sortBy === 'boys10_14'} dir={sortDir} />
                      </div>
                    </th>
                    <th
                      onClick={() => onSort('boys15_18')}
                      title="Boys 15–18 (Collected / Target)"
                      className="cursor-pointer select-none border-b border-black/[0.08] px-2.5 py-3 text-right text-xs font-medium text-[#0A5B8D]"
                    >
                      <div className="flex items-center justify-end gap-1">
                        <span>Boys 15–18</span>
                        <SortIcon active={sortBy === 'boys15_18'} dir={sortDir} />
                      </div>
                    </th>
                    <th
                      onClick={() => onSort('girls10_14')}
                      title="Girls 10–14 (Collected / Target)"
                      className="cursor-pointer select-none border-b border-black/[0.08] px-2.5 py-3 text-right text-xs font-medium text-[#0B6B2E]"
                    >
                      <div className="flex items-center justify-end gap-1">
                        <span>Girls 10–14</span>
                        <SortIcon active={sortBy === 'girls10_14'} dir={sortDir} />
                      </div>
                    </th>
                    <th
                      onClick={() => onSort('girls15_18')}
                      title="Girls 15–18 (Collected / Target)"
                      className="cursor-pointer select-none border-b border-black/[0.08] px-2.5 py-3 text-right text-xs font-medium text-[#0B6B2E]"
                    >
                      <div className="flex items-center justify-end gap-1">
                        <span>Girls 15–18</span>
                        <SortIcon active={sortBy === 'girls15_18'} dir={sortDir} />
                      </div>
                    </th>
                  </>
                ) : hasForm2 && (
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
                  <td colSpan={colCount} className="py-16 text-center text-sm text-[#6E6E73]">
                    No {entityPluralLower} match the current filters.
                  </td>
                </tr>
              ) : (
                rows.map((row) => {
                  const isExpanded = expandedId === row.id;
                  const canExpand = row.surveyorList.length > 0 || (showContacts && Boolean(row.pi?.name));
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

                        {showContacts && (
                          <>
                            <td className="border-b border-black/[0.05] px-3 py-3">
                              <ContactCell value={row.pashuSakhi} />
                            </td>

                            <td className="border-b border-black/[0.05] px-3 py-3">
                              <ContactCell value={row.crp} />
                            </td>

                            <td className="border-b border-black/[0.05] px-3 py-3">
                              <ContactCell value={row.pi} />
                            </td>
                          </>
                        )}

                        <td className="border-b border-black/[0.05] px-3 py-3 text-right tabular-nums text-xs font-semibold text-[#6E6E73]">
                          {row.target > 0 ? row.target.toLocaleString() : '—'}
                        </td>

                        {showGenderAgeQuotas ? (
                          <>
                            {renderQuotaCell(row.boys10_14 || 0, row.targetBoys10_14 ?? 0)}
                            {renderQuotaCell(row.boys15_18 || 0, row.targetBoys15_18 ?? 0)}
                            {renderQuotaCell(row.girls10_14 || 0, row.targetGirls10_14 ?? 0)}
                            {renderQuotaCell(row.girls15_18 || 0, row.targetGirls15_18 ?? 0)}
                          </>
                        ) : hasForm2 && (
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
                          <td colSpan={colCount} className="border-b border-black/[0.06] px-10 py-3">
                            <div className="flex flex-wrap items-center gap-2">
                              {showContacts && row.pi?.name && (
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
                  Totals ({rows.length} {entityPluralLower})
                </td>
                <td className="border-t border-black/[0.08] px-3 py-3 text-xs text-[#525866]" />
                {showContacts && (
                  <>
                    <td className="border-t border-black/[0.08] px-3 py-3 text-xs text-[#525866]" />
                    <td className="border-t border-black/[0.08] px-3 py-3 text-xs text-[#525866]" />
                    <td className="border-t border-black/[0.08] px-3 py-3 text-xs text-[#525866]" />
                  </>
                )}
                <td className="border-t border-black/[0.08] px-3 py-3 text-right tabular-nums text-xs font-semibold text-[#14181F]">
                  {summary.totalTarget.toLocaleString()}
                </td>
                {showGenderAgeQuotas ? (
                  <>
                    <td className="border-t border-black/[0.08] px-2.5 py-3 text-right tabular-nums text-xs font-semibold text-[#0A5B8D]">
                      {summary.totalBoys10_14} <span className="font-normal text-[#68707D]">/ {summary.totalTargetBoys10_14}</span>
                    </td>
                    <td className="border-t border-black/[0.08] px-2.5 py-3 text-right tabular-nums text-xs font-semibold text-[#0A5B8D]">
                      {summary.totalBoys15_18} <span className="font-normal text-[#68707D]">/ {summary.totalTargetBoys15_18}</span>
                    </td>
                    <td className="border-t border-black/[0.08] px-2.5 py-3 text-right tabular-nums text-xs font-semibold text-[#0B6B2E]">
                      {summary.totalGirls10_14} <span className="font-normal text-[#68707D]">/ {summary.totalTargetGirls10_14}</span>
                    </td>
                    <td className="border-t border-black/[0.08] px-2.5 py-3 text-right tabular-nums text-xs font-semibold text-[#0B6B2E]">
                      {summary.totalGirls15_18} <span className="font-normal text-[#68707D]">/ {summary.totalTargetGirls15_18}</span>
                    </td>
                  </>
                ) : hasForm2 && (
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
