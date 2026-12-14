import { getFieldValue, normalizeDateKey, normalizeSurveyorLabel, resolveLocationLabel } from './dataProcessor';
import { VILLAGE_SAMPLES } from '../data/villageSamples';

function titleCaseName(raw) {
  return String(raw || '')
    .trim()
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .split(' ')
    .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1) : ''))
    .join(' ');
}

function normalizeKey(raw) {
  if (raw == null) return '';
  return String(raw)
    .trim()
    .toLowerCase()
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ');
}

function slugKey(raw) {
  return normalizeKey(raw).replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
}

function normalizeContactList(val) {
  if (!val) return [];
  return Array.isArray(val) ? val : [val];
}

function contactSearchText(val) {
  return normalizeContactList(val)
    .map((c) => `${c.name || ''} ${c.phone || ''}`)
    .join(' ');
}

function contactPrimaryName(val) {
  const list = normalizeContactList(val);
  return list[0]?.name || '';
}

/**
 * Match Kobo submissions from Form 1 and Form 2 against the project's official village sample list.
 */
export function buildVillageComparison({
  projectId,
  form1Records = [],
  form2Records = [],
  form1Config,
  form2Config,
  startDate = '',
  endDate = '',
  groupFilter = 'all',
  districtFilter = 'all',
  statusFilter = 'all',
  searchQuery = '',
  sortBy = 'default', // 'default' | 'name' | 'district' | 'target' | 'collected' | 'remaining' | 'pct'
  sortDir = 'asc',
}) {
  const sampleDef = VILLAGE_SAMPLES[projectId];
  if (!sampleDef) {
    return {
      rows: [],
      unmatched: [],
      groups: [],
      districts: [],
      entityLabel: 'Village',
      entityPlural: 'Villages',
      showContacts: projectId === 'akrsp',
      summary: {
        totalTarget: 0,
        totalCollected: 0,
        totalForm1: 0,
        totalForm2: 0,
        matchedCollected: 0,
        unmatchedCollected: 0,
        completedCount: 0,
        overTargetCount: 0,
        inProgressCount: 0,
        notStartedCount: 0,
        totalSampleVillages: 0,
        overallPct: 0,
      },
    };
  }

  // Build lookup map from code / slug / normalized name -> village entry
  const codeToId = new Map();
  const villageEntries = sampleDef.villages.map((v, idx) => {
    const entry = {
      ...v,
      order: idx,
      form1: 0,
      form2: 0,
      collected: 0,
      surveyors: {}, // surveyorName -> { form1, form2, total }
    };
    const aliases = new Set([
      ...(v.codes || []),
      v.id,
      v.name,
      normalizeKey(v.name),
      slugKey(v.name),
    ]);
    for (const a of aliases) {
      const nk = normalizeKey(a);
      const sk = slugKey(a);
      if (nk) codeToId.set(nk, v.id);
      if (sk) codeToId.set(sk, v.id);
    }
    return entry;
  });

  const entryById = new Map(villageEntries.map((e) => [e.id, e]));
  const unmatchedMap = new Map(); // rawLabel -> { raw, form1, form2, collected, surveyors }

  const ingest = (records, config, villageField, slot) => {
    if (!Array.isArray(records) || !config) return;
    const { surveyorField, dateField } = config;

    for (const rec of records) {
      if (startDate || endDate) {
        const dk = normalizeDateKey(getFieldValue(rec, dateField));
        if (dk) {
          if (startDate && dk < startDate) continue;
          if (endDate && dk > endDate) continue;
        }
      }

      const rawVillage = getFieldValue(rec, villageField);
      const nk = normalizeKey(rawVillage);
      const sk = slugKey(rawVillage);
      let matchedId = (nk && codeToId.get(nk)) || (sk && codeToId.get(sk)) || null;
      const surveyor = normalizeSurveyorLabel(getFieldValue(rec, surveyorField));

      if (!matchedId && sampleDef.dynamicFromSubmissions && sk) {
        const displayName = titleCaseName(rawVillage);
        const district = resolveLocationLabel(
          rec,
          config.districtField,
          config.districtLabels,
          config.defaultDistrict
        ) || 'Goa';
        const type = sampleDef.typeField
          ? resolveLocationLabel(rec, sampleDef.typeField, sampleDef.typeLabels, sampleDef.entityLabel || 'Local Body')
          : (sampleDef.entityLabel || 'Local Body');
        const newEntry = {
          id: sk,
          name: displayName,
          district,
          block: '—',
          type,
          target: sampleDef.defaultTarget ?? 15,
          order: villageEntries.length,
          form1: 0,
          form2: 0,
          collected: 0,
          surveyors: {},
        };
        villageEntries.push(newEntry);
        entryById.set(sk, newEntry);
        if (nk) codeToId.set(nk, sk);
        codeToId.set(sk, sk);
        matchedId = sk;
      }

      if (matchedId && entryById.has(matchedId)) {
        const entry = entryById.get(matchedId);
        if (slot === 1) entry.form1 += 1;
        else entry.form2 += 1;
        entry.collected += 1;
        if (!entry.surveyors[surveyor]) {
          entry.surveyors[surveyor] = { form1: 0, form2: 0, total: 0 };
        }
        if (slot === 1) entry.surveyors[surveyor].form1 += 1;
        else entry.surveyors[surveyor].form2 += 1;
        entry.surveyors[surveyor].total += 1;
      } else {
        const label = rawVillage != null && String(rawVillage).trim() ? String(rawVillage).trim() : '(Blank / Missing Village)';
        if (!unmatchedMap.has(label)) {
          unmatchedMap.set(label, {
            id: `unmatched_${label}`,
            name: label,
            district: 'Unmatched',
            block: '—',
            state: 'Unmatched',
            type: 'Unmatched',
            target: 0,
            form1: 0,
            form2: 0,
            collected: 0,
            surveyors: {},
            isUnmatched: true,
          });
        }
        const u = unmatchedMap.get(label);
        if (slot === 1) u.form1 += 1;
        else u.form2 += 1;
        u.collected += 1;
        if (!u.surveyors[surveyor]) u.surveyors[surveyor] = { form1: 0, form2: 0, total: 0 };
        if (slot === 1) u.surveyors[surveyor].form1 += 1;
        else u.surveyors[surveyor].form2 += 1;
        u.surveyors[surveyor].total += 1;
      }
    }
  };

  ingest(form1Records, form1Config, sampleDef.form1VillageField, 1);
  ingest(form2Records, form2Config, sampleDef.form2VillageField, 2);

  // Enrich with status, remaining, percentage
  const computeStatus = (row) => {
    if (row.type === 'Extra') {
      return row.collected > 0 ? 'extra' : 'not_started';
    }
    if (row.target <= 0) return 'extra';
    if (row.collected === 0) return 'not_started';
    if (row.collected > row.target) return 'over_target';
    if (row.collected === row.target) return 'completed';
    return 'in_progress';
  };

  const enriched = villageEntries.map((e) => {
    const remaining = Math.max(0, e.target - e.collected);
    const diff = e.collected - e.target;
    const pct = e.target > 0 ? Math.round((e.collected / e.target) * 100) : e.collected > 0 ? 100 : 0;
    const status = computeStatus(e);
    const surveyorList = Object.entries(e.surveyors)
      .map(([name, counts]) => ({ name, ...counts }))
      .sort((a, b) => b.total - a.total);
    return { ...e, remaining, diff, pct, status, surveyorList };
  });

  const unmatched = Array.from(unmatchedMap.values()).map((u) => ({
    ...u,
    remaining: 0,
    diff: u.collected,
    pct: 0,
    status: 'unmatched',
    surveyorList: Object.entries(u.surveyors)
      .map(([name, counts]) => ({ name, ...counts }))
      .sort((a, b) => b.total - a.total),
  }));

  // Distinct filter options
  const groups = Array.from(
    new Set(enriched.map((r) => r[sampleDef.groupByField]).filter(Boolean))
  );
  const districts = Array.from(new Set(enriched.map((r) => r.district).filter(Boolean))).sort();

  // Apply filters
  const showContacts = projectId === 'akrsp';
  const q = searchQuery.trim().toLowerCase();
  let filtered = enriched.filter((r) => {
    if (groupFilter !== 'all' && r[sampleDef.groupByField] !== groupFilter) return false;
    if (districtFilter !== 'all' && r.district !== districtFilter) return false;
    if (statusFilter !== 'all') {
      if (statusFilter === 'done' && r.status !== 'completed' && r.status !== 'over_target') return false;
      if (statusFilter !== 'done' && r.status !== statusFilter) return false;
    }
    if (q) {
      const contactText = showContacts ? `${contactSearchText(r.pashuSakhi)} ${contactSearchText(r.crp)} ${contactSearchText(r.pi)}` : '';
      const hay = `${r.name} ${r.district || ''} ${r.block || ''} ${r.cluster || ''} ${r.state || ''} ${contactText}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  // Sort
  if (sortBy !== 'default') {
    const dir = sortDir === 'asc' ? 1 : -1;
    filtered = [...filtered].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name) * dir;
      if (sortBy === 'district') return (a.district || '').localeCompare(b.district || '') * dir;
      if (sortBy === 'pashuSakhi') return contactPrimaryName(a.pashuSakhi).localeCompare(contactPrimaryName(b.pashuSakhi)) * dir;
      if (sortBy === 'crp') return contactPrimaryName(a.crp).localeCompare(contactPrimaryName(b.crp)) * dir;
      if (sortBy === 'pi') return contactPrimaryName(a.pi).localeCompare(contactPrimaryName(b.pi)) * dir;
      if (sortBy === 'target') return (a.target - b.target) * dir;
      if (sortBy === 'form1') return (a.form1 - b.form1) * dir;
      if (sortBy === 'form2') return (a.form2 - b.form2) * dir;
      if (sortBy === 'collected') return (a.collected - b.collected) * dir;
      if (sortBy === 'remaining') return (a.remaining - b.remaining) * dir;
      if (sortBy === 'pct') return (a.pct - b.pct) * dir;
      return (a.order - b.order) * dir;
    });
  }

  // Summary across filtered target villages
  const targetVillages = filtered.filter((r) => r.target > 0);
  const totalTarget = filtered.reduce((s, r) => s + r.target, 0);
  const totalForm1 = filtered.reduce((s, r) => s + r.form1, 0);
  const totalForm2 = filtered.reduce((s, r) => s + r.form2, 0);
  const matchedCollected = filtered.reduce((s, r) => s + r.collected, 0);
  const unmatchedCollected = unmatched.reduce((s, r) => s + r.collected, 0);

  const completedCount = targetVillages.filter((r) => r.status === 'completed' || r.status === 'over_target').length;
  const overTargetCount = targetVillages.filter((r) => r.status === 'over_target').length;
  const inProgressCount = targetVillages.filter((r) => r.status === 'in_progress').length;
  const notStartedCount = targetVillages.filter((r) => r.status === 'not_started').length;
  const overallPct = totalTarget > 0 ? Math.round((matchedCollected / totalTarget) * 100) : 0;

  return {
    rows: filtered,
    unmatched,
    groups,
    districts,
    groupByField: sampleDef.groupByField,
    entityLabel: sampleDef.entityLabel || 'Village',
    entityPlural: sampleDef.entityPlural || 'Villages',
    showContacts,
    summary: {
      totalTarget,
      totalForm1,
      totalForm2,
      matchedCollected,
      unmatchedCollected,
      totalCollected: matchedCollected + unmatchedCollected,
      completedCount,
      overTargetCount,
      inProgressCount,
      notStartedCount,
      totalSampleVillages: targetVillages.length,
      overallPct,
    },
  };
}

/**
 * Export Village vs Sample coverage report to CSV
 */
export function exportVillageCsv({ comparison, projectLabel, hasForm2, form1Name, form2Name }) {
  const escape = (val) => {
    const s = String(val ?? '');
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  const includeContacts = Boolean(comparison.showContacts);
  const headers = [
    comparison.entityLabel || 'Village',
    comparison.groupByField === 'state' ? 'State' : 'Type',
    'District',
    'Block',
    ...(includeContacts
      ? ['Pashu Sakhi', 'Pashu Sakhi Phone', 'CRP', 'CRP Phone', 'Programme Integrator (PI)', 'PI Phone']
      : []),
    'Target Sample',
    ...(hasForm2 ? [form1Name, form2Name] : []),
    'Collected',
    'Difference (Collected - Target)',
    'Remaining',
    'Completion %',
    'Status',
    'Surveyors',
  ];

  const lines = [headers.map(escape).join(',')];

  for (const r of [...comparison.rows, ...comparison.unmatched]) {
    const surveyorSummary = r.surveyorList.map((s) => `${s.name} (${s.total})`).join('; ');
    const psList = normalizeContactList(r.pashuSakhi);
    const crpList = normalizeContactList(r.crp);
    const piList = normalizeContactList(r.pi);
    const line = [
      r.name,
      comparison.groupByField === 'state' ? r.state || '' : r.type || '',
      r.district || '',
      r.block || '',
      ...(includeContacts
        ? [
            psList.map((c) => c.name).filter(Boolean).join('; '),
            psList.map((c) => c.phone).filter(Boolean).join('; '),
            crpList.map((c) => c.name).filter(Boolean).join('; '),
            crpList.map((c) => c.phone).filter(Boolean).join('; '),
            piList.map((c) => c.name).filter(Boolean).join('; '),
            piList.map((c) => c.phone).filter(Boolean).join('; '),
          ]
        : []),
      r.target,
      ...(hasForm2 ? [r.form1, r.form2] : []),
      r.collected,
      r.diff,
      r.remaining,
      `${r.pct}%`,
      r.status,
      surveyorSummary,
    ];
    lines.push(line.map(escape).join(','));
  }

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${projectLabel.toLowerCase().replace(/\s+/g, '-')}-village-sample-status-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
