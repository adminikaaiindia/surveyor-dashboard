/**
 * Client-side 3-Tier Quality Evaluator for Child Fund India (CFI Endline Tool 1)
 * Evaluates live KoBo JSON records against calibrated rules, separating:
 *   - Desk-fixable / soft context flags (ignored for % correct calculation)
 *   - Unfixable High & Medium errors (flagged, cannot be fixed without field/surveyor check)
 * Builds:
 *   - Overall KPIs against the >= 90% target
 *   - Surveyor x Date matrix (Correct / Total per day + Improving/Declining trend)
 *   - Surveyor-wise & Village-wise quality tables
 *   - Top recurring error patterns
 *   - Form-level drilldown list
 */

const STATE_MAP = {
  '1': 'Rajasthan',
  '2': 'Telangana',
  '3': 'Andhra Pradesh',
  rajasthan: 'Rajasthan',
  telangana: 'Telangana',
  andhra_pradesh: 'Andhra Pradesh',
};

const DISTRICT_MAP = {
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

const VILLAGE_MAP = {
  '1010101': 'Bardana',
  '1010102': 'Askandara',
  '1010103': 'Tota',
  '1010104': 'Kodiyasar',
  '1020101': 'Chokhala',
  '1020102': 'Hudo ki Dhani',
  '1020103': 'Khrya Tala',
  '1020104': 'Harupaniyo ki Dhani',
  '1020105': 'Navaldev ki Chhatari',
  '1020106': 'Muleniyo ki Dhani',
  '1020107': 'Ratnali Nadi',
  '1020108': 'Bhimda',
  '1020109': 'Khanji ka Tala',
  '1020110': 'Uda Ram ki Dhani',
  '1020111': 'Nagarda',
  '2010101': 'Venkatapuram',
  '2010102': 'Wazedu',
  '2010103': 'Peruru',
  '2010104': 'Dharmavaram',
  '3020101': 'Rajeevnagaram',
  '3020102': 'Banjaragudem',
};

function isBlank(v) {
  return v === undefined || v === null || (typeof v === 'string' && v.trim() === '');
}

function toNum(v) {
  if (isBlank(v)) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function fNum(v) {
  const n = toNum(v);
  return n === null ? 0 : n;
}

function fmtMoney(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return String(v);
  return `Rs ${Math.round(n).toLocaleString('en-IN')}`;
}

function isYes(v) {
  const s = String(v ?? '').trim().toLowerCase();
  return s === '1' || s === 'yes' || s.startsWith('yes');
}

function isNo(v) {
  const s = String(v ?? '').trim().toLowerCase();
  return s === '2' || s === '0' || s === 'no' || s.startsWith('no');
}

function mapLabel(raw, map) {
  if (isBlank(raw)) return 'Unknown';
  const k = String(raw).trim();
  return map[k] || map[k.toLowerCase()] || k.replace(/_/g, ' ');
}

function toIsoDate(rec) {
  const raw = rec.today || rec._submission_time || rec.start || '';
  const m = String(raw).match(/^(\d{4}-\d{2}-\d{2})/);
  return m ? m[1] : 'Unknown';
}

function parseDateMs(raw) {
  if (!raw) return null;
  const t = Date.parse(raw);
  return Number.isFinite(t) ? t : null;
}

/**
 * Evaluate a single KoBo JSON submission for CFI Endline Tool 1.
 */
export function evaluateCfiRecord(rec, mobileCounts) {
  const flags = [];
  const add = (severity, err, answer, fixable = false) => {
    flags.push({ severity, err, answer, fixable });
  };

  const consent = String(rec['g_consent/consent'] ?? '').trim().toLowerCase();
  const startMs = parseDateMs(rec.start);
  const endMs = parseDateMs(rec.end);
  const durMin = startMs !== null && endMs !== null ? (endMs - startMs) / 60000 : null;
  const answeredCount = Object.keys(rec).filter((k) => !k.startsWith('_') && !isBlank(rec[k])).length;
  const secPerField = durMin !== null ? (durMin * 60) / Math.max(answeredCount, 1) : null;

  // Refused consent
  if (consent && !isYes(consent)) {
    add('Medium', 'Consent refused (no interview data)', `Consent="${consent}"`, false);
    return { flags, durMin, answeredCount };
  }

  // ── HIGH SEVERITY ────────────────────────────────────────────────────────
  if (isYes(rec['g_main/sec_j/j7'])) {
    const rem = String(rec['g_main/sec_j/j_remarks'] || '').trim() || 'Blank';
    add('High', 'Safeguarding concern marked Yes', `J7=Yes | Remarks: "${rem}"`, true);
  }

  const ageKeys = [
    ['g_main/sec_a/g_a5a/a5_0_2', '0-2y'],
    ['g_main/sec_a/g_a5a/a5_3_4', '3-4y'],
    ['g_main/sec_a/g_a5a/a5_5_6', '5-6y'],
    ['g_main/sec_a/g_a5a/a5_7_9', '7-9y'],
    ['g_main/sec_a/g_a5a/a5_10_14', '10-14y'],
    ['g_main/sec_a/g_a5a/a5_15_17', '15-17y'],
    ['g_main/sec_a/g_a5a/a5_18_24', '18-24y'],
    ['g_main/sec_a/g_a5a/a5_25_59', '25-59y'],
    ['g_main/sec_a/g_a5a/a5_60p', '60+y'],
  ];
  const hh = toNum(rec['g_main/sec_a/hh_size']);
  const bigBins = ageKeys
    .map(([k, lbl]) => {
      const val = toNum(rec[k]);
      return val !== null && val >= 8 ? `${lbl}: ${Math.round(val)}` : null;
    })
    .filter(Boolean);
  if ((hh !== null && hh > 10) || bigBins.length > 0) {
    add(
      'High',
      'Age entered instead of member count in household roster',
      `HH=${hh !== null ? Math.round(hh) : 'Blank'} (${bigBins.join(', ') || 'total > 10'})`,
      false
    );
  }

  if (hh === null) {
    add('High', 'Total household size is blank', 'hh_size=Blank (desk-fixable by summing age bins)', true);
  }

  const n017 = toNum(rec['g_main/sec_a/n_0_17']);
  const n1824 = fNum(rec['g_main/sec_a/g_a5a/a5_18_24']);
  const relRaw = String(rec['g_id/resp_rel'] ?? '').trim().toLowerCase();
  const isParentGrand = ['1', '2', '3', 'mother', 'father', 'grandmother', 'grandfather', 'grandparent'].includes(relRaw);
  if (n017 === 0 && n1824 === 0 && isParentGrand) {
    add(
      'High',
      'No <18 child or 18-24 youth listed despite parent/grandparent respondent',
      `Rel=${relRaw} | 0-17: 0 | 18-24: 0`,
      false
    );
  }

  const b1 = String(rec['g_main/sec_b/b1'] ?? '').trim().toLowerCase();
  const b2 = String(rec['g_main/sec_b/b2'] ?? '').trim().toLowerCase();
  const noCultivate = b1 === '4' || b1.includes('do_not_cultivate') || b1.includes('do not cultivate');
  const grewCrop = ['1', '2', '3', 'cumin', 'chilli', 'both'].includes(b2);
  if (noCultivate && grewCrop) {
    add('High', 'Reports "Do not cultivate land" but grew cumin/chilli', `B1=${b1} | B2=${b2}`, false);
  }

  if (startMs !== null) {
    const startHr = new Date(startMs).getHours();
    if (startHr >= 0 && startHr < 5) {
      add('High', 'Interview started between midnight and 5 AM', `Start=${rec.start}`, true);
    } else if (startHr === 5 || startHr >= 21) {
      add('Low', 'Interview started early morning (5-6 AM) or late night (>=9 PM)', `Start=${rec.start}`, true);
    }
  }

  if (durMin !== null && durMin < 0) {
    add('High', 'Negative interview duration (end time before start time)', `${durMin.toFixed(1)} min (clock offset)`, true);
  }

  const b4 = toNum(rec['g_main/sec_b/b4_total']);
  const b4a = toNum(rec['g_main/sec_b/b4a_total']);
  if (b4 !== null && b4a !== null) {
    if (b4 === 0 && b4a === 0) {
      add('High', 'Total annual household income recorded as Rs 0', 'Source=Rs 0 | Earner=Rs 0', false);
    } else if (b4a > 0 && b4a < 500 && b4 > 1000) {
      add('High', 'Earner count typed instead of Rupees in earner-wise income', `Source=${fmtMoney(b4)} | Earner=${fmtMoney(b4a)}`, false);
    } else if (Math.abs(b4 - b4a) > 500) {
      const gap = Math.abs(b4 - b4a) / Math.max(b4, b4a, 1);
      if (gap >= 0.5 || b4 === 0 || b4a === 0) {
        add('High', 'Severe annual income mismatch (>=50% or one is Rs 0)', `Source=${fmtMoney(b4)} | Earner=${fmtMoney(b4a)} (${Math.round(gap * 100)}%)`, false);
      } else if (gap >= 0.25) {
        add('Medium', 'Moderate annual income mismatch (25-49%)', `Source=${fmtMoney(b4)} | Earner=${fmtMoney(b4a)} (${Math.round(gap * 100)}%)`, false);
      } else if (gap >= 0.1) {
        add('Low', 'Minor annual income difference (10-24%)', `Source=${fmtMoney(b4)} | Earner=${fmtMoney(b4a)}`, true);
      }
    }
  }

  // ── MEDIUM SEVERITY ──────────────────────────────────────────────────────
  const earnerPairs = [
    ['Men 18+', 'g_main/sec_b/g_b4a_who/b4a_men_n', 'g_main/sec_b/g_b4a_who/b4a_men_amt'],
    ['Women 18+', 'g_main/sec_b/g_b4a_who/b4a_women_n', 'g_main/sec_b/g_b4a_who/b4a_women_amt'],
    ['Boys 15-17', 'g_main/sec_b/g_b4a_who/b4a_b1517_n', 'g_main/sec_b/g_b4a_who/b4a_b1517_amt'],
    ['Girls 15-17', 'g_main/sec_b/g_b4a_who/b4a_g1517_n', 'g_main/sec_b/g_b4a_who/b4a_g1517_amt'],
    ['Boys 6-14', 'g_main/sec_b/g_b4a_who/b4a_b614_n', 'g_main/sec_b/g_b4a_who/b4a_b614_amt'],
    ['Girls 6-14', 'g_main/sec_b/g_b4a_who/b4a_g614_n', 'g_main/sec_b/g_b4a_who/b4a_g614_amt'],
  ];
  const badE = [];
  for (const [lbl, ck, rk] of earnerPairs) {
    const cn = fNum(rec[ck]);
    const rv = fNum(rec[rk]);
    if ((cn > 0 && rv === 0) || (cn === 0 && rv > 0)) {
      badE.push(`${lbl}: ${Math.round(cn)} earners, ${fmtMoney(rv)}`);
    }
  }
  if (badE.length > 0) {
    add('Medium', 'Earner count recorded without Rupee earnings (or vice versa)', badE.join('; '), false);
  }

  const n18p = toNum(rec['g_main/sec_a/n_18p']);
  const adultEarners = fNum(rec['g_main/sec_b/g_b4a_who/b4a_men_n']) + fNum(rec['g_main/sec_b/g_b4a_who/b4a_women_n']);
  if (n18p !== null && adultEarners > n18p) {
    add('Medium', 'Adult earners exceed total adults (18+) in roster', `Earners=${Math.round(adultEarners)} | Roster 18+=${Math.round(n18p)}`, false);
  }

  const b3 = String(rec['g_main/sec_b/b3'] ?? '').trim().toLowerCase();
  const ccWage = fNum(rec['g_main/sec_b/g_b4/b4_b_amt']) + fNum(rec['g_main/sec_b/g_b4/b4_b_lt18_amt']);
  // Fallback: check any b4_b / farm wage cumin/chilli field if present
  if ((b3 === '1' || b3.startsWith('yes')) && ccWage === 0 && rec['g_main/sec_b/g_b4/b4_b_amt'] !== undefined) {
    add('Medium', 'Hired cumin/chilli labour = Yes, but wage income = Rs 0', `B3=${b3} | Wage=Rs 0`, false);
  } else if ((b3 === '2' || b3 === '0' || b3 === 'no') && ccWage > 0) {
    add('Medium', 'Hired cumin/chilli labour = No, but wage income > Rs 0', `B3=${b3} | Wage=${fmtMoney(ccWage)}`, false);
  }

  const mdays = fNum(rec['g_main/sec_b/b14_b_days']);
  const mwage = fNum(rec['g_main/sec_b/g_b4/b4_c_amt']) + fNum(rec['g_main/sec_b/g_b4/b4_c_lt18_amt']);
  if (mdays > 0 && mwage === 0 && rec['g_main/sec_b/g_b4/b4_c_amt'] !== undefined) {
    add('Medium', 'MGNREGA days > 0, but MGNREGA wages = Rs 0', `${Math.round(mdays)} days | Rs 0`, false);
  } else if (mdays === 0 && mwage > 0) {
    add('Medium', 'MGNREGA wages > Rs 0, but days worked = 0/blank', `${fmtMoney(mwage)} | 0 days`, false);
  }

  const mob = String(rec['g_id/mobile'] ?? '').trim();
  if (!mob || !/^[6-9]\d{9}$/.test(mob)) {
    add('Medium', 'Mobile number blank or invalid', `"${mob || 'Blank'}"`, false);
  } else if (['9999999999', '8888888888', '7777777777', '6666666666', '9876543210'].includes(mob)) {
    add('Medium', 'Dummy/placeholder mobile number entered', mob, false);
  } else if ((mobileCounts.get(mob) || 0) > 1) {
    add('Medium', 'Duplicate mobile number across households', `${mob} (${mobileCounts.get(mob)} forms)`, false);
  }

  const h1Name = String(rec['g_main/sec_h/g_hbody/g_h1/h1_name'] ?? '').trim();
  if (h1Name && (/^\d+$/.test(h1Name) || h1Name.length <= 2)) {
    add('Medium', 'Placeholder/numeric Youth name entered', `Name="${h1Name}"`, false);
  }

  if ((b4 !== null && b4 > 1000000) || (b4a !== null && b4a > 1000000)) {
    add('Medium', 'Annual income outlier (> Rs 10 lakh)', `Source=${fmtMoney(b4 || 0)} | Earner=${fmtMoney(b4a || 0)}`, false);
  }
  const loan = toNum(rec['g_main/sec_b/b9_amt']);
  if (isYes(rec['g_main/sec_b/b9']) && loan !== null && loan > 1000000) {
    add('Medium', 'Outstanding loan outlier (> Rs 10 lakh)', fmtMoney(loan), false);
  }

  const d2Keys = ['g_main/sec_d/g_d2/d2_a', 'g_main/sec_d/g_d2/d2_b', 'g_main/sec_d/g_d2/d2_c', 'g_main/sec_d/g_d2/d2_d', 'g_main/sec_d/g_d2/d2_e'];
  const d2Vals = d2Keys.map((k) => rec[k]).filter((v) => !isBlank(v)).map(String);
  if (d2Vals.length >= 4 && new Set(d2Vals).size === 1) {
    add('Medium', 'Contradictory straightlining on opposing attitude items', `All ${d2Vals.length}: "${d2Vals[0]}"`, false);
  }

  if (durMin !== null && ((durMin >= 0 && durMin < 15) || (secPerField !== null && secPerField < 2.0))) {
    add('Medium', 'Interview rushed (< 15 min or < 2 sec/field)', `${durMin.toFixed(1)} min for ${answeredCount} fields`, true);
  }

  // ── LOW SEVERITY (all soft/ignored) ──────────────────────────────────────
  if (durMin !== null && durMin > 600) {
    add('Low', 'Form left open > 10 hours', `Open ${(durMin / 60).toFixed(1)} hrs`, true);
  }
  if (isYes(rec['g_main/sec_j/j4'])) {
    add('Low', 'Others present during interview', 'Yes', true);
  }
  if (isYes(rec['g_main/sec_j/j5'])) {
    add('Low', 'Respondent hesitant on children activities', 'Yes', true);
  }
  if (String(rec['g_main/sec_j/j6'] ?? '').trim().toLowerCase() === '3' || String(rec['g_main/sec_j/j6'] ?? '').trim().toLowerCase() === 'poor') {
    add('Low', 'Poor respondent cooperation', 'Poor', true);
  }

  return { flags, durMin, answeredCount };
}

/**
 * Compute full Quality Summary dataset for the Dashboard from live KoBo JSON records.
 */
export function buildCfiQualitySummary(records = [], strictMode = false, filters = {}, excludeIncomeMismatch = true) {
  const mobileCounts = new Map();
  for (const r of records) {
    const m = String(r['g_id/mobile'] ?? '').trim();
    if (m) mobileCounts.set(m, (mobileCounts.get(m) || 0) + 1);
  }

  const INCOME_RULES = new Set([
    'Total annual household income recorded as Rs 0',
    'Earner count typed instead of Rupees in earner-wise income',
    'Severe annual income mismatch (>=50% or one is Rs 0)',
    'Moderate annual income mismatch (25-49%)',
    'Minor annual income difference (10-24%)',
  ]);

  const allEvaluated = records.map((r) => {
    const state = mapLabel(r['g_id/g_loc/state'], STATE_MAP);
    const district = mapLabel(r['g_id/g_loc/district'], DISTRICT_MAP);
    const village = mapLabel(r['g_id/g_loc/village'], VILLAGE_MAP);
    const surveyor = String(r._submitted_by || r.deviceid || 'Unknown').trim();
    const date = toIsoDate(r);
    const respondent = String(r['g_id/resp_name'] || '').trim() || '—';
    const mobile = String(r['g_id/mobile'] || '').trim() || '—';
    const { flags, durMin } = evaluateCfiRecord(r, mobileCounts);

    const isExcluded = (f) => excludeIncomeMismatch && INCOME_RULES.has(f.err);
    const unfixHigh = flags.filter((f) => f.severity === 'High' && !f.fixable && !isExcluded(f));
    const unfixMed = flags.filter((f) => f.severity === 'Medium' && !f.fixable && !isExcluded(f));
    const ignored = flags.filter((f) => f.fixable || f.severity === 'Low' || isExcluded(f));
    const activeErrors = strictMode ? [...unfixHigh, ...unfixMed] : unfixHigh;
    const isCorrect = activeErrors.length === 0;

    return {
      id: r._id,
      submissionTime: r._submission_time || r.start || '',
      date,
      state,
      district,
      village,
      surveyor,
      respondent,
      mobile,
      durMin,
      flags,
      unfixHigh,
      unfixMed,
      ignored,
      activeErrors,
      isCorrect,
    };
  });

  // Filter options from full dataset
  const states = Array.from(new Set(allEvaluated.map((x) => x.state))).sort();
  const districts = Array.from(
    new Set(allEvaluated.filter((x) => !filters.state || x.state === filters.state).map((x) => x.district))
  ).sort();
  const surveyors = Array.from(
    new Set(
      allEvaluated
        .filter((x) => (!filters.state || x.state === filters.state) && (!filters.district || x.district === filters.district))
        .map((x) => x.surveyor)
    )
  ).sort((a, b) => a.localeCompare(b));

  const q = (filters.search || '').trim().toLowerCase();
  const evaluated = allEvaluated.filter((x) => {
    if (filters.state && x.state !== filters.state) return false;
    if (filters.district && x.district !== filters.district) return false;
    if (filters.surveyor && x.surveyor !== filters.surveyor) return false;
    if (filters.startDate && x.date < filters.startDate) return false;
    if (filters.endDate && x.date > filters.endDate) return false;
    if (q) {
      const hay = `${x.surveyor} ${x.village} ${x.district} ${x.respondent} ${x.mobile} ${x.id}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const allDates = Array.from(new Set(evaluated.map((x) => x.date).filter((d) => d !== 'Unknown'))).sort();

  // Build Surveyor-wise + Day-wise Matrix
  const survMap = new Map();
  for (const item of evaluated) {
    if (!survMap.has(item.surveyor)) {
      survMap.set(item.surveyor, {
        surveyor: item.surveyor,
        state: item.state,
        districts: new Set(),
        villages: new Set(),
        total: 0,
        correct: 0,
        wrong: 0,
        byDate: new Map(),
        patternCounts: new Map(),
      });
    }
    const s = survMap.get(item.surveyor);
    s.districts.add(item.district);
    s.villages.add(item.village);
    s.total += 1;
    if (item.isCorrect) s.correct += 1;
    else s.wrong += 1;

    if (!s.byDate.has(item.date)) {
      s.byDate.set(item.date, { total: 0, correct: 0, wrong: 0, items: [] });
    }
    const cell = s.byDate.get(item.date);
    cell.total += 1;
    if (item.isCorrect) cell.correct += 1;
    else cell.wrong += 1;
    cell.items.push(item);

    for (const err of item.activeErrors) {
      s.patternCounts.set(err.err, (s.patternCounts.get(err.err) || 0) + 1);
    }
  }

  const surveyorRows = Array.from(survMap.values()).map((s) => {
    const pct = s.total > 0 ? Math.round((s.correct / s.total) * 1000) / 10 : 0;
    // Compute trend: compare first half of active days vs second half of active days
    const activeDates = allDates.filter((d) => s.byDate.has(d));
    let trend = 'Steady';
    let trendDelta = 0;
    if (activeDates.length >= 2) {
      const mid = Math.ceil(activeDates.length / 2);
      const first = activeDates.slice(0, mid);
      const second = activeDates.slice(mid);
      const sumRates = (arr) => {
        let t = 0, c = 0;
        for (const d of arr) {
          t += s.byDate.get(d).total;
          c += s.byDate.get(d).correct;
        }
        return t > 0 ? (c / t) * 100 : 0;
      };
      const r1 = sumRates(first);
      const r2 = sumRates(second);
      trendDelta = Math.round(r2 - r1);
      if (pct >= 90 && trendDelta >= -5) trend = 'Passing (>=90%)';
      else if (trendDelta >= 15) trend = 'Improving';
      else if (trendDelta <= -15) trend = 'Declining';
      else if (pct < 50) trend = 'Persistent Errors';
    } else if (pct >= 90) {
      trend = 'Passing (>=90%)';
    }

    const topPatterns = Array.from(s.patternCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name, count]) => ({ name, count }));

    return {
      surveyor: s.surveyor,
      state: s.state,
      districts: Array.from(s.districts).join(', '),
      villages: Array.from(s.villages).join(', '),
      total: s.total,
      correct: s.correct,
      wrong: s.wrong,
      pct,
      passes90: pct >= 90,
      trend,
      trendDelta,
      byDate: s.byDate,
      topPatterns,
    };
  });

  surveyorRows.sort((a, b) => b.pct - a.pct || b.total - a.total);

  // Build Village-wise table
  const villMap = new Map();
  for (const item of evaluated) {
    const vk = `${item.state}||${item.district}||${item.village}`;
    if (!villMap.has(vk)) {
      villMap.set(vk, {
        state: item.state,
        district: item.district,
        village: item.village,
        surveyors: new Set(),
        total: 0,
        correct: 0,
        wrong: 0,
      });
    }
    const v = villMap.get(vk);
    v.surveyors.add(item.surveyor);
    v.total += 1;
    if (item.isCorrect) v.correct += 1;
    else v.wrong += 1;
  }

  const villageRows = Array.from(villMap.values())
    .map((v) => {
      const pct = v.total > 0 ? Math.round((v.correct / v.total) * 1000) / 10 : 0;
      return {
        ...v,
        surveyors: Array.from(v.surveyors).join(', '),
        pct,
        passes90: pct >= 90,
      };
    })
    .sort((a, b) => b.pct - a.pct || b.total - a.total);

  // Error Patterns overall
  const patternMap = new Map();
  for (const item of evaluated) {
    for (const err of item.activeErrors) {
      if (!patternMap.has(err.err)) {
        patternMap.set(err.err, { err: err.err, severity: err.severity, count: 0, surveyors: new Set() });
      }
      const p = patternMap.get(err.err);
      p.count += 1;
      p.surveyors.add(item.surveyor);
    }
  }
  const patterns = Array.from(patternMap.values())
    .map((p) => ({
      ...p,
      pctOfForms: evaluated.length > 0 ? Math.round((p.count / evaluated.length) * 1000) / 10 : 0,
      surveyors: Array.from(p.surveyors),
    }))
    .sort((a, b) => b.count - a.count);

  const totalForms = evaluated.length;
  const correctForms = evaluated.filter((x) => x.isCorrect).length;
  const wrongForms = totalForms - correctForms;
  const correctPct = totalForms > 0 ? Math.round((correctForms / totalForms) * 1000) / 10 : 0;
  const ignoredFlagsCount = evaluated.reduce((acc, x) => acc + x.ignored.length, 0);

  // State-wise grouped surveyor summary (matching reference report)
  const stateGroupsMap = new Map();
  for (const s of surveyorRows) {
    if (!stateGroupsMap.has(s.state)) {
      stateGroupsMap.set(s.state, { state: s.state, surveyors: [], total: 0, correct: 0, wrong: 0 });
    }
    const g = stateGroupsMap.get(s.state);
    g.surveyors.push(s);
    g.total += s.total;
    g.correct += s.correct;
    g.wrong += s.wrong;
  }
  const stateGroups = Array.from(stateGroupsMap.values())
    .map((g) => {
      g.surveyors.sort((a, b) => b.correct - a.correct || b.pct - a.pct);
      const pct = g.total > 0 ? Math.round((g.correct / g.total) * 1000) / 10 : 0;
      return { ...g, pct };
    })
    .sort((a, b) => b.total - a.total);

  return {
    summary: {
      totalForms,
      correctForms,
      wrongForms,
      correctPct,
      passes90: correctPct >= 90,
      ignoredFlagsCount,
      passingSurveyors: surveyorRows.filter((s) => s.passes90).length,
      totalSurveyors: surveyorRows.length,
      passingVillages: villageRows.filter((v) => v.passes90).length,
      totalVillages: villageRows.length,
      totalStates: stateGroups.length,
    },
    dates: allDates,
    stateGroups,
    surveyorRows,
    villageRows,
    patterns,
    evaluatedForms: evaluated,
    filterOptions: { states, districts, surveyors },
  };
}
