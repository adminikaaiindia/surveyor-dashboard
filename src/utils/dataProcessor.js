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
 * Format a raw location value (code or slug) into a human-readable label.
 */
export function resolveLocationLabel(record, fieldPath, labelMap = {}, defaultValue = '') {
  const raw = fieldPath ? getFieldValue(record, fieldPath) : undefined;
  if (raw == null || String(raw).trim() === '') {
    return defaultValue || '';
  }

  const trimmed = String(raw).trim();
  const lower = trimmed.toLowerCase();

  if (labelMap && Object.prototype.hasOwnProperty.call(labelMap, trimmed)) {
    return labelMap[trimmed];
  }
  if (labelMap && Object.prototype.hasOwnProperty.call(labelMap, lower)) {
    return labelMap[lower];
  }

  // Fallback: convert snake_case slugs like "madhya_pradesh" to Title Case
  if (trimmed.includes('_') && trimmed === lower) {
    return trimmed
      .split('_')
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  }

  return trimmed;
}

/**
 * Extract unique sorted State and District filter options across Form 1 and Form 2.
 * When selectedState is provided, districts are cascaded to only those within that state.
 */
export function extractLocationOptions({
  form1Records = [],
  form2Records = [],
  form1Config,
  form2Config,
  selectedState = '',
}) {
  const stateSet = new Set();
  const districtSet = new Set();

  const scan = (records, config) => {
    if (!Array.isArray(records) || !config) return;
    for (const rec of records) {
      const stateVal = resolveLocationLabel(rec, config.stateField, config.stateLabels, config.defaultState);
      const districtVal = resolveLocationLabel(rec, config.districtField, config.districtLabels, config.defaultDistrict);
      if (stateVal) stateSet.add(stateVal);
      if (districtVal && (!selectedState || stateVal === selectedState)) {
        districtSet.add(districtVal);
      }
    }
  };

  scan(form1Records, form1Config);
  scan(form2Records, form2Config);

  return {
    states: Array.from(stateSet).sort((a, b) => a.localeCompare(b)),
    districts: Array.from(districtSet).sort((a, b) => a.localeCompare(b)),
  };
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
  selectedState = '',
  selectedDistrict = '',
  searchQuery = '',
  dateOrder = 'desc', // 'desc' (newest first) or 'asc'
  sortBy = 'grandTotal', // 'surveyor' | 'form1' | 'form2' | 'grandTotal' | 'activeDays' | 'date:<YYYY-MM-DD>'
  sortDir = 'desc',
  caseInsensitiveMerge = true,
}) {
  const dateSet = new Set();
  const surveyorMap = new Map(); // canonicalKey -> { label, byDate: Map<date, {form1, form2, total}>, totalForm1, totalForm2, grandTotal, states, districts }

  let invalidDateCount = 0;

  const ingest = (records, config, formSlot) => {
    if (!Array.isArray(records) || !config) return;
    const { surveyorField, dateField, stateField, districtField, stateLabels, districtLabels, defaultState, defaultDistrict } = config;

    for (const rec of records) {
      const rawDate = getFieldValue(rec, dateField);
      const dateKey = normalizeDateKey(rawDate);
      if (!dateKey) {
        invalidDateCount += 1;
        continue;
      }

      if (startDate && dateKey < startDate) continue;
      if (endDate && dateKey > endDate) continue;

      const stateVal = resolveLocationLabel(rec, stateField, stateLabels, defaultState);
      const districtVal = resolveLocationLabel(rec, districtField, districtLabels, defaultDistrict);

      if (selectedState && stateVal !== selectedState) continue;
      if (selectedDistrict && districtVal !== selectedDistrict) continue;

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
          states: new Set(),
          districts: new Set(),
        });
      }

      const entry = surveyorMap.get(canonicalKey);
      if (stateVal) entry.states.add(stateVal);
      if (districtVal) entry.districts.add(districtVal);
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
      const stateLabel = Array.from(entry.states).sort((a, b) => a.localeCompare(b)).join(', ');
      const districtLabel = Array.from(entry.districts).sort((a, b) => a.localeCompare(b)).join(', ');
      return {
        ...entry,
        stateLabel,
        districtLabel,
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

/**
 * Filter raw form records using the exact same criteria as the dashboard matrix.
 */
export function filterFormRecords(
  records = [],
  config,
  { startDate = '', endDate = '', selectedState = '', selectedDistrict = '', searchQuery = '' } = {}
) {
  if (!Array.isArray(records) || !config) return [];
  const {
    surveyorField,
    dateField,
    stateField,
    districtField,
    stateLabels,
    districtLabels,
    defaultState,
    defaultDistrict,
  } = config;
  const query = searchQuery.trim().toLowerCase();

  const filtered = [];
  for (const rec of records) {
    const rawDate = getFieldValue(rec, dateField);
    const dateKey = normalizeDateKey(rawDate);
    if (!dateKey) continue;

    if (startDate && dateKey < startDate) continue;
    if (endDate && dateKey > endDate) continue;

    const stateVal = resolveLocationLabel(rec, stateField, stateLabels, defaultState);
    const districtVal = resolveLocationLabel(rec, districtField, districtLabels, defaultDistrict);

    if (selectedState && stateVal !== selectedState) continue;
    if (selectedDistrict && districtVal !== selectedDistrict) continue;

    const displayLabel = normalizeSurveyorLabel(getFieldValue(rec, surveyorField));
    if (query && !displayLabel.toLowerCase().includes(query)) continue;

    filtered.push({
      record: rec,
      stateVal,
      districtVal,
      dateKey,
      surveyor: displayLabel,
    });
  }
  return filtered;
}

/**
 * Format a single cell value safely for Excel (.xlsx) export (handles arrays/objects and 32,767-char limit).
 */
function formatExcelCell(val) {
  if (val == null) return '';
  if (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean') {
    const str = typeof val === 'string' ? val : val;
    return typeof str === 'string' && str.length > 32000 ? `${str.slice(0, 32000)}...` : str;
  }
  if (Array.isArray(val)) {
    if (val.length === 0) return '';
    const allPrimitive = val.every((item) => item == null || typeof item !== 'object');
    const joined = allPrimitive ? val.filter((v) => v != null).join(', ') : JSON.stringify(val);
    return joined.length > 32000 ? `${joined.slice(0, 32000)}...` : joined;
  }
  const str = JSON.stringify(val);
  return str.length > 32000 ? `${str.slice(0, 32000)}...` : str;
}

/**
 * Sanitize an Excel worksheet name (max 31 chars, no invalid characters).
 */
function sanitizeSheetName(raw, fallback = 'Submissions') {
  const cleaned = String(raw || fallback)
    .replace(/[\\/?*[\]:]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return (cleaned || fallback).slice(0, 31);
}

/**
 * Build a worksheet from filtered Kobo form submission records.
 */
function buildSubmissionsSheet(XLSX, filteredItems) {
  if (!filteredItems.length) {
    return XLSX.utils.aoa_to_sheet([['No matching submissions for the selected filters']]);
  }

  // Collect all unique keys across filtered records preserving order
  const keySet = new Set();
  for (const { record } of filteredItems) {
    if (record && typeof record === 'object') {
      for (const k of Object.keys(record)) {
        keySet.add(k);
      }
    }
  }

  // Put readable State & District columns right up front, followed by all form fields
  const rawKeys = Array.from(keySet);
  const headers = ['State', 'District', ...rawKeys];
  const aoa = [headers];

  for (const { record, stateVal, districtVal } of filteredItems) {
    const row = [stateVal || '', districtVal || ''];
    for (const k of rawKeys) {
      row.push(formatExcelCell(record?.[k]));
    }
    aoa.push(row);
  }

  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws['!cols'] = headers.map((h) => ({
    wch: Math.min(Math.max(String(h).length + 2, 14), 36),
  }));
  return ws;
}

/**
 * Export filtered raw form submission data to an Excel (.xlsx) workbook.
 * Respects active State, District, Date Range, Surveyor Search, and View Mode filters.
 */
export async function exportSubmissionsExcel({
  form1Records = [],
  form2Records = [],
  form1Config,
  form2Config,
  hasForm2 = false,
  viewMode = 'split',
  projectLabel = 'Submissions',
  filters = {},
}) {
  const XLSX = await import('xlsx');
  const effectiveViewMode = hasForm2 ? viewMode : 'form1';
  const includeForm1 = effectiveViewMode !== 'form2';
  const includeForm2 = hasForm2 && effectiveViewMode !== 'form1';

  const wb = XLSX.utils.book_new();
  const usedNames = new Set();

  const addUniqueSheet = (ws, preferredName, fallback) => {
    let base = sanitizeSheetName(preferredName, fallback);
    let name = base;
    let idx = 2;
    while (usedNames.has(name.toLowerCase())) {
      const suffix = ` (${idx++})`;
      name = `${base.slice(0, 31 - suffix.length)}${suffix}`;
    }
    usedNames.add(name.toLowerCase());
    XLSX.utils.book_append_sheet(wb, ws, name);
  };

  if (includeForm1) {
    const f1Filtered = filterFormRecords(form1Records, form1Config, filters);
    const shortName1 = form1Config?.name?.includes(' - ')
      ? form1Config.name.split(' - ').pop()
      : form1Config?.name || 'Form 1';
    addUniqueSheet(buildSubmissionsSheet(XLSX, f1Filtered), shortName1, 'Form 1');
  }

  if (includeForm2) {
    const f2Filtered = filterFormRecords(form2Records, form2Config, filters);
    const shortName2 = form2Config?.name?.includes(' - ')
      ? form2Config.name.split(' - ').pop()
      : form2Config?.name || 'Form 2';
    addUniqueSheet(buildSubmissionsSheet(XLSX, f2Filtered), shortName2, 'Form 2');
  }

  const sanitizeFile = (str) =>
    String(str || '')
      .trim()
      .replace(/[^a-zA-Z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');

  const fileParts = [sanitizeFile(projectLabel), 'Submissions'];
  if (hasForm2 && effectiveViewMode === 'form1') {
    fileParts.push(sanitizeFile(form1Config?.name?.split(' - ').pop() || 'Form1'));
  } else if (hasForm2 && effectiveViewMode === 'form2') {
    fileParts.push(sanitizeFile(form2Config?.name?.split(' - ').pop() || 'Form2'));
  }
  if (filters.selectedState) fileParts.push(sanitizeFile(filters.selectedState));
  if (filters.selectedDistrict) fileParts.push(sanitizeFile(filters.selectedDistrict));
  if (!filters.selectedState && !filters.selectedDistrict) fileParts.push('All');
  fileParts.push(new Date().toISOString().slice(0, 10));

  XLSX.writeFile(wb, `${fileParts.join('-')}.xlsx`);
}

/**
 * Export filtered matrix table to an Excel (.xlsx) workbook with a Daily Matrix sheet and Filter Summary sheet.
 */
export async function exportMatrixExcel({
  matrix,
  viewMode,
  hasForm2 = true,
  projectLabel = 'Surveyor Dashboard',
  form1Name = 'Form 1',
  form2Name = 'Form 2',
  filters = {},
}) {
  const XLSX = await import('xlsx');
  const { dates, rows, columnTotals, summary } = matrix;
  const effectiveViewMode = hasForm2 ? viewMode : 'form1';

  const headers = ['Surveyor', 'State', 'District'];
  if (hasForm2) {
    headers.push(`${form1Name} Total`, `${form2Name} Total`, 'Combined Total', 'Active Days');
  } else {
    headers.push('Total Submissions', 'Active Days');
  }

  for (const d of dates) {
    if (effectiveViewMode === 'split') {
      headers.push(`${d} (${form1Name})`, `${d} (${form2Name})`, `${d} (Total)`);
    } else {
      headers.push(d);
    }
  }

  const sheetData = [headers];

  for (const row of rows) {
    const line = [row.surveyor, row.stateLabel || '—', row.districtLabel || '—'];
    if (hasForm2) {
      line.push(row.totalForm1, row.totalForm2, row.grandTotal, row.activeDays);
    } else {
      line.push(row.grandTotal, row.activeDays);
    }

    for (const d of dates) {
      const cell = row.byDate[d] || { form1: 0, form2: 0, total: 0 };
      if (effectiveViewMode === 'split') {
        line.push(cell.form1, cell.form2, cell.total);
      } else if (effectiveViewMode === 'form1') {
        line.push(cell.form1);
      } else if (effectiveViewMode === 'form2') {
        line.push(cell.form2);
      } else {
        line.push(cell.total);
      }
    }
    sheetData.push(line);
  }

  // Daily Totals footer row
  const footer = ['Daily Totals', filters.selectedState || 'All', filters.selectedDistrict || 'All'];
  if (hasForm2) {
    footer.push(summary.totalForm1, summary.totalForm2, summary.grandTotal, summary.totalDays);
  } else {
    footer.push(summary.grandTotal, summary.totalDays);
  }

  for (const d of dates) {
    const ct = columnTotals[d] || { form1: 0, form2: 0, total: 0 };
    if (effectiveViewMode === 'split') {
      footer.push(ct.form1, ct.form2, ct.total);
    } else if (effectiveViewMode === 'form1') {
      footer.push(ct.form1);
    } else if (effectiveViewMode === 'form2') {
      footer.push(ct.form2);
    } else {
      footer.push(ct.total);
    }
  }
  sheetData.push(footer);

  const wb = XLSX.utils.book_new();
  const matrixWs = XLSX.utils.aoa_to_sheet(sheetData);

  // Auto-size columns cleanly based on header and content width
  matrixWs['!cols'] = headers.map((h, colIdx) => {
    let maxLen = String(h).length;
    for (let r = 1; r < sheetData.length; r++) {
      const cellVal = sheetData[r][colIdx];
      const len = String(cellVal ?? '').length;
      if (len > maxLen) maxLen = len;
    }
    return { wch: Math.min(Math.max(maxLen + 3, 12), 42) };
  });

  XLSX.utils.book_append_sheet(wb, matrixWs, 'Daily Matrix');

  // Filter Summary sheet
  const summaryRows = [
    ['Export Parameter', 'Value'],
    ['Project', projectLabel],
    ['State Filter', filters.selectedState || 'All States'],
    ['District Filter', filters.selectedDistrict || 'All Districts'],
    ['Start Date', filters.startDate || 'All'],
    ['End Date', filters.endDate || 'All'],
    ['Surveyor Search', filters.searchQuery || 'None'],
    ['View Mode', effectiveViewMode],
    ['Active Surveyors', summary.activeSurveyors],
    ['Total Days', summary.totalDays],
    ...(hasForm2
      ? [
          [`${form1Name} Total`, summary.totalForm1],
          [`${form2Name} Total`, summary.totalForm2],
          ['Combined Total', summary.grandTotal],
        ]
      : [['Total Submissions', summary.grandTotal]]),
    ['Exported At', new Date().toLocaleString()],
  ];

  const summaryWs = XLSX.utils.aoa_to_sheet(summaryRows);
  summaryWs['!cols'] = [{ wch: 28 }, { wch: 42 }];
  XLSX.utils.book_append_sheet(wb, summaryWs, 'Filter Summary');

  const sanitize = (str) =>
    String(str || '')
      .trim()
      .replace(/[^a-zA-Z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');

  const fileParts = [sanitize(projectLabel)];
  if (filters.selectedState) fileParts.push(sanitize(filters.selectedState));
  if (filters.selectedDistrict) fileParts.push(sanitize(filters.selectedDistrict));
  if (!filters.selectedState && !filters.selectedDistrict) fileParts.push('All');
  fileParts.push(new Date().toISOString().slice(0, 10));

  XLSX.writeFile(wb, `${fileParts.join('-')}.xlsx`);
}
