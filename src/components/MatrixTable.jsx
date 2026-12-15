import React, { useState } from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown, ChevronDown, ChevronUp } from 'lucide-react';
import { formatDateHeader } from '../utils/dataProcessor';

function getHeatClass(value, maxVal, palette) {
  if (!value || value <= 0) return 'text-[#9AA5B1]';
  const ratio = maxVal > 0 ? value / maxVal : 0;

  if (palette === 'blue') {
    if (ratio >= 0.75) return 'bg-[#0A5B8D] text-white font-semibold';
    if (ratio >= 0.45) return 'bg-[#0A5B8D]/15 text-[#07446B] font-semibold';
    if (ratio >= 0.2) return 'bg-[#0A5B8D]/8 text-[#0A5B8D] font-medium';
    return 'bg-[#0A5B8D]/5 text-[#0A5B8D]';
  }

  if (palette === 'emerald') {
    if (ratio >= 0.75) return 'bg-[#0B6B2E] text-white font-semibold';
    if (ratio >= 0.45) return 'bg-[#0B6B2E]/15 text-[#084F22] font-semibold';
    if (ratio >= 0.2) return 'bg-[#0B6B2E]/8 text-[#0B6B2E] font-medium';
    return 'bg-[#0B6B2E]/5 text-[#0B6B2E]';
  }

  if (ratio >= 0.75) return 'bg-[#0A5B8D] text-white font-semibold';
  if (ratio >= 0.45) return 'bg-[#0A5B8D]/15 text-[#07446B] font-semibold';
  if (ratio >= 0.2) return 'bg-[#0A5B8D]/8 text-[#14181F] font-medium';
  return 'bg-[#F1F3F5] text-[#14181F]';
}

function SortIcon({ active, dir }) {
  if (!active) return <ArrowUpDown className="h-3.5 w-3.5 opacity-35" strokeWidth={1.5} />;
  return dir === 'asc' ? (
    <ArrowUp className="h-3.5 w-3.5 text-[#0A5B8D]" strokeWidth={1.75} />
  ) : (
    <ArrowDown className="h-3.5 w-3.5 text-[#0A5B8D]" strokeWidth={1.75} />
  );
}

export default function MatrixTable({
  matrix,
  viewMode,
  form1Name,
  form2Name,
  hasForm2 = true,
  sortBy,
  sortDir,
  onSort,
}) {
  const [expandedRows, setExpandedRows] = useState({});
  const [showDailyTotals, setShowDailyTotals] = useState(false);

  const { dates, rows, columnTotals, summary } = matrix;
  const effectiveViewMode = hasForm2 ? viewMode : 'form1';
  const f1Short = form1Name.split(' - ').pop() || 'Form 1';
  const f2Short = form2Name.split(' - ').pop() || 'Form 2';

  const toggleRowDates = (rowKey) => {
    setExpandedRows((prev) => ({ ...prev, [rowKey]: !prev[rowKey] }));
  };

  if (rows.length === 0 || dates.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-black/[0.06] bg-white py-16 sm:py-20 px-6 text-center">
        <p className="text-base font-semibold text-[#1D1D1F]">No submissions match your current filters</p>
        <p className="mt-1.5 max-w-md text-sm text-[#6E6E73]">
          Try clearing the date range or search query, or check your Surveyor and Submission Date field mappings in Connect APIs.
        </p>
      </div>
    );
  }

  const maxForMode =
    effectiveViewMode === 'form1'
      ? Math.max(...rows.flatMap((r) => dates.map((d) => r.byDate[d]?.form1 || 0)), 1)
      : effectiveViewMode === 'form2'
        ? Math.max(...rows.flatMap((r) => dates.map((d) => r.byDate[d]?.form2 || 0)), 1)
        : Math.max(summary.maxCellTotal, 1);

  const activeSortOption = sortBy.startsWith('date:') ? 'grandTotal' : sortBy;

  return (
    <>
      {/* Mobile Card Layout (No horizontal scroll) */}
      <div className="md:hidden space-y-2.5">
        {/* Mobile Sort & Totals Header */}
        <div className="rounded-xl border border-black/[0.08] bg-white p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#14181F]">
              Surveyors ({rows.length})
            </span>
            <div className="flex items-center gap-1.5">
              <select
                value={activeSortOption}
                onChange={(e) => onSort(e.target.value)}
                aria-label="Sort surveyors by"
                className="rounded-lg border border-black/10 bg-[#F8F9FA] px-2.5 py-1 text-xs font-medium text-[#14181F] focus:border-[#0A5B8D] focus:bg-white focus:outline-none"
              >
                <option value="grandTotal">Sort: Total</option>
                <option value="surveyor">Sort: Name</option>
                {hasForm2 && <option value="form1">Sort: {f1Short}</option>}
                {hasForm2 && <option value="form2">Sort: {f2Short}</option>}
              </select>
              <button
                type="button"
                onClick={() => onSort(sortBy)}
                aria-label="Toggle sort direction"
                className="inline-flex items-center justify-center rounded-lg border border-black/10 bg-[#F8F9FA] p-1.5 text-[#525866] active:bg-[#E8ECF0]"
              >
                <SortIcon active={true} dir={sortDir} />
              </button>
            </div>
          </div>

          {/* Collapsible Daily Totals Summary */}
          <div className="rounded-lg border border-black/[0.06] bg-[#F8F9FA] overflow-hidden">
            <button
              type="button"
              onClick={() => setShowDailyTotals((v) => !v)}
              className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xs font-semibold text-[#14181F]">Daily totals</span>
                <span className="rounded-md bg-[#E8ECF0] px-1.5 py-0.5 text-xs font-semibold tabular-nums text-[#14181F]">
                  {summary.grandTotal.toLocaleString()}
                </span>
                {hasForm2 && (
                  <span className="text-[11px] font-medium tabular-nums truncate">
                    <span className="text-[#0A5B8D]">{summary.totalForm1.toLocaleString()}</span>
                    <span className="text-[#9AA5B1]"> / </span>
                    <span className="text-[#0B6B2E]">{summary.totalForm2.toLocaleString()}</span>
                  </span>
                )}
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0A5B8D] shrink-0">
                {showDailyTotals ? 'Hide' : `${dates.length}d`}
                {showDailyTotals ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
              </span>
            </button>

            {showDailyTotals && (
              <div className="border-t border-black/[0.06] bg-white p-2 grid grid-cols-3 gap-1.5">
                {dates.map((dateKey) => {
                  const { short, weekday } = formatDateHeader(dateKey);
                  const ct = columnTotals[dateKey] || { form1: 0, form2: 0, total: 0 };
                  return (
                    <div
                      key={dateKey}
                      className="rounded-lg border border-black/[0.06] bg-[#F8F9FA] px-2 py-1.5 text-center"
                    >
                      <div className="text-[10px] text-[#68707D] leading-tight">
                        {weekday} · {short}
                      </div>
                      {effectiveViewMode === 'split' ? (
                        <div className="mt-0.5 leading-tight tabular-nums">
                          <div className="text-xs font-semibold text-[#14181F]">{ct.total}</div>
                          <div className="text-[10px] font-medium">
                            <span className="text-[#0A5B8D]">{ct.form1}</span>
                            <span className="text-[#9AA5B1]">/</span>
                            <span className="text-[#0B6B2E]">{ct.form2}</span>
                          </div>
                        </div>
                      ) : effectiveViewMode === 'form1' ? (
                        <div className="mt-0.5 text-xs font-semibold tabular-nums text-[#0A5B8D]">{ct.form1}</div>
                      ) : effectiveViewMode === 'form2' ? (
                        <div className="mt-0.5 text-xs font-semibold tabular-nums text-[#0B6B2E]">{ct.form2}</div>
                      ) : (
                        <div className="mt-0.5 text-xs font-semibold tabular-nums text-[#14181F]">{ct.total}</div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Surveyor Cards */}
        {rows.map((row) => {
          const activeDates = dates.filter((dateKey) => {
            const cell = row.byDate[dateKey] || { form1: 0, form2: 0, total: 0 };
            if (effectiveViewMode === 'form1') return cell.form1 > 0;
            if (effectiveViewMode === 'form2') return cell.form2 > 0;
            return cell.total > 0;
          });
          const isExpanded = Boolean(expandedRows[row.key]);
          const visibleDates = isExpanded ? activeDates : activeDates.slice(0, 6);
          const hiddenCount = activeDates.length - visibleDates.length;

          return (
            <div
              key={row.key}
              className="rounded-xl border border-black/[0.08] bg-white p-3 space-y-2.5"
            >
              {/* Card Header: Surveyor + Totals */}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold text-[#14181F] break-words leading-snug">
                    {row.surveyor}
                  </h3>
                  <p className="mt-0.5 text-[11px] text-[#68707D] tabular-nums">
                    {row.activeDays} {row.activeDays === 1 ? 'active day' : 'active days'} · avg {row.avgPerActiveDay}/d
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <div className="inline-flex items-baseline gap-1 rounded-lg bg-[#F1F3F5] px-2.5 py-1">
                    <span className="text-[10px] font-medium uppercase tracking-wide text-[#525866]">Total</span>
                    <span className="text-sm font-bold tabular-nums text-[#14181F]">
                      {row.grandTotal.toLocaleString()}
                    </span>
                  </div>
                  {hasForm2 && (
                    <div className="mt-1 flex items-center justify-end gap-2 text-[11px] font-medium tabular-nums">
                      <span className="inline-flex items-center gap-1 text-[#0A5B8D]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#0A5B8D]" />
                        {row.totalForm1.toLocaleString()}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#0B6B2E]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#0B6B2E]" />
                        {row.totalForm2.toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Daily Submissions Grid (wraps cleanly, zero horizontal scroll) */}
              {activeDates.length > 0 ? (
                <div className="space-y-1.5">
                  <div className="grid grid-cols-3 gap-1.5">
                    {visibleDates.map((dateKey) => {
                      const { short, weekday } = formatDateHeader(dateKey);
                      const cell = row.byDate[dateKey] || { form1: 0, form2: 0, total: 0 };

                      if (effectiveViewMode === 'split') {
                        return (
                          <div
                            key={dateKey}
                            className="rounded-lg border border-black/[0.06] bg-[#F8F9FA] px-2 py-1.5 text-center"
                          >
                            <div className="text-[10px] text-[#68707D] leading-tight truncate">
                              {weekday} · {short}
                            </div>
                            <div className="mt-1 text-xs font-semibold text-[#14181F] tabular-nums leading-none">
                              {cell.total}
                            </div>
                            <div className="mt-0.5 text-[10px] font-medium tabular-nums leading-none">
                              <span className="text-[#0A5B8D]">{cell.form1}</span>
                              <span className="text-[#CBD2D9]"> / </span>
                              <span className="text-[#0B6B2E]">{cell.form2}</span>
                            </div>
                          </div>
                        );
                      }

                      const val =
                        effectiveViewMode === 'form1'
                          ? cell.form1
                          : effectiveViewMode === 'form2'
                            ? cell.form2
                            : cell.total;
                      const palette =
                        effectiveViewMode === 'form1'
                          ? 'blue'
                          : effectiveViewMode === 'form2'
                            ? 'emerald'
                            : 'combined';

                      return (
                        <div
                          key={dateKey}
                          className="rounded-lg border border-black/[0.06] bg-[#F8F9FA] px-2 py-1.5 text-center flex flex-col items-center"
                        >
                          <div className="text-[10px] text-[#68707D] leading-tight truncate w-full">
                            {weekday} · {short}
                          </div>
                          <span
                            className={`mt-1 inline-flex min-w-[34px] items-center justify-center rounded-md px-2 py-0.5 text-xs tabular-nums ${getHeatClass(
                              val,
                              maxForMode,
                              palette
                            )}`}
                          >
                            {val}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {activeDates.length > 6 && (
                    <button
                      type="button"
                      onClick={() => toggleRowDates(row.key)}
                      className="flex w-full items-center justify-center gap-1 rounded-lg bg-[#F8F9FA] py-1.5 text-[11px] font-medium text-[#0A5B8D] active:bg-[#E8ECF0]"
                    >
                      {isExpanded ? (
                        <>
                          Show fewer days <ChevronUp className="h-3.5 w-3.5" />
                        </>
                      ) : (
                        <>
                          Show +{hiddenCount} more {hiddenCount === 1 ? 'day' : 'days'}{' '}
                          <ChevronDown className="h-3.5 w-3.5" />
                        </>
                      )}
                    </button>
                  )}
                </div>
              ) : (
                <p className="text-[11px] text-[#86868B] italic">No submissions in this view</p>
              )}
            </div>
          );
        })}
      </div>

      {/* Desktop / Tablet Matrix Table */}
      <div className="hidden md:block rounded-xl border border-black/[0.08] bg-white overflow-hidden">
        <div className="matrix-scroll overflow-x-auto max-h-[68vh]">
        <table className="w-full border-separate border-spacing-0 text-left text-sm">
          <thead className="sticky top-0 z-20 bg-[#F8F9FA]">
            <tr>
              <th
                onClick={() => onSort('surveyor')}
                className="sticky left-0 z-30 min-w-[200px] max-w-[240px] cursor-pointer select-none border-b border-r border-black/[0.08] bg-[#F8F9FA] px-4 py-3 text-xs font-medium text-[#525866] hover:text-[#14181F] transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span>Surveyor ({rows.length})</span>
                  <SortIcon active={sortBy === 'surveyor'} dir={sortDir} />
                </div>
              </th>

              {hasForm2 && (
                <>
                  <th
                    onClick={() => onSort('form1')}
                    title={form1Name}
                    className="min-w-[84px] cursor-pointer select-none border-b border-black/[0.08] bg-[#F8F9FA] px-3 py-3 text-right text-xs font-medium text-[#0A5B8D] hover:bg-[#0A5B8D]/5 transition-colors"
                  >
                    <div className="flex items-center justify-end gap-1.5">
                      <span className="inline-block h-2 w-2 rounded-full bg-[#0A5B8D]" />
                      <span className="truncate max-w-[78px]">{form1Name.split(' - ').pop() || 'Form 1'}</span>
                      <SortIcon active={sortBy === 'form1'} dir={sortDir} />
                    </div>
                  </th>

                  <th
                    onClick={() => onSort('form2')}
                    title={form2Name}
                    className="min-w-[84px] cursor-pointer select-none border-b border-black/[0.08] bg-[#F8F9FA] px-3 py-3 text-right text-xs font-medium text-[#0B6B2E] hover:bg-[#0B6B2E]/5 transition-colors"
                  >
                    <div className="flex items-center justify-end gap-1.5">
                      <span className="inline-block h-2 w-2 rounded-full bg-[#0B6B2E]" />
                      <span className="truncate max-w-[78px]">{form2Name.split(' - ').pop() || 'Form 2'}</span>
                      <SortIcon active={sortBy === 'form2'} dir={sortDir} />
                    </div>
                  </th>
                </>
              )}

              <th
                onClick={() => onSort('grandTotal')}
                className="min-w-[88px] cursor-pointer select-none border-b border-r border-black/[0.08] bg-[#F1F3F5] px-3 py-3 text-right text-xs font-semibold text-[#14181F]"
              >
                <div className="flex items-center justify-end gap-1">
                  <span>Total</span>
                  <SortIcon active={sortBy === 'grandTotal'} dir={sortDir} />
                </div>
              </th>

              {dates.map((dateKey) => {
                const { short, weekday } = formatDateHeader(dateKey);
                const sortKey = `date:${dateKey}`;
                const isSorted = sortBy === sortKey;
                return (
                  <th
                    key={dateKey}
                    onClick={() => onSort(sortKey)}
                    title={`Sort by ${dateKey}`}
                    className={`min-w-[84px] cursor-pointer select-none border-b border-black/[0.08] px-2.5 py-2.5 text-center transition-colors hover:bg-black/[0.03] ${
                      isSorted ? 'bg-[#0A5B8D]/8' : 'bg-[#F8F9FA]'
                    }`}
                  >
                    <div className="flex flex-col items-center leading-tight">
                      <span className="text-[11px] font-normal text-[#68707D]">
                        {weekday}
                      </span>
                      <span className="mt-0.5 text-xs font-medium text-[#14181F] tabular-nums">
                        {short}
                      </span>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-black/[0.05]">
            {rows.map((row) => (
              <tr key={row.key} className="group hover:bg-[#F5F5F7]/60 transition-colors">
                {/* Sticky Surveyor Cell */}
                <td className="sticky left-0 z-10 border-b border-r border-black/[0.06] bg-white px-4 py-2.5 group-hover:bg-[#F8F8FA] transition-colors">
                  <div className="flex flex-col">
                    <span className="font-medium text-[#1D1D1F] truncate max-w-[200px]" title={row.surveyor}>
                      {row.surveyor}
                    </span>
                    <span className="text-[11px] text-[#86868B] tabular-nums">
                      {row.activeDays} {row.activeDays === 1 ? 'day' : 'days'} · avg {row.avgPerActiveDay}/d
                    </span>
                  </div>
                </td>

                {/* Form 1 & Form 2 Row Totals (shown when 2 forms are connected) */}
                {hasForm2 && (
                  <>
                    <td className="border-b border-black/[0.05] px-3 py-2.5 text-right tabular-nums text-xs font-medium text-[#0A5B8D]">
                      {row.totalForm1.toLocaleString()}
                    </td>
                    <td className="border-b border-black/[0.05] px-3 py-2.5 text-right tabular-nums text-xs font-medium text-[#0B6B2E]">
                      {row.totalForm2.toLocaleString()}
                    </td>
                  </>
                )}

                {/* Combined Row Total */}
                <td className="border-b border-r border-black/[0.08] bg-[#F8F9FA] px-3 py-2.5 text-right tabular-nums text-sm font-semibold text-[#14181F]">
                  {row.grandTotal.toLocaleString()}
                </td>

                {/* Daily Cells */}
                {dates.map((dateKey) => {
                  const cell = row.byDate[dateKey] || { form1: 0, form2: 0, total: 0 };

                  if (effectiveViewMode === 'split') {
                    const hasAny = cell.total > 0;
                    return (
                      <td
                        key={dateKey}
                        title={`${row.surveyor} on ${dateKey}\n${form1Name}: ${cell.form1}\n${form2Name}: ${cell.form2}\nCombined: ${cell.total}`}
                        className="border-b border-black/[0.05] px-2 py-2 text-center align-middle"
                      >
                        {hasAny ? (
                          <div className="inline-flex flex-col items-center justify-center rounded-md px-2 py-1 min-w-[58px] bg-[#F6F7F8] group-hover:bg-white border border-black/[0.05]">
                            <span className="text-[13px] font-semibold text-[#14181F] tabular-nums leading-none">
                              {cell.total}
                            </span>
                            <div className="mt-1 flex items-center gap-1 text-[10px] font-medium tabular-nums leading-none">
                              <span className="text-[#0A5B8D]">{cell.form1}</span>
                              <span className="text-[#CBD2D9]">/</span>
                              <span className="text-[#0B6B2E]">{cell.form2}</span>
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-[#CBD2D9] tabular-nums">—</span>
                        )}
                      </td>
                    );
                  }

                  const val =
                    effectiveViewMode === 'form1'
                      ? cell.form1
                      : effectiveViewMode === 'form2'
                        ? cell.form2
                        : cell.total;
                  const palette =
                    effectiveViewMode === 'form1' ? 'blue' : effectiveViewMode === 'form2' ? 'emerald' : 'combined';

                  return (
                    <td
                      key={dateKey}
                      title={
                        hasForm2
                          ? `${row.surveyor} on ${dateKey}\n${form1Name}: ${cell.form1}\n${form2Name}: ${cell.form2}\nCombined: ${cell.total}`
                          : `${row.surveyor} on ${dateKey}\n${form1Name}: ${cell.form1}`
                      }
                      className="border-b border-black/[0.05] px-2 py-2 text-center align-middle"
                    >
                      {val > 0 ? (
                        <span
                          className={`inline-flex h-8 min-w-[40px] items-center justify-center rounded-lg px-2 text-xs tabular-nums ${getHeatClass(
                            val,
                            maxForMode,
                            palette
                          )}`}
                        >
                          {val}
                        </span>
                      ) : (
                        <span className="text-xs text-[#D2D2D7] tabular-nums">—</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>

          {/* Sticky Totals Footer */}
          <tfoot className="sticky bottom-0 z-20 bg-[#F1F3F5]">
            <tr>
              <td className="sticky left-0 z-30 border-t border-r border-black/[0.08] bg-[#F1F3F5] px-4 py-3 text-xs font-semibold text-[#14181F]">
                Daily totals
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
              <td className="border-t border-r border-black/[0.08] bg-[#E8ECF0] px-3 py-3 text-right tabular-nums text-sm font-semibold text-[#14181F]">
                {summary.grandTotal.toLocaleString()}
              </td>
              {dates.map((dateKey) => {
                const ct = columnTotals[dateKey] || { form1: 0, form2: 0, total: 0 };
                return (
                  <td
                    key={dateKey}
                    className="border-t border-black/[0.08] px-2 py-2.5 text-center tabular-nums"
                  >
                    {effectiveViewMode === 'split' ? (
                      <div className="flex flex-col items-center leading-tight">
                        <span className="text-xs font-semibold text-[#14181F]">{ct.total}</span>
                        <span className="text-[10px] font-medium mt-0.5">
                          <span className="text-[#0A5B8D]">{ct.form1}</span>
                          <span className="text-[#9AA5B1]"> / </span>
                          <span className="text-[#0B6B2E]">{ct.form2}</span>
                        </span>
                      </div>
                    ) : effectiveViewMode === 'form1' ? (
                      <span className="text-xs font-semibold text-[#0A5B8D]">{ct.form1}</span>
                    ) : effectiveViewMode === 'form2' ? (
                      <span className="text-xs font-semibold text-[#0B6B2E]">{ct.form2}</span>
                    ) : (
                      <span className="text-xs font-semibold text-[#14181F]">{ct.total}</span>
                    )}
                  </td>
                );
              })}
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
    </>
  );
}
