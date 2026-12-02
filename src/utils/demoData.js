/**
 * Realistic KoboToolbox-shaped sample data for 2 forms so the dashboard
 * can be previewed immediately before connecting live Kobo API credentials.
 */
const SURVEYORS = [
  'Aarav Sharma',
  'Priya Nair',
  'Rohan Verma',
  'Sneha Kulkarni',
  'Vikram Patel',
  'Ananya Das',
  'Deepak Yadav',
  'Meera Krishnan',
  'Karan Singh',
  'Pooja Joshi',
];

function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function generateDemoData() {
  const rand = seededRandom(4209);
  const form1Records = [];
  const form2Records = [];

  // Last 10 days relative to today
  const today = new Date();
  const days = [];
  for (let i = 9; i >= 0; i -= 1) {
    const dt = new Date(today);
    dt.setDate(today.getDate() - i);
    const yyyy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    days.push(`${yyyy}-${mm}-${dd}`);
  }

  let id1 = 10001;
  let id2 = 20001;

  for (const dateStr of days) {
    for (const surveyor of SURVEYORS) {
      // Simulate occasional days off
      const f1Count = rand() < 0.16 ? 0 : Math.floor(rand() * 9) + 1;
      const f2Count = rand() < 0.22 ? 0 : Math.floor(rand() * 7) + 1;

      for (let i = 0; i < f1Count; i += 1) {
        const hour = String(9 + Math.floor(rand() * 9)).padStart(2, '0');
        const min = String(Math.floor(rand() * 60)).padStart(2, '0');
        form1Records.push({
          _id: id1++,
          _submitted_by: surveyor,
          _submission_time: `${dateStr}T${hour}:${min}:12+05:30`,
          today: dateStr,
          form_type: 'Household Baseline Survey',
        });
      }

      for (let i = 0; i < f2Count; i += 1) {
        const hour = String(9 + Math.floor(rand() * 9)).padStart(2, '0');
        const min = String(Math.floor(rand() * 60)).padStart(2, '0');
        form2Records.push({
          _id: id2++,
          _submitted_by: surveyor,
          _submission_time: `${dateStr}T${hour}:${min}:44+05:30`,
          today: dateStr,
          form_type: 'Child Follow-up Assessment',
        });
      }
    }
  }

  return { form1Records, form2Records };
}
