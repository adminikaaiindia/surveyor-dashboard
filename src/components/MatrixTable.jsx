import React from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { formatDateHeader } from '../utils/dataProcessor';

function getHeatClass(value, maxVal, palette) {
  if (!value || value <= 0) return 'text-[#C7C7CC]';
  const ratio = maxVal > 0 ? value / maxVal : 0;

  if (palette === 'blue') {
    if (ratio >= 0.75) return 'bg-blue-600 text-white font-semibold';
    if (ratio >= 0.45) return 'bg-blue-100 text-blue-900 font-semibold';
    if (ratio >= 0.2) return 'bg-blue-50 text-blue-800 font-medium';
    return 'bg-blue-50/50 text-blue-700';
  }

  if (palette === 'emerald') {
    if (ratio >= 0.75) return 'bg-emerald-600 text-white font-semibold';
    if (ratio >= 0.45) return 'bg-emerald-100 text-emerald-900 font-semibold';
    if (ratio >= 0.2) return 'bg-emerald-50 text-emerald-800 font-medium';
    return 'bg-emerald-50/50 text-emerald-700';
  }

  // Combined neutral-indigo scale
  if (ratio >= 0.75) return 'bg-[#0071E3] text-white font-semibold';
  if (ratio >= 0.45) return 'bg-blue-100/90 text-[#00449E] font-semibold';
  if (ratio >= 0.2) return 'bg-blue-50 text-[#1D1D1F] font-medium';
  return 'bg-[#F5F5F7] text-[#1D1D1F]';
}

function SortIcon({ active, dir }) {
  if (!active) return <ArrowUpDown className="h-3 w-3 opacity-35" />;
  return dir === 'asc' ? (
    <ArrowUp className="h-3 w-3 text-[#0071E3]" />
  ) : (
    <ArrowDown className="h-3 w-3 text-[#0071E3]" />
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
  const { dates, rows, columnTotals, summary } = matrix;
  const effectiveViewMode = hasForm2 ? viewMode : 'form1';

  if (rows.length === 0 || dates.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-black/[0.06] bg-white py-20 px-6 text-center">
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

  return (
    <div className="rounded-2xl border border-black/[0.07] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.03)] overflow-hidden">
      <div className="matrix-scroll overflow-x-auto max-h-[68vh]">
        <table className="w-full border-separate border-spacing-0 text-left text-sm">
          <thead className="sticky top-0 z-20 bg-[#FAFAFC]">
            <tr>
              {/* Sticky Surveyor Header */}
              <th
                onClick={() => onSort('surveyor')}
                className="sticky left-0 z-30 min-w-[200px] max-w-[240px] cursor-pointer select-none border-b border-r border-black/[0.07] bg-[#FAFAFC] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#6E6E73] hover:text-[#1D1D1F]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span>Surveyor ({rows.length})</span>
                  <SortIcon active={sortBy === 'surveyor'} dir={sortDir} />
                </div>
              </th>

              {/* Summary Columns */}
              {hasForm2 && (
                <>
                  <th
                    onClick={() => onSort('form1')}
                    title={form1Name}
                    className="min-w-[82px] cursor-pointer select-none border-b border-black/[0.07] bg-[#FAFAFC] px-3 py-3 text-right text-xs font-semibold text-blue-700 hover:bg-blue-50/40"
                  >
                    <div className="flex items-center justify-end gap-1">
                      <span className="inline-block h-2 w-2 rounded-full bg-blue-500" />
                      <span className="truncate max-w-[78px]">{form1Name.split(' - ').pop() || 'Form 1'}</span>
                      <SortIcon active={sortBy === 'form1'} dir={sortDir} />
                    </div>
                  </th>

                  <th
                    onClick={() => onSort('form2')}
                    title={form2Name}
                    className="min-w-[82px] cursor-pointer select-none border-b border-black/[0.07] bg-[#FAFAFC] px-3 py-3 text-right text-xs font-semibold text-emerald-700 hover:bg-emerald-50/40"
                  >
                    <div className="flex items-center justify-end gap-1">
                      <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
                      <span className="truncate max-w-[78px]">{form2Name.split(' - ').pop() || 'Form 2'}</span>
                      <SortIcon active={sortBy === 'form2'} dir={sortDir} />
                    </div>
                  </th>
                </>
              )}

              <th
                onClick={() => onSort('grandTotal')}
                className="min-w-[88px] cursor-pointer select-none border-b border-r border-black/[0.08] bg-[#F5F5F7]/80 px-3 py-3 text-right text-xs font-semibold text-[#1D1D1F]"
              >
                <div className="flex items-center justify-end gap-1">
                  <span>Total</span>
                  <SortIcon active={sortBy === 'grandTotal'} dir={sortDir} />
                </div>
              </th>

              {/* Date Columns */}
              {dates.map((dateKey) => {
                const { short, weekday } = formatDateHeader(dateKey);
                const sortKey = `date:${dateKey}`;
                const isSorted = sortBy === sortKey;
                return (
                  <th
                    key={dateKey}
                    onClick={() => onSort(sortKey)}
                    title={`Sort by ${dateKey}`}
                    className={`min-w-[84px] cursor-pointer select-none border-b border-black/[0.07] px-2.5 py-2.5 text-center transition hover:bg-black/[0.03] ${
                      isSorted ? 'bg-blue-50/60' : 'bg-[#FAFAFC]'
                    }`}
                  >
                    <div className="flex flex-col items-center leading-tight">
                      <span className="text-[10px] font-medium uppercase tracking-wide text-[#86868B]">
                        {weekday}
                      </span>
                      <span className="mt-0.5 text-xs font-semibold text-[#1D1D1F] tabular-nums">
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
                    <td className="border-b border-black/[0.05] px-3 py-2.5 text-right tabular-nums text-xs font-semibold text-blue-700">
                      {row.totalForm1.toLocaleString()}
                    </td>
                    <td className="border-b border-black/[0.05] px-3 py-2.5 text-right tabular-nums text-xs font-semibold text-emerald-700">
                      {row.totalForm2.toLocaleString()}
                    </td>
                  </>
                )}

                {/* Combined Row Total */}
                <td className="border-b border-r border-black/[0.08] bg-[#FAFAFC]/70 px-3 py-2.5 text-right tabular-nums text-sm font-bold text-[#1D1D1F]">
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
                          <div className="inline-flex flex-col items-center justify-center rounded-lg px-2 py-1 min-w-[58px] bg-[#F5F5F7]/90 group-hover:bg-white border border-black/[0.04]">
                            <span className="text-[13px] font-bold text-[#1D1D1F] tabular-nums leading-none">
                              {cell.total}
                            </span>
                            <div className="mt-1 flex items-center gap-1 text-[10px] font-medium tabular-nums leading-none">
                              <span className="text-blue-600">{cell.form1}</span>
                              <span className="text-[#C7C7CC]">/</span>
                              <span className="text-emerald-600">{cell.form2}</span>
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-[#D2D2D7] tabular-nums">—</span>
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
          <tfoot className="sticky bottom-0 z-20 bg-[#F5F5F7]">
            <tr>
              <td className="sticky left-0 z-30 border-t border-r border-black/[0.08] bg-[#F5F5F7] px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1D1D1F]">
                Daily Totals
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
              <td className="border-t border-r border-black/[0.1] bg-[#EBEBF0] px-3 py-3 text-right tabular-nums text-sm font-bold text-[#1D1D1F]">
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
                        <span className="text-xs font-bold text-[#1D1D1F]">{ct.total}</span>
                        <span className="text-[10px] font-medium mt-0.5">
                          <span className="text-blue-600">{ct.form1}</span>
                          <span className="text-[#AEAEB2]"> / </span>
                          <span className="text-emerald-600">{ct.form2}</span>
                        </span>
                      </div>
                    ) : effectiveViewMode === 'form1' ? (
                      <span className="text-xs font-bold text-blue-700">{ct.form1}</span>
                    ) : effectiveViewMode === 'form2' ? (
                      <span className="text-xs font-bold text-emerald-700">{ct.form2}</span>
                    ) : (
                      <span className="text-xs font-bold text-[#1D1D1F]">{ct.total}</span>
                    )}
                  </td>
                );
              })}
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
