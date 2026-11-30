// ==========================================
// Unified Save System (localStorage: mallang-slim.v2)
// - Squish Gauge & Jelly Capsule Gacha
// - Unlocked & Equipped 3D Head Accessories
// - Once-per-day Coupang Fortune Prescription Gate
// ==========================================

const SAVE_KEY = 'mallang-slim.v2';

const DEFAULT_SAVE = {
  version: 2,
  soundOn: true,
  currentBase: 'clear',
  currentColor: '#3af0c6',
  squishGauge: 0,      // 0 ~ 100
  capsulesReady: 1,    // Start with 1 welcome capsule!
  unlockedHats: [],    // ['sprout', 'ribbon', ...]
  equippedHat: '',     // '' = none
  lastFortuneDate: ''  // YYYY-MM-DD so Coupang fortune only shows ONCE per day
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
      squishGauge: typeof parsed.squishGauge === 'number' ? parsed.squishGauge : 0,
      capsulesReady: typeof parsed.capsulesReady === 'number' ? parsed.capsulesReady : 0,
      unlockedHats: Array.isArray(parsed.unlockedHats) ? parsed.unlockedHats : [],
      equippedHat: typeof parsed.equippedHat === 'string' ? parsed.equippedHat : ''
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

/**
 * Checks if today's 1-time Coupang fortune prescription can be shown.
 * Marks today as consumed when consume=true.
 */
export function checkAndConsumeDailyFortune(consume = true) {
  const today = getTodayStr();
  const state = loadSave();
  if (state.lastFortuneDate === today) {
    return false;
  }
  if (consume) {
    state.lastFortuneDate = today;
    writeSave(state);
  }
  return true;
}
