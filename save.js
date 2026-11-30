// ==========================================
// Unified Save System (localStorage: mallang-slim.v1)
// + Once-per-day Coupang Fortune Prescription Gate
// ==========================================

const SAVE_KEY = 'mallang-slim.v1';

const DEFAULT_SAVE = {
  version: 1,
  unlockedRecipes: [],
  triedCombos: [],
  stamps: [], // ['YYYY-MM-DD']
  lastOrderDate: '',
  ownedParts: ['star', 'heart', 'marble', 'pearl', 'cube'],
  soundOn: true,
  currentBase: 'clear',
  currentColor: '#3af0c6',
  currentParts: ['star', 'heart', 'pearl'],
  lastFortuneDate: '' // Tracks YYYY-MM-DD so Coupang fortune only pops up ONCE per day
};

export function getTodayStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return { ...DEFAULT_SAVE };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_SAVE };

    return {
      ...DEFAULT_SAVE,
      ...parsed,
      unlockedRecipes: Array.isArray(parsed.unlockedRecipes) ? parsed.unlockedRecipes : [],
      triedCombos: Array.isArray(parsed.triedCombos) ? parsed.triedCombos : [],
      stamps: Array.isArray(parsed.stamps) ? parsed.stamps : [],
      ownedParts: Array.isArray(parsed.ownedParts)
        ? Array.from(new Set([...DEFAULT_SAVE.ownedParts, ...parsed.ownedParts]))
        : [...DEFAULT_SAVE.ownedParts],
      currentParts: Array.isArray(parsed.currentParts) ? parsed.currentParts : [...DEFAULT_SAVE.currentParts]
    };
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

export function writeSave(state) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function updateSave(updater) {
  const current = loadSave();
  const next = updater(current) || current;
  writeSave(next);
  return next;
}

export function makeComboKey(base, color, parts) {
  const sortedParts = [...(parts || [])].sort().join('+');
  return `${base}__${color.toLowerCase()}__${sortedParts}`;
}

/**
 * Checks if today's 1-time Coupang fortune prescription can be shown.
 * If allowed, marks today as shown when consume=true.
 */
export function checkAndConsumeDailyFortune(consume = true) {
  const today = getTodayStr();
  const state = loadSave();
  if (state.lastFortuneDate === today) {
    return false; // Already shown today!
  }
  if (consume) {
    state.lastFortuneDate = today;
    writeSave(state);
  }
  return true;
}

/**
 * Compute consecutive daily stamp streak
 */
export function getStreakCount(stamps) {
  if (!Array.isArray(stamps) || stamps.length === 0) return 0;
  const unique = Array.from(new Set(stamps)).sort().reverse();
  let streak = 1;
  for (let i = 0; i < unique.length - 1; i++) {
    const d1 = new Date(`${unique[i]}T00:00:00`);
    const d2 = new Date(`${unique[i + 1]}T00:00:00`);
    const diffDays = Math.round((d1 - d2) / 86400000);
    if (diffDays === 1) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

