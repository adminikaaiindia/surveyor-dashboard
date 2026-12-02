/**
 * Safely extract a value from a record.
 * Checks direct property first (for Kobo group keys like "info/surveyor_name"),
 * then falls back to dot-notation traversal (for nested objects like "__system.submissionDate").
 */
export function getFieldValue(record, fieldPath) {
  if (!record || !fieldPath) return undefined;
  const trimmed = fieldPath.trim();
  if (!trimmed) return undefined;

  if (Object.prototype.hasOwnProperty.call(record, trimmed)) {
    return record[trimmed];
  }

  return trimmed.split('.').reduce((acc, key) => {
    if (acc != null && typeof acc === 'object' && Object.prototype.hasOwnProperty.call(acc, key)) {
      return acc[key];
    }
    return undefined;
  }, record);
}

/**
 * Normalize various date/timestamp formats into YYYY-MM-DD.
 */
export function normalizeDateKey(raw) {
  if (raw == null || raw === '') return null;
  const str = String(raw).trim();
  if (!str) return null;

  // Fast-path ISO date prefix: YYYY-MM-DD...
  const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
  }

  // DD/MM/YYYY or DD-MM-YYYY
  const dmyMatch = str.match(/^(\d{2})[/-](\d{2})[/-](\d{4})$/);
  if (dmyMatch) {
    return `${dmyMatch[3]}-${dmyMatch[2]}-${dmyMatch[1]}`;
  }

  // Fallback JS Date parser
  const parsed = new Date(str);
  if (!Number.isNaN(parsed.getTime())) {
    const yyyy = parsed.getFullYear();
    const mm = String(parsed.getMonth() + 1).padStart(2, '0');
    const dd = String(parsed.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  return null;
}

/**
 * Format YYYY-MM-DD into a compact header label (e.g. "28 Nov") and weekday ("Sat")
 */
export function formatDateHeader(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const dayNum = String(d).padStart(2, '0');
  const monthShort = dt.toLocaleString('en-US', { month: 'short' });
  const weekday = dt.toLocaleString('en-US', { weekday: 'short' });
  return { short: `${dayNum} ${monthShort}`, weekday, full: dateKey };
}

/**
 * Normalize surveyor name string
 */
export function normalizeSurveyorLabel(raw) {
  if (raw == null) return 'Unassigned';
  const cleaned = String(raw).trim().replace(/\s+/g, ' ');
  return cleaned || 'Unassigned';
}

/**
 * Build the Surveyor x Date matrix from Form 1 and Form 2 records
 */
export function buildSurveyorMatrix({
  form1Records = [],
  form2Records = [],
  form1Config,
  form2Config,
  startDate = '',
  endDate = '',
  searchQuery = '',
  dateOrder = 'desc', // 'desc' (newest first) or 'asc'
  sortBy = 'grandTotal', // 'surveyor' | 'form1' | 'form2' | 'grandTotal' | 'activeDays' | 'date:<YYYY-MM-DD>'
  sortDir = 'desc',
  caseInsensitiveMerge = true,
}) {
  const dateSet = new Set();
  const surveyorMap = new Map(); // canonicalKey -> { label, byDate: Map<date, {form1, form2, total}>, totalForm1, totalForm2, grandTotal }

  let invalidDateCount = 0;

  const ingest = (records, config, formSlot) => {
    if (!Array.isArray(records) || !config) return;
    const { surveyorField, dateField } = config;

    for (const rec of records) {
      const rawDate = getFieldValue(rec, dateField);
      const dateKey = normalizeDateKey(rawDate);
      if (!dateKey) {
        invalidDateCount += 1;
        continue;
      }

      if (startDate && dateKey < startDate) continue;
      if (endDate && dateKey > endDate) continue;

      const rawSurveyor = getFieldValue(rec, surveyorField);
      const displayLabel = normalizeSurveyorLabel(rawSurveyor);
      const canonicalKey = caseInsensitiveMerge ? displayLabel.toLowerCase() : displayLabel;

      dateSet.add(dateKey);

      if (!surveyorMap.has(canonicalKey)) {
        surveyorMap.set(canonicalKey, {
          key: canonicalKey,
          surveyor: displayLabel,
          byDate: {},
          totalForm1: 0,
          totalForm2: 0,
          grandTotal: 0,
        });
      }

      const entry = surveyorMap.get(canonicalKey);
      if (!entry.byDate[dateKey]) {
        entry.byDate[dateKey] = { form1: 0, form2: 0, total: 0 };
      }

      if (formSlot === 1) {
        entry.byDate[dateKey].form1 += 1;
        entry.totalForm1 += 1;
      } else {
        entry.byDate[dateKey].form2 += 1;
        entry.totalForm2 += 1;
      }
      entry.byDate[dateKey].total += 1;
      entry.grandTotal += 1;
    }
  };

  ingest(form1Records, form1Config, 1);
  ingest(form2Records, form2Config, 2);

  const dates = Array.from(dateSet).sort((a, b) =>
    dateOrder === 'desc' ? b.localeCompare(a) : a.localeCompare(b)
  );

  const query = searchQuery.trim().toLowerCase();
  let rows = Array.from(surveyorMap.values())
    .map((entry) => {
      const activeDays = Object.keys(entry.byDate).length;
      return {
        ...entry,
        activeDays,
        avgPerActiveDay: activeDays > 0 ? Number((entry.grandTotal / activeDays).toFixed(1)) : 0,
      };
    })
    .filter((row) => (!query ? true : row.surveyor.toLowerCase().includes(query)));

  rows.sort((a, b) => {
    const dir = sortDir === 'asc' ? 1 : -1;
    if (sortBy === 'surveyor') {
      return a.surveyor.localeCompare(b.surveyor) * dir;
    }
    if (sortBy === 'form1') return (a.totalForm1 - b.totalForm1) * dir;
    if (sortBy === 'form2') return (a.totalForm2 - b.totalForm2) * dir;
    if (sortBy === 'activeDays') return (a.activeDays - b.activeDays) * dir;
    if (sortBy.startsWith('date:')) {
      const dk = sortBy.slice(5);
      const av = a.byDate[dk]?.total || 0;
      const bv = b.byDate[dk]?.total || 0;
      if (av !== bv) return (av - bv) * dir;
      return b.grandTotal - a.grandTotal;
    }
    if (a.grandTotal !== b.grandTotal) return (a.grandTotal - b.grandTotal) * dir;
    return a.surveyor.localeCompare(b.surveyor);
  });

  // Column totals across visible (filtered) rows
  const columnTotals = {};
  for (const d of dates) {
    columnTotals[d] = { form1: 0, form2: 0, total: 0 };
  }

  let totalForm1 = 0;
  let totalForm2 = 0;
  let grandTotal = 0;
  let maxCellTotal = 0;

  for (const row of rows) {
    totalForm1 += row.totalForm1;
    totalForm2 += row.totalForm2;
    grandTotal += row.grandTotal;
    for (const d of dates) {
      const cell = row.byDate[d];
      if (cell) {
        columnTotals[d].form1 += cell.form1;
        columnTotals[d].form2 += cell.form2;
        columnTotals[d].total += cell.total;
        if (cell.total > maxCellTotal) maxCellTotal = cell.total;
      }
    }
  }

  return {
    dates,
    rows,
    columnTotals,
    summary: {
      totalForm1,
      totalForm2,
      grandTotal,
      activeSurveyors: rows.length,
      totalDays: dates.length,
      avgPerDay: dates.length > 0 ? Number((grandTotal / dates.length).toFixed(1)) : 0,
      maxCellTotal,
      invalidDateCount,
    },
  };
}

/**
 * Export matrix table to CSV and trigger browser download
 */
export function exportMatrixCsv({ matrix, viewMode, form1Name, form2Name }) {
  const { dates, rows, columnTotals, summary } = matrix;
  const escape = (val) => {
    const s = String(val ?? '');
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  const headers = ['Surveyor', `${form1Name} Total`, `${form2Name} Total`, 'Combined Total', 'Active Days'];
  for (const d of dates) {
    if (viewMode === 'split') {
      headers.push(`${d} (${form1Name})`, `${d} (${form2Name})`, `${d} (Total)`);
    } else {
      headers.push(d);
    }
  }

  const lines = [headers.map(escape).join(',')];

  for (const row of rows) {
    const line = [row.surveyor, row.totalForm1, row.totalForm2, row.grandTotal, row.activeDays];
    for (const d of dates) {
      const cell = row.byDate[d] || { form1: 0, form2: 0, total: 0 };
      if (viewMode === 'split') {
        line.push(cell.form1, cell.form2, cell.total);
      } else if (viewMode === 'form1') {
        line.push(cell.form1);
      } else if (viewMode === 'form2') {
        line.push(cell.form2);
      } else {
        line.push(cell.total);
      }
    }
    lines.push(line.map(escape).join(','));
  }

  // Totals footer row
  const footer = ['Daily Totals', summary.totalForm1, summary.totalForm2, summary.grandTotal, summary.totalDays];
  for (const d of dates) {
    const ct = columnTotals[d] || { form1: 0, form2: 0, total: 0 };
    if (viewMode === 'split') {
      footer.push(ct.form1, ct.form2, ct.total);
    } else if (viewMode === 'form1') {
      footer.push(ct.form1);
    } else if (viewMode === 'form2') {
      footer.push(ct.form2);
    } else {
      footer.push(ct.total);
    }
  }
  lines.push(footer.map(escape).join(','));

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `surveyor-daily-submissions-${viewMode}-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
