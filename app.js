import * as THREE from 'three';
import {
  getTodayStr,
  loadSave,
  updateSave,
  makeComboKey,
  checkAndConsumeDailyFortune,
  getStreakCount
} from './save.js';
import { asmrAudio } from './audio.js';
import {
  SLIME_BASES,
  SLIME_COLORS,
  SLIME_PARTS,
  RECIPES,
  getTodayOrder,
  getTodayHintRecipe,
  pickFortunePrescription
} from './data.js';
import {
  renderSquareCardCanvas,
  shareOrDownloadCardCanvas
} from './card.js';

// ==========================================
// 0. Internationalization (i18n: Korean / English)
// ==========================================
const nowInit = new Date();
const targetYear = nowInit.getFullYear();

const I18N = {
  ko: {
    langBtnText: 'EN',
    langBtnTitle: 'Switch to English',
    defaultTitle: (year) => `${year} 연말까지`,
    editDday: '디데이 변경',
    weekdays: ['일', '월', '화', '수', '목', '금', '토'],
    formatDate: (now) => `${now.getMonth() + 1}월 ${now.getDate()}일 (${I18N.ko.weekdays[now.getDay()]})`,
    formatQuoteDate: (now) => `${now.getMonth() + 1}월 ${now.getDate()}일`,
    tabWalk: '산책',
    tabClimb: '벽타기',
    tabSleep: '낮잠',
    tabAuto: '자율',
    quoteBadge: '오늘의 한마디',
    nextQuote: '다른 한마디',
    copyQuote: '문구 복사',
    appInfo: '말랑이를 마우스로 잡거나 벽에 던져보세요 · [디데이 변경]으로 나만의 기념일 설정 가능',
    modalTitle: '디데이 설정',
    presetLabel: '원터치 추천 프리셋',
    labelDdayTitle: '디데이 제목',
    labelDdayDate: '목표 날짜',
    titlePlaceholder: '예: 2026 연말까지, 우리 100일',
    shareBtn: '공유 링크 복사',
    saveBtn: '적용하기',
    presets: {
      p1: { name: '🎆 2026 연말', title: '2026 연말까지' },
      p2: { name: '🎄 크리스마스', title: '크리스마스까지' },
      p3: { name: '🌅 2027 새해', title: '2027 새해까지' },
      p4: { name: '🎂 생일', title: '내 생일까지' },
      p5: { name: '💖 기념일', title: '우리의 기념일' },
    },
    toastSaved: '디데이가 설정되었습니다! ✨',
    toastSelectDate: '날짜를 선택해 주세요!',
    toastLinkCopied: '나만의 디데이 공유 링크가 복사되었어요! 🔗',
    toastLinkFailed: '링크 복사에 실패했습니다.',
    toastQuoteCopied: '오늘의 한마디를 복사했어요! 📋',
    toastQuoteFailed: '복사에 실패했어요.',
    defaultCustomTitle: '특별한 날까지',
    quotes: [
      '오늘도 말랑하고 유연하게! 어떤 일이 와도 젤리처럼 가볍게 튕겨내 버리자~',
      '조급해하지 마. 네 페이스대로 젤리처럼 통통 나아가면 돼!',
      '가끔은 나처럼 바닥에 퍼져서 아무 생각 없이 푹 쉬는 것도 중요해.',
      '네가 생각하는 것보다 넌 훨씬 빛나고 맑게 멋진 사람이야!',
      '오늘 할 일이 많아도 괜찮아. 하나씩 몽글몽글 해결하면 금방 끝나!',
      '여기까지 버텨온 것만으로도 이미 대단해. 토닥토닥!',
      '넘어져도 젤리처럼 다시 탱글하게 일어나면 그만이야. 화이팅!'
    ],
    status: {
      bouncing: '통통 튀는 중',
      walking: '통통 산책 중',
      climbing: '벽 기어오르는 중',
      sleeping: '조용히 낮잠 중',
      idle: '말랑하게 대기 중',
      grabbed: '잡혀서 버둥거리는 중',
      flying: '시원하게 날아가는 중!',
      wallHop: '벽에서 폴짝!',
      wakeUp: '일어났다! 탱글!'
    },
    lines: {
      init: '안녕! 나 잡아서 흔들거나 던져봐~ 탱글!',
      walk: ['통통통~ 산책 중이야!', '어디까지 갈 수 있나 볼까~', '말랑한 산책 타임!'],
      climb: ['벽에 찰싹! 기어올라간다~', '영차영차, 젤리 파워로 벽 타기!', '유리에 찰싹 붙었어!'],
      grab: ['으악! 잡혔다~ 놓아줘어!', '간지러워! 흔들지 마~ 탱글!', '던지면 날아간다?!'],
      poke: ['간지러워~ 탱글!', '헤헤 기분 좋다!', '말랑말랑하지?'],
      sleep: ['Zzz… 연말까지 꿈나라 여행 중…', '말랑… 조용히 충전 중이야…', '졸려… 건들지 마아…'],
      land: ['출렁! 착지 성공~', '탱글! 젤리라서 안 아파!']
    }
  },
  en: {
    langBtnText: 'KR',
    langBtnTitle: '한국어로 전환',
    defaultTitle: (year) => `Until End of ${year}`,
    editDday: 'Edit D-Day',
    weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    formatDate: (now) => `${I18N.en.months[now.getMonth()]} ${now.getDate()} (${I18N.en.weekdays[now.getDay()]})`,
    formatQuoteDate: (now) => `${I18N.en.months[now.getMonth()]} ${now.getDate()}`,
    tabWalk: 'Walk',
    tabClimb: 'Climb',
    tabSleep: 'Nap',
    tabAuto: 'Auto',
    quoteBadge: 'Daily Quote',
    nextQuote: 'Next Quote',
    copyQuote: 'Copy Text',
    appInfo: 'Touch or toss Malrang the Slime! · Click [Edit D-Day] to set your countdown',
    modalTitle: 'D-Day Settings',
    presetLabel: 'Quick Presets',
    labelDdayTitle: 'D-Day Title',
    labelDdayDate: 'Target Date',
    titlePlaceholder: 'e.g. End of 2026, Birthday, Vacation',
    shareBtn: 'Copy Share Link',
    saveBtn: 'Apply',
    presets: {
      p1: { name: '🎆 End of 2026', title: 'Until End of 2026' },
      p2: { name: '🎄 Christmas', title: 'Christmas' },
      p3: { name: '🌅 New Year 2027', title: 'New Year 2027' },
      p4: { name: '🎂 Birthday', title: 'My Birthday' },
      p5: { name: '💖 Anniversary', title: 'Our Anniversary' },
    },
    toastSaved: 'D-Day has been set! ✨',
    toastSelectDate: 'Please select a date!',
    toastLinkCopied: 'Share link copied to clipboard! 🔗',
    toastLinkFailed: 'Failed to copy share link.',
    toastQuoteCopied: 'Daily quote copied! 📋',
    toastQuoteFailed: 'Failed to copy quote.',
    defaultCustomTitle: 'My Special Day',
    quotes: [
      'Stay soft and flexible today! Bounce back from anything like jelly~',
      'No need to rush. Bounce forward at your own gentle pace!',
      'Sometimes it is important to just melt on the floor and rest with zero thoughts.',
      'You are so much brighter, clearer, and more amazing than you think!',
      'Lots to do today? No worries. Take it one soft little bubble at a time!',
      'Just getting this far is already incredible. Proud of you!',
      'Even if you tumble, you will bounce right back up like mochi. You got this!'
    ],
    status: {
      bouncing: 'Bouncing around',
      walking: 'Out for a walk',
      climbing: 'Climbing wall',
      sleeping: 'Sleeping soundly',
      idle: 'Relaxing',
      grabbed: 'Caught! Squirming~',
      flying: 'Flying high in the air!',
      wallHop: 'Wall hop!',
      wakeUp: 'Woke up! Boing!'
    },
    lines: {
      init: 'Hi! Grab and shake or toss me~ Boing!',
      walk: ['Bouncing along on a stroll!', 'Wonder how far I can go~', 'Soft and squishy walk time!'],
      climb: ['Stuck to the wall! Scaling up~', 'Heave-ho! Climbing with jelly power!', 'Suctioned right onto the glass!'],
      grab: ['Whoa! You caught me~ let go!', 'Tickles! Do not shake me~ boing!', 'Throw me and I will fly?!'],
      poke: ['Ticklish~ boing!', 'Hehe, feels good!', 'Squishy and soft, right?'],
      sleep: ['Zzz… dreaming peacefully…', 'Squish… recharging quietly…', 'Sleepy… do not poke me…'],
      land: ['Splat! Landed safe~', 'Boing! I am made of jelly, no pain!']
    }
  }
};

let currentLang = localStorage.getItem('app_lang');
if (!currentLang) {
  const browserLang = (navigator.language || navigator.userLanguage || '').toLowerCase();
  currentLang = browserLang.startsWith('ko') ? 'ko' : 'en';
}

let currentMoodKey = 'bouncing';

// ==========================================
// 1. Dynamic D-Day & Live Clock System
// ==========================================
const urlParams = new URLSearchParams(window.location.search);
const defaultDateStr = `${targetYear}-12-31`;

let customTitle = urlParams.get('title') || localStorage.getItem('dday_title') || I18N[currentLang].defaultTitle(targetYear);
let customDateStr = urlParams.get('date') || localStorage.getItem('dday_date') || defaultDateStr;

let targetDate = new Date(`${customDateStr}T23:59:59.999`);

const elDday = document.getElementById('dday-badge');
const elTargetLabel = document.getElementById('target-label');
const elClockMain = document.getElementById('clock-main');
const elClockDate = document.getElementById('clock-date');

function pad2(n) {
  return String(n).padStart(2, '0');
}

let currentDiffDays = 0;

function updateClockAndDday() {
  const now = new Date();

  if (elTargetLabel) {
    elTargetLabel.textContent = customTitle;
  }

  // 1. Core Hero: D-Day calculation
  const targetMidnight = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate(), 23, 59, 59, 999);
  const nowMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  currentDiffDays = Math.ceil((targetMidnight.getTime() - nowMidnight.getTime()) / (1000 * 60 * 60 * 24)) - 1;

  if (elDday) {
    if (currentDiffDays === 0) {
      elDday.textContent = 'D-DAY!';
    } else if (currentDiffDays > 0) {
      elDday.textContent = `D-${currentDiffDays}`;
    } else {
      elDday.textContent = `D+${Math.abs(currentDiffDays)}`;
    }
  }

  // 2. Sub Clock & Date (HH:MM:SS)
  const hours = pad2(now.getHours());
  const minutes = pad2(now.getMinutes());
  const seconds = pad2(now.getSeconds());

  if (elClockMain) elClockMain.textContent = `${hours}:${minutes}:${seconds}`;
  if (elClockDate) {
    elClockDate.textContent = I18N[currentLang].formatDate(now);
  }
}

updateClockAndDday();
setInterval(updateClockAndDday, 1000);

// ==========================================
// 1b. D-Day Settings Modal & Sharing
// ==========================================
const btnOpenDdayModal = document.getElementById('btn-open-dday-modal');
const btnCloseDdayModal = document.getElementById('btn-close-dday-modal');
const ddayModal = document.getElementById('dday-modal');
const inputDdayTitle = document.getElementById('input-dday-title');
const inputDdayDate = document.getElementById('input-dday-date');
const btnSaveDday = document.getElementById('btn-save-dday');
const btnShareDday = document.getElementById('btn-share-dday');

function openModal() {
  inputDdayTitle.value = customTitle;
  inputDdayDate.value = customDateStr;
  ddayModal.classList.add('show');
}

function closeModal() {
  ddayModal.classList.remove('show');
}

if (btnOpenDdayModal) btnOpenDdayModal.addEventListener('click', openModal);
if (btnCloseDdayModal) btnCloseDdayModal.addEventListener('click', closeModal);

if (ddayModal) {
  ddayModal.addEventListener('click', (e) => {
    if (e.target === ddayModal) closeModal();
  });
}

// Preset Chips
document.querySelectorAll('.preset-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    inputDdayTitle.value = chip.dataset.title;
    inputDdayDate.value = chip.dataset.date;
  });
});

// Save Custom D-Day
if (btnSaveDday) {
  btnSaveDday.addEventListener('click', () => {
    const newTitle = inputDdayTitle.value.trim() || I18N[currentLang].defaultCustomTitle;
    const newDateStr = inputDdayDate.value;

    if (!newDateStr) {
      showToast(I18N[currentLang].toastSelectDate);
      return;
    }

    customTitle = newTitle;
    customDateStr = newDateStr;
    targetDate = new Date(`${newDateStr}T23:59:59.999`);

    localStorage.setItem('dday_title', customTitle);
    localStorage.setItem('dday_date', customDateStr);

    updateClockAndDday();
    closeModal();
    showToast(I18N[currentLang].toastSaved);
    spawnParticle('heart');
  });
}

// Share Link Generation (Supports Mobile Native Share Sheet & Clipboard)
if (btnShareDday) {
  btnShareDday.addEventListener('click', async () => {
    const newTitle = inputDdayTitle.value.trim() || customTitle;
    const newDateStr = inputDdayDate.value || customDateStr;

    const shareUrl = new URL(window.location.origin + window.location.pathname);
    shareUrl.searchParams.set('title', newTitle);
    shareUrl.searchParams.set('date', newDateStr);

    const shareData = {
      title: `${newTitle} | ${currentLang === 'en' ? 'Slime Countdown' : '말랑이 카운트다운'}`,
      text: `${newTitle} 🐾`,
      url: shareUrl.toString()
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (err) {
        if (err.name === 'AbortError') return; // User closed share sheet
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl.toString());
      showToast(I18N[currentLang].toastLinkCopied);
    } catch {
      showToast(I18N[currentLang].toastLinkFailed);
    }
  });
}

// ==========================================
// 2. Daily Uplifting Quotes & Language Switcher
// ==========================================
const elQuoteDate = document.getElementById('quote-date');
const elDailyQuote = document.getElementById('daily-quote');
const elSpeechText = document.getElementById('speech-text');
const btnNextQuote = document.getElementById('btn-next-quote');
const btnCopyQuote = document.getElementById('btn-copy-quote');
const elToast = document.getElementById('toast');
const moodStatus = document.getElementById('mood-status');
const btnLangToggle = document.getElementById('btn-lang-toggle');

function getDayOfYear(date) {
  const start = new Date(date.getFullYear(), 0, 0);
  return Math.floor((date - start) / 86400000);
}

let quoteIdx = getDayOfYear(nowInit) % I18N.ko.quotes.length;

function renderQuote() {
  const today = new Date();
  if (elQuoteDate) elQuoteDate.textContent = I18N[currentLang].formatQuoteDate(today);
  const activeQuotes = I18N[currentLang].quotes;
  if (elDailyQuote) elDailyQuote.textContent = `"${activeQuotes[quoteIdx % activeQuotes.length]}"`;
}

renderQuote();

if (btnNextQuote) {
  btnNextQuote.addEventListener('click', () => {
    const activeQuotes = I18N[currentLang].quotes;
    quoteIdx = (quoteIdx + 1) % activeQuotes.length;
    renderQuote();
  });
}

function showToast(msg) {
  if (!elToast) return;
  elToast.textContent = msg;
  elToast.classList.add('show');
  setTimeout(() => elToast.classList.remove('show'), 2000);
}

if (btnCopyQuote) {
  btnCopyQuote.addEventListener('click', async () => {
    try {
      const activeQuotes = I18N[currentLang].quotes;
      await navigator.clipboard.writeText(activeQuotes[quoteIdx % activeQuotes.length]);
      showToast(I18N[currentLang].toastQuoteCopied);
    } catch {
      showToast(I18N[currentLang].toastQuoteFailed);
    }
  });
}

function setMoodStatus(key) {
  currentMoodKey = key;
  if (moodStatus && I18N[currentLang].status[key]) {
    moodStatus.textContent = I18N[currentLang].status[key];
  }
}

function applyLanguage(lang) {
  currentLang = lang;
  localStorage.setItem('app_lang', lang);
  document.documentElement.lang = lang;

  const dict = I18N[lang];
  const otherLang = lang === 'ko' ? 'en' : 'ko';
  const otherDict = I18N[otherLang];

  // Button indicators
  const elLangIndicator = document.getElementById('lang-indicator');
  if (elLangIndicator) elLangIndicator.textContent = dict.langBtnText;
  if (btnLangToggle) btnLangToggle.title = dict.langBtnTitle;

  // Header & Buttons
  const elTextEditDday = document.getElementById('text-edit-dday');
  if (elTextEditDday) elTextEditDday.textContent = dict.editDday;

  // If customTitle matches default or preset in other language, convert it
  if (customTitle === otherDict.defaultTitle(targetYear)) {
    customTitle = dict.defaultTitle(targetYear);
  } else {
    for (const key of ['p1', 'p2', 'p3', 'p4', 'p5']) {
      if (customTitle === otherDict.presets[key].title) {
        customTitle = dict.presets[key].title;
        break;
      }
    }
  }

  // Action Tabs
  const elTextTabWalk = document.getElementById('text-tab-walk');
  const elTextTabClimb = document.getElementById('text-tab-climb');
  const elTextTabSleep = document.getElementById('text-tab-sleep');
  const elTextTabAuto = document.getElementById('text-tab-auto');
  if (elTextTabWalk) elTextTabWalk.textContent = dict.tabWalk;
  if (elTextTabClimb) elTextTabClimb.textContent = dict.tabClimb;
  if (elTextTabSleep) elTextTabSleep.textContent = dict.tabSleep;
  if (elTextTabAuto) elTextTabAuto.textContent = dict.tabAuto;

  // Quotes card
  const elTextQuoteBadge = document.getElementById('text-quote-badge');
  const elTextNextQuote = document.getElementById('text-next-quote');
  const elTextCopyQuote = document.getElementById('text-copy-quote');
  if (elTextQuoteBadge) elTextQuoteBadge.textContent = dict.quoteBadge;
  if (elTextNextQuote) elTextNextQuote.textContent = dict.nextQuote;
  if (elTextCopyQuote) elTextCopyQuote.textContent = dict.copyQuote;

  // App Footer
  const elTextAppInfo = document.getElementById('text-app-info');
  if (elTextAppInfo) elTextAppInfo.textContent = dict.appInfo;

  // Modal UI
  const elTextModalTitle = document.getElementById('text-modal-title');
  const elTextPresetLabel = document.getElementById('text-preset-label');
  const elTextLabelDdayTitle = document.getElementById('text-label-dday-title');
  const elTextLabelDdayDate = document.getElementById('text-label-dday-date');
  const elInputDdayTitle = document.getElementById('input-dday-title');
  const elTextShareDday = document.getElementById('text-share-dday');
  const elTextSaveDday = document.getElementById('text-save-dday');

  if (elTextModalTitle) elTextModalTitle.textContent = dict.modalTitle;
  if (elTextPresetLabel) elTextPresetLabel.textContent = dict.presetLabel;
  if (elTextLabelDdayTitle) elTextLabelDdayTitle.textContent = dict.labelDdayTitle;
  if (elTextLabelDdayDate) elTextLabelDdayDate.textContent = dict.labelDdayDate;
  if (elInputDdayTitle) elInputDdayTitle.placeholder = dict.titlePlaceholder;
  if (elTextShareDday) elTextShareDday.textContent = dict.shareBtn;
  if (elTextSaveDday) elTextSaveDday.textContent = dict.saveBtn;

  // Update preset buttons data and text
  document.querySelectorAll('.preset-chip').forEach((chip) => {
    const key = chip.dataset.key;
    if (key && dict.presets[key]) {
      chip.textContent = dict.presets[key].name;
      chip.dataset.title = dict.presets[key].title;
    }
  });

  // Re-render D-Day, Clock, Mood Status, and Daily Quote
  updateClockAndDday();
  renderQuote();
  setMoodStatus(currentMoodKey);
  if (elSpeechText) elSpeechText.textContent = dict.lines.init;
}

if (btnLangToggle) {
  btnLangToggle.addEventListener('click', () => {
    const nextLang = currentLang === 'ko' ? 'en' : 'ko';
    applyLanguage(nextLang);
    showToast(nextLang === 'en' ? 'Switched to English 🇺🇸' : '한국어로 변경되었습니다 🇰🇷');
    spawnParticle('star');
  });
}

// Initialize active language
applyLanguage(currentLang);

// ==========================================
// 3. Three.js 3D Translucent Glossy Slime
// ==========================================
const stageCard = document.getElementById('stage-card');
const canvas = document.getElementById('slime-canvas');
const particlesBox = document.getElementById('particles');

const btnWalk = document.getElementById('btn-walk');
const btnClimb = document.getElementById('btn-climb');
const btnSleep = document.getElementById('btn-sleep');
const btnAuto = document.getElementById('btn-auto');

const renderer = new THREE.WebGLRenderer({
  canvas,
  alpha: true,
  antialias: true,
  preserveDrawingBuffer: true,
  powerPreference: 'high-performance'
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearAlpha(0);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50);
camera.position.set(0, 0.25, 8.2);

// Procedural Studio Softbox Environment for Crisp Glossy Reflections
const pmrem = new THREE.PMREMGenerator(renderer);
const envScene = new THREE.Scene();
envScene.background = new THREE.Color(0xebf9f5);

const softboxMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
const topBox = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), softboxMat);
topBox.position.set(0, 6, 2);
topBox.rotation.x = Math.PI / 2.2;
envScene.add(topBox);

const leftBox = new THREE.Mesh(
  new THREE.PlaneGeometry(6, 8),
  new THREE.MeshBasicMaterial({ color: 0xd8fff6 })
);
leftBox.position.set(-6, 2, 3);
leftBox.lookAt(0, 0, 0);
envScene.add(leftBox);

const rightBox = new THREE.Mesh(
  new THREE.PlaneGeometry(5, 6),
  new THREE.MeshBasicMaterial({ color: 0xffeef4 })
);
rightBox.position.set(6, 1, 2);
rightBox.lookAt(0, 0, 0);
envScene.add(rightBox);

scene.environment = pmrem.fromScene(envScene, 0.04).texture;
pmrem.dispose();

// Studio Lights
const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
scene.add(ambientLight);

const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
keyLight.position.set(3.5, 5.5, 5);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0xa8fff0, 1.4);
rimLight.position.set(-4, 2, -3);
scene.add(rimLight);

const bottomBounce = new THREE.PointLight(0xffd6e0, 0.7, 12);
bottomBounce.position.set(0, -3, 2);
scene.add(bottomBounce);

// Slime Root Group
const slimeGroup = new THREE.Group();
scene.add(slimeGroup);

// 3a. Sculpted Droplet/Dome Slime Geometry (Chubby & Cute)
const bodyGeo = new THREE.SphereGeometry(1.08, 64, 48);
const posAttr = bodyGeo.attributes.position;
for (let i = 0; i < posAttr.count; i++) {
  let x = posAttr.getX(i);
  let y = posAttr.getY(i);
  let z = posAttr.getZ(i);

  if (y > 0) {
    const t = y / 1.08;
    const taper = 1 - 0.12 * t * t;
    x *= taper;
    z *= taper;
  } else {
    const t = -y / 1.08;
    const spread = 1 + 0.18 * Math.sin(t * Math.PI * 0.6);
    x *= spread;
    z *= spread;
    y *= 0.82;
  }
  posAttr.setXYZ(i, x, y, z);
}
bodyGeo.computeVertexNormals();

// Phase 1: Vertex Shader Touch Indentation & Jelly Ripple + Fresnel Rim Uniforms
const jellyUniforms = {
  uTouchPos: { value: [new THREE.Vector3(0, 0, 1.1), new THREE.Vector3(0, 0, 1.1), new THREE.Vector3(0, 0, 1.1)] },
  uTouchPower: { value: [0.0, 0.0, 0.0] },
  uTime: { value: 0.0 },
  uRimColor: { value: new THREE.Color(0x00bfa5) }
};
const touchVelocity = [0.0, 0.0, 0.0];
const touchTargetPower = [0.0, 0.0, 0.0];

// Vibrant Glossy Candy Jelly Slime Material (with 4 Base Texture Presets + Touch & Fresnel Rim Shader)
const jellyMat = new THREE.MeshPhysicalMaterial({
  color: 0x1ee3b3,
  emissive: 0x0b9e7a,
  emissiveIntensity: 0.42,
  transparent: true,
  opacity: 0.90,
  roughness: 0.04,
  metalness: 0.0,
  clearcoat: 1.0,
  clearcoatRoughness: 0.04,
  ior: 1.48,
  sheen: 0.85,
  sheenColor: new THREE.Color(0xffffff),
  sheenRoughness: 0.12,
  depthWrite: false
});

jellyMat.onBeforeCompile = (shader) => {
  shader.uniforms.uTouchPos = jellyUniforms.uTouchPos;
  shader.uniforms.uTouchPower = jellyUniforms.uTouchPower;
  shader.uniforms.uTime = jellyUniforms.uTime;
  shader.uniforms.uRimColor = jellyUniforms.uRimColor;

  shader.vertexShader = `
    uniform vec3 uTouchPos[3];
    uniform float uTouchPower[3];
    uniform float uTime;
  ` + shader.vertexShader;

  shader.vertexShader = shader.vertexShader.replace(
    '#include <begin_vertex>',
    `
    #include <begin_vertex>
    for (int i = 0; i < 3; i++) {
      float pwr = uTouchPower[i];
      if (pwr > 0.001) {
        float d = distance(transformed, uTouchPos[i]);
        float indent = exp(-d * d * 4.2) * pwr;
        transformed -= normalize(transformed + vec3(0.0001)) * indent * 0.34;
        float ripple = sin(d * 14.0 - uTime * 16.0) * exp(-d * 3.2) * pwr * 0.045;
        transformed += normal * ripple;
      }
    }
    float microWave = sin(transformed.x * 5.0 + uTime * 3.8) * cos(transformed.y * 5.0 + uTime * 3.2) * 0.008;
    transformed += normal * microWave;
    `
  );

  // Add rich Fresnel glass-drop contour & glowing rim in Fragment Shader so slime pops vividly against any background
  shader.fragmentShader = `
    uniform vec3 uRimColor;
  ` + shader.fragmentShader;

  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <dithering_fragment>',
    `
    #include <dithering_fragment>
    vec3 viewDir = normalize(vViewPosition);
    float fresnel = pow(1.0 - abs(dot(normal, viewDir)), 2.1);
    gl_FragColor.rgb = mix(gl_FragColor.rgb, uRimColor, fresnel * 0.58);
    gl_FragColor.rgb += vec3(1.0, 1.0, 1.0) * pow(fresnel, 3.8) * 0.48;
    gl_FragColor.a = clamp(gl_FragColor.a + fresnel * 0.28, 0.0, 1.0);
    `
  );
};

const slimeBody = new THREE.Mesh(bodyGeo, jellyMat);
slimeBody.renderOrder = 2;
slimeGroup.add(slimeBody);

// ==========================================
// Phase 1: 3D Inner Parts (Procedural Star, Heart, Marble, Pearl, Cube, Lemon, Clover, Crown)
// Rolling inside slime with physics & collision clinks
// ==========================================
const innerPartsGroup = new THREE.Group();
slimeGroup.add(innerPartsGroup);

function buildPartGeometry(type) {
  if (type === 'star') {
    const shape = new THREE.Shape();
    const outer = 0.14;
    const inner = 0.068;
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.045, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 2 });
    geo.center();
    return geo;
  }
  if (type === 'heart') {
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.10);
    shape.bezierCurveTo(0.12, -0.02, 0.16, 0.10, 0.07, 0.13);
    shape.bezierCurveTo(0.02, 0.14, 0, 0.08, 0, 0.06);
    shape.bezierCurveTo(0, 0.08, -0.02, 0.14, -0.07, 0.13);
    shape.bezierCurveTo(-0.16, 0.10, -0.12, -0.02, 0, -0.10);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.045, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 2 });
    geo.center();
    return geo;
  }
  if (type === 'cube') {
    return new THREE.BoxGeometry(0.17, 0.17, 0.17);
  }
  if (type === 'lemon') {
    return new THREE.CylinderGeometry(0.13, 0.13, 0.045, 16);
  }
  if (type === 'clover') {
    return new THREE.TorusKnotGeometry(0.08, 0.032, 36, 8, 2, 3);
  }
  if (type === 'crown') {
    return new THREE.OctahedronGeometry(0.135, 0);
  }
  if (type === 'marble') {
    return new THREE.SphereGeometry(0.13, 20, 16);
  }
  // pearl default
  return new THREE.SphereGeometry(0.11, 18, 14);
}

const partGeoCache = {};
const partMatCache = {};

function getPartMesh(type) {
  if (!partGeoCache[type]) {
    partGeoCache[type] = buildPartGeometry(type);
  }
  if (!partMatCache[type]) {
    const info = SLIME_PARTS.find((p) => p.id === type) || SLIME_PARTS[0];
    const isMarble = type === 'marble';
    partMatCache[type] = new THREE.MeshPhysicalMaterial({
      color: info.color,
      roughness: isMarble ? 0.05 : 0.22,
      metalness: type === 'crown' ? 0.45 : 0.05,
      clearcoat: 1.0,
      transparent: isMarble,
      opacity: isMarble ? 0.82 : 1.0
    });
  }
  const mesh = new THREE.Mesh(partGeoCache[type], partMatCache[type]);
  mesh.renderOrder = 1;
  return mesh;
}

let activePartPhysics = [];

function rebuildInnerParts(partTypes = [], baseType = 'clear') {
  while (innerPartsGroup.children.length > 0) {
    innerPartsGroup.remove(innerPartsGroup.children[0]);
  }
  activePartPhysics = [];

  const list = partTypes.length > 0 ? partTypes : ['star', 'heart', 'pearl'];
  // Crunchy base multiplies part density for rich crunchy visual
  const multiplier = baseType === 'crunchy' ? 4 : 2;
  const expanded = [];
  for (let m = 0; m < multiplier; m++) {
    expanded.push(...list);
  }

  expanded.slice(0, 16).forEach((type, idx) => {
    const mesh = getPartMesh(type);
    const angle = (idx / expanded.length) * Math.PI * 2;
    const r = 0.22 + (idx % 3) * 0.16;
    const p = new THREE.Vector3(
      Math.cos(angle) * r,
      (Math.random() - 0.5) * 0.45,
      Math.sin(angle) * r * 0.65 - 0.1
    );
    const v = new THREE.Vector3(
      (Math.random() - 0.5) * 0.8,
      (Math.random() - 0.5) * 0.8,
      (Math.random() - 0.5) * 0.8
    );
    mesh.position.copy(p);
    mesh.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    innerPartsGroup.add(mesh);
    activePartPhysics.push({ mesh, p, v, type });
  });
}

function applySlimeAppearance(baseId, colorHex, partsList) {
  const col = new THREE.Color(colorHex || '#3af0c6');
  const hsl = { h: 0, s: 0, l: 0 };
  col.getHSL(hsl);
  // Boost saturation and deepen rim color so slime outline is ultra-crisp & vivid
  const vividCol = new THREE.Color().setHSL(hsl.h, Math.min(1, hsl.s * 1.15), Math.max(0.38, hsl.l * 0.92));
  const deepRimCol = new THREE.Color().setHSL(hsl.h, Math.min(1, hsl.s * 1.25), Math.max(0.22, hsl.l * 0.55));

  jellyMat.color.copy(vividCol);
  jellyMat.emissive.copy(vividCol).multiplyScalar(0.45);
  jellyUniforms.uRimColor.value.copy(deepRimCol);

  if (baseId === 'clear') {
    jellyMat.opacity = 0.84;
    jellyMat.roughness = 0.03;
    jellyMat.clearcoat = 1.0;
    jellyMat.sheen = 0.45;
    jellyMat.depthWrite = false;
  } else if (baseId === 'butter') {
    jellyMat.opacity = 0.97;
    jellyMat.roughness = 0.45;
    jellyMat.clearcoat = 0.35;
    jellyMat.sheen = 1.0;
    jellyMat.depthWrite = true;
  } else if (baseId === 'crunchy') {
    jellyMat.opacity = 0.86;
    jellyMat.roughness = 0.25;
    jellyMat.clearcoat = 0.95;
    jellyMat.sheen = 0.6;
    jellyMat.depthWrite = false;
  } else {
    // glossy
    jellyMat.opacity = 0.92;
    jellyMat.roughness = 0.04;
    jellyMat.clearcoat = 1.0;
    jellyMat.sheen = 0.85;
    jellyMat.depthWrite = false;
  }
  jellyMat.needsUpdate = true;
  rebuildInnerParts(partsList, baseId);
}

// Pure Chubby Mochi Slime (No protruding side stumps)
const armL = new THREE.Group();
const armR = new THREE.Group();

// ==========================================
// 3b. Ultimate Kawaii Glass-Drop Mascot Eyes System
// (Warm, Loving Gaze, Pure Candy-Drop Depth & Golden Chibi Proportions)
// ==========================================
function createChiikawaEyeTexture(side, state = 'normal') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const cx = 256;
  const cy = 256;
  const rx = 128; // Charming, perfectly proportioned oval
  const ry = 154; // Friendly, warm vertical height

  if (state === 'normal') {
    // 1. Soft Ambient Depth Glow behind eye
    const shadowGrad = ctx.createRadialGradient(cx, cy, rx * 0.8, cx, cy, rx * 1.12);
    shadowGrad.addColorStop(0, 'rgba(0, 20, 15, 0.35)');
    shadowGrad.addColorStop(1, 'rgba(0, 20, 15, 0)');
    ctx.fillStyle = shadowGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 1.12, ry * 1.12, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Base Eyeball (Deep Rich Cocoa-Forest Tone: Warm, Not flat black!)
    const eyeGrad = ctx.createLinearGradient(cx, cy - ry, cx, cy + ry);
    eyeGrad.addColorStop(0, '#0c1613');     // Velvety charcoal top
    eyeGrad.addColorStop(0.55, '#12241e');  // Rich forest tone
    eyeGrad.addColorStop(0.85, '#1c4236');  // Glowing jade depth
    eyeGrad.addColorStop(1, '#285e4e');     // Warm luminous bottom
    ctx.fillStyle = eyeGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // 3. Lower Luminous Mint Reflection (Glass-drop "물광" glow)
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.95, ry * 0.95, 0, 0, Math.PI * 2);
    ctx.clip();

    const crescentGrad = ctx.createRadialGradient(cx, cy + ry * 0.55, 10, cx, cy + ry * 0.5, rx * 0.9);
    crescentGrad.addColorStop(0, 'rgba(120, 255, 225, 0.58)');
    crescentGrad.addColorStop(0.48, 'rgba(65, 215, 180, 0.32)');
    crescentGrad.addColorStop(1, 'rgba(20, 70, 55, 0)');
    ctx.fillStyle = crescentGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy + ry * 0.42, rx * 0.88, ry * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 4. Primary Specular Highlight (Crisp, Tilted Glossy Oval at 10:30)
    ctx.save();
    const hlX = cx - 34;
    const hlY = cy - 38;

    // Soft outer bloom
    const bloomGrad = ctx.createRadialGradient(hlX, hlY, 12, hlX, hlY, 54);
    bloomGrad.addColorStop(0, 'rgba(255, 255, 255, 0.45)');
    bloomGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = bloomGrad;
    ctx.beginPath();
    ctx.ellipse(hlX, hlY, 50, 58, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // Crisp Pure White Specular Oval
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(hlX, hlY, 38, 48, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 5. Secondary Specular Highlight (Bottom-right sparkling star drop)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx + 36, cy + 42, 20, 0, Math.PI * 2);
    ctx.fill();

    // 6. Tertiary Pinpoint Twinkle
    ctx.beginPath();
    ctx.arc(cx + 46, cy - 4, 10, 0, Math.PI * 2);
    ctx.fill();

    // 7. Smooth, Delicate Upper Eyelid Framing (Soft & Natural)
    ctx.strokeStyle = '#081411';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy, rx * 1.01, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();

  } else if (state === 'happy') {
    // Happy Laughing/Sleeping Eye (Sweet curved smile arc ^ ^)
    ctx.strokeStyle = '#0c1613';
    ctx.lineCap = 'round';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.arc(cx, cy + 32, rx * 0.84, Math.PI * 1.25, Math.PI * 1.75);
    ctx.stroke();

  } else if (state === 'grabbed') {
    // Playful Squeezed Anime Eye (> <)
    ctx.strokeStyle = '#0c1613';
    ctx.lineCap = 'round';
    ctx.lineWidth = 24;
    const sign = side > 0 ? 1 : -1;
    ctx.beginPath();
    ctx.moveTo(cx - sign * 60, cy - 50);
    ctx.lineTo(cx + sign * 60, cy);
    ctx.lineTo(cx - sign * 60, cy + 50);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Soft Diffused Peach-Coral Blush (Seamless cloud-like mochi blush)
function createBlushTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 115);
  grad.addColorStop(0, 'rgba(255, 110, 150, 0.72)');
  grad.addColorStop(0.45, 'rgba(255, 125, 165, 0.42)');
  grad.addColorStop(0.82, 'rgba(255, 145, 180, 0.10)');
  grad.addColorStop(1, 'rgba(255, 145, 180, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(128, 128, 115, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Sweet Rounded Open Smile Mouth
function createMouthTexture(state = 'smile') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const cx = 128;
  const cy = 114;

  if (state === 'grabbed') {
    // Playful small surprise 'o' mouth
    ctx.fillStyle = '#221118';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 10, 20, 26, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#ff5482';
    ctx.beginPath();
    ctx.arc(cx, cy + 24, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = '#0c1613';
    ctx.lineWidth = 5.5;
    ctx.stroke();
  } else {
    // Sweet, charming rounded open smile with soft pink tongue
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - 38, cy - 6);
    ctx.quadraticCurveTo(cx, cy + 44, cx + 38, cy - 6);
    ctx.quadraticCurveTo(cx, cy + 2, cx - 38, cy - 6);
    ctx.closePath();
    ctx.fillStyle = '#1e1017';
    ctx.fill();

    // Sweet pink tongue
    ctx.save();
    ctx.clip();
    ctx.beginPath();
    ctx.arc(cx, cy + 30, 24, 0, Math.PI * 2);
    ctx.fillStyle = '#ff527f';
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = '#0c1613';
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Pre-create textures
const eyeTexL_normal = createChiikawaEyeTexture(-1, 'normal');
const eyeTexR_normal = createChiikawaEyeTexture(1, 'normal');
const eyeTexL_happy = createChiikawaEyeTexture(-1, 'happy');
const eyeTexR_happy = createChiikawaEyeTexture(1, 'happy');
const eyeTexL_grabbed = createChiikawaEyeTexture(-1, 'grabbed');
const eyeTexR_grabbed = createChiikawaEyeTexture(1, 'grabbed');

const blushTex = createBlushTexture();
const mouthTex_smile = createMouthTexture('smile');
const mouthTex_grabbed = createMouthTexture('grabbed');

// Face Group Assembly - Perfectly Proportioned Golden Ratio Chibi Face!
const faceGroup = new THREE.Group();
faceGroup.position.set(0, 0.05, 1.05);
slimeGroup.add(faceGroup);

// Eye Meshes (Sweet, Natural Scale & Focused Loving Gaze!)
const eyeGeo = new THREE.PlaneGeometry(0.44, 0.48);
const eyeMatL = new THREE.MeshBasicMaterial({
  map: eyeTexL_normal,
  transparent: true,
  depthTest: false,
  depthWrite: false
});
const eyeMatR = new THREE.MeshBasicMaterial({
  map: eyeTexR_normal,
  transparent: true,
  depthTest: false,
  depthWrite: false
});

const eyeMeshL = new THREE.Mesh(eyeGeo, eyeMatL);
eyeMeshL.position.set(-0.30, 0.07, 0.02);
eyeMeshL.rotation.y = -0.15;
eyeMeshL.rotation.z = -0.03;
eyeMeshL.renderOrder = 99;

const eyeMeshR = new THREE.Mesh(eyeGeo, eyeMatR);
eyeMeshR.position.set(0.30, 0.07, 0.02);
eyeMeshR.rotation.y = 0.15;
eyeMeshR.rotation.z = 0.03;
eyeMeshR.renderOrder = 99;

faceGroup.add(eyeMeshL, eyeMeshR);

// Soft Peach Blush Meshes
const blushGeo = new THREE.PlaneGeometry(0.34, 0.34);
const blushMat = new THREE.MeshBasicMaterial({
  map: blushTex,
  transparent: true,
  depthTest: false,
  depthWrite: false,
  opacity: 0.88
});

const blushMeshL = new THREE.Mesh(blushGeo, blushMat);
blushMeshL.position.set(-0.42, -0.07, 0.015);
blushMeshL.rotation.y = -0.20;
blushMeshL.renderOrder = 98;

const blushMeshR = new THREE.Mesh(blushGeo, blushMat);
blushMeshR.position.set(0.42, -0.07, 0.015);
blushMeshR.rotation.y = 0.20;
blushMeshR.renderOrder = 98;

faceGroup.add(blushMeshL, blushMeshR);

// Sweet Chibi Open Smile Mouth Mesh
const mouthGeo = new THREE.PlaneGeometry(0.28, 0.28);
const mouthMat = new THREE.MeshBasicMaterial({
  map: mouthTex_smile,
  transparent: true,
  depthTest: false,
  depthWrite: false
});
const mouthMesh = new THREE.Mesh(mouthGeo, mouthMat);
mouthMesh.position.set(0, -0.055, 0.025);
mouthMesh.renderOrder = 99;
faceGroup.add(mouthMesh);

// Ground Shadow (scales with height)
const shadowMesh = new THREE.Mesh(
  new THREE.CircleGeometry(0.72, 32),
  new THREE.MeshBasicMaterial({ color: 0x24302d, transparent: true, opacity: 0.12 })
);
shadowMesh.rotation.x = -Math.PI / 2;
scene.add(shadowMesh);

// ==========================================
// 4. Shimeji Physics & 5+1 Behaviors
// ==========================================
let bounds = { halfW: 2.6, floorY: -1.15, ceilY: 1.5 };

function handleResize() {
  const w = stageCard.clientWidth;
  const h = stageCard.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();

  const vFov = THREE.MathUtils.degToRad(camera.fov);
  const visibleH = 2 * Math.tan(vFov / 2) * camera.position.z;
  const visibleW = visibleH * camera.aspect;

  bounds.halfW = visibleW / 2 - 1.15;
  bounds.floorY = -visibleH / 2 + 1.95;
  bounds.ceilY = visibleH / 2 - 0.95;

  const studioPedestal = document.querySelector('.studio-pedestal');
  if (studioPedestal) {
    const shadowPx = (1.53 / visibleH) * h;
    studioPedestal.style.bottom = `${Math.round(shadowPx)}px`;
  }
}

handleResize();
window.addEventListener('resize', handleResize);

const state = {
  mode: 'auto',     // 'auto' | 'walk' | 'climb' | 'sleep'
  action: 'idle',   // 'idle' | 'walk' | 'climb' | 'fall' | 'grabbed' | 'sleep'
  x: 0,
  y: bounds.floorY,
  vx: 0,
  vy: 0,
  rotY: 0,
  targetRotY: 0,
  rotZ: 0,
  sx: 1,
  sy: 1,
  sz: 1,
  vsx: 0,
  vsy: 0,
  climbSide: 1,
  actionTimer: 2.0,
  blinkTimer: 2.5,
  isBlinking: false,
  zzzCooldown: 0
};

function setSpeech(text) {
  if (elSpeechText) elSpeechText.textContent = text;
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function spawnParticle(type = 'bubble', isZzz = false) {
  if (!particlesBox) return;
  const span = document.createElement('span');

  if (isZzz || type === 'zzz' || type === 'Zzz') {
    span.className = 'particle zzz';
    span.textContent = 'Zzz';
  } else if (type === 'heart' || type === '💖') {
    span.className = 'particle pastel-heart';
    span.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`;
  } else if (type === 'star' || type === '✨') {
    span.className = 'particle pastel-star';
    span.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor" width="19" height="19"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>`;
  } else {
    // Soft pastel jelly shimmer bubble
    span.className = 'particle pastel-bubble';
  }

  const xPct = 50 + (state.x / Math.max(1, bounds.halfW)) * 32;
  const yPct = 55 - ((state.y - bounds.floorY) / 3) * 30;
  span.style.left = `${Math.max(12, Math.min(88, xPct + (Math.random() * 16 - 8)))}%`;
  span.style.top = `${Math.max(15, Math.min(75, yPct))}%`;
  particlesBox.appendChild(span);
  setTimeout(() => span.remove(), 1500);
}

function setFace(modeName) {
  if (modeName === 'closed') {
    eyeMeshL.material.map = eyeTexL_happy;
    eyeMeshR.material.map = eyeTexR_happy;
    mouthMesh.material.map = mouthTex_smile;
  } else if (modeName === 'grabbed') {
    eyeMeshL.material.map = eyeTexL_grabbed;
    eyeMeshR.material.map = eyeTexR_grabbed;
    mouthMesh.material.map = mouthTex_grabbed;
  } else {
    eyeMeshL.material.map = eyeTexL_normal;
    eyeMeshR.material.map = eyeTexR_normal;
    mouthMesh.material.map = mouthTex_smile;
  }
}

function applySquash(syTarget) {
  const inv = 1 / Math.sqrt(Math.max(0.4, syTarget));
  state.sy = syTarget;
  state.sx = inv;
  state.sz = inv;
}

function startWalk() {
  state.action = 'walk';
  state.actionTimer = 2.5 + Math.random() * 2.5;
  const dir = state.x > bounds.halfW * 0.5 ? -1 : state.x < -bounds.halfW * 0.5 ? 1 : Math.random() < 0.5 ? -1 : 1;
  state.vx = dir * (1.35 + Math.random() * 0.6);
  state.targetRotY = dir > 0 ? 0.32 : -0.32;
  setMoodStatus('walking');
  if (Math.random() < 0.55) setSpeech(pick(I18N[currentLang].lines.walk));
}

function startClimb() {
  state.action = 'climb';
  state.climbSide = state.x >= 0 ? 1 : -1;
  state.actionTimer = 5.0;
  setMoodStatus('climbing');
  setSpeech(pick(I18N[currentLang].lines.climb));
}

function startSleep() {
  state.action = 'sleep';
  state.vx = 0;
  state.vy = 0;
  state.targetRotY = 0;
  if (stageCard) stageCard.classList.add('is-sleeping');
  setMoodStatus('sleeping');
  setSpeech(pick(I18N[currentLang].lines.sleep));
}

function wakeFromSleep() {
  if (stageCard) stageCard.classList.remove('is-sleeping');
}

function updateButtons() {
  if (btnWalk) btnWalk.classList.toggle('active', state.mode === 'walk');
  if (btnClimb) btnClimb.classList.toggle('active', state.mode === 'climb');
  if (btnSleep) btnSleep.classList.toggle('active', state.mode === 'sleep');
  if (btnAuto) btnAuto.classList.toggle('active', state.mode === 'auto');
}

if (btnWalk) {
  btnWalk.addEventListener('click', () => {
    state.mode = 'walk';
    wakeFromSleep();
    updateButtons();
    startWalk();
  });
}

if (btnClimb) {
  btnClimb.addEventListener('click', () => {
    state.mode = 'climb';
    wakeFromSleep();
    updateButtons();
    startClimb();
  });
}

if (btnSleep) {
  btnSleep.addEventListener('click', () => {
    state.mode = 'sleep';
    updateButtons();
    startSleep();
  });
}

if (btnAuto) {
  btnAuto.addEventListener('click', () => {
    state.mode = 'auto';
    wakeFromSleep();
    updateButtons();
    state.action = 'idle';
    state.actionTimer = 1.2;
    if (moodStatus) moodStatus.textContent = '말랑하게 대기 중';
  });
}

// ==========================================
// 5. Pointer Grab, Vertex Indent, ASMR & Emotional Detox Dissolve
// ==========================================
let saveState = loadSave();
asmrAudio.setSoundOn(saveState.soundOn);
applySlimeAppearance(saveState.currentBase, saveState.currentColor, saveState.currentParts);

const soundIcon = document.getElementById('sound-icon');
const btnSoundToggle = document.getElementById('btn-sound-toggle');
function syncSoundIcon() {
  if (soundIcon) soundIcon.textContent = saveState.soundOn ? '🔊' : '🔇';
}
syncSoundIcon();

if (btnSoundToggle) {
  btnSoundToggle.addEventListener('click', () => {
    saveState = updateSave((s) => {
      s.soundOn = !s.soundOn;
      return s;
    });
    asmrAudio.init();
    asmrAudio.setSoundOn(saveState.soundOn);
    syncSoundIcon();
    showToast(saveState.soundOn ? 'ASMR 사운드가 켜졌어요 🔊' : 'ASMR 사운드가 꺼졌어요 🔇');
  });
}

const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();
let isDragging = false;
let dragOffset = new THREE.Vector2();
let prevPointerWorld = new THREE.Vector2();
let pointerVel = new THREE.Vector2();
let activeTouchLocal = new THREE.Vector3();

// Phase 3: Emotional Detox State (Memory only — never saved to localStorage or server)
let isDetoxActive = false;
let currentDetoxRawText = '';
let detoxCharElements = [];
const elDetoxOverlay = document.getElementById('detox-overlay');
const elDetoxCharsWrap = document.getElementById('detox-chars-wrap');

function clientToWorld(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  const vec = new THREE.Vector3(pointerNDC.x, pointerNDC.y, 0.5).unproject(camera);
  const dir = vec.sub(camera.position).normalize();
  const dist = -camera.position.z / dir.z;
  return camera.position.clone().add(dir.multiplyScalar(dist));
}

function triggerDetoxMeltNear(clientX, clientY) {
  if (!isDetoxActive || detoxCharElements.length === 0) return;
  let remaining = 0;

  detoxCharElements.forEach((item) => {
    if (item.melted) return;
    const rect = item.el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dist = Math.hypot(clientX - cx, clientY - cy);

    if (dist < 105) {
      item.melted = true;
      const delay = Math.min(450, Math.round((dist / 105) * 420));
      setTimeout(() => {
        item.el.classList.add('dissolving');
        asmrAudio.playPartClink(1.15);
      }, delay);
    } else {
      remaining++;
    }
  });

  if (remaining === 0 && detoxCharElements.every((c) => c.melted)) {
    isDetoxActive = false;
    setTimeout(() => {
      if (elDetoxOverlay) elDetoxOverlay.classList.remove('active');
      showToast('속마음이 말랑이 속으로 사르르 스며들었어요 ✨');
      setSpeech('내가 나쁜 기분 다 꿀꺽 삼켰어! 이제 개운하지? 🫧');
      asmrAudio.playUnlockChime();
      openCardResultModal({
        mode: 'detox',
        detoxText: currentDetoxRawText
      });
      currentDetoxRawText = '';
    }, 850);
  }
}

canvas.addEventListener('pointerdown', (e) => {
  asmrAudio.init();
  const rect = canvas.getBoundingClientRect();
  pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointerNDC, camera);

  const hits = raycaster.intersectObject(slimeBody, false);
  const worldPt = clientToWorld(e.clientX, e.clientY);
  const nearSlime = Math.hypot(worldPt.x - state.x, worldPt.y - state.y) < 1.15;

  if (hits.length > 0 || nearSlime) {
    isDragging = true;
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('grabbing');
    wakeFromSleep();
    state.action = 'grabbed';
    state.vx = 0;
    state.vy = 0;
    dragOffset.set(state.x - worldPt.x, state.y - worldPt.y);
    prevPointerWorld.set(worldPt.x, worldPt.y);
    pointerVel.set(0, 0);
    applySquash(1.25);
    setMoodStatus('grabbed');
    setSpeech(pick(I18N[currentLang].lines.grab));
    spawnParticle('bubble');

    // Vertex shader local touch indentation
    if (hits.length > 0) {
      activeTouchLocal.copy(hits[0].point);
      slimeBody.worldToLocal(activeTouchLocal);
    } else {
      activeTouchLocal.set(0, 0.1, 1.0);
    }
    jellyUniforms.uTouchPos.value[0].copy(activeTouchLocal);
    touchTargetPower[0] = 1.0;

    // ASMR Press sound & Crunch sound
    asmrAudio.playPress(0.75);
    if (saveState.currentBase === 'crunchy') {
      asmrAudio.playCrunch();
    }

    // Push inner parts outward from touch point
    activePartPhysics.forEach((pt) => {
      const diff = pt.p.clone().sub(activeTouchLocal);
      const d = Math.max(0.12, diff.length());
      pt.v.add(diff.normalize().multiplyScalar(1.35 / d));
    });

    triggerDetoxMeltNear(e.clientX, e.clientY);
    if (navigator.vibrate) navigator.vibrate(25);
  }
});

canvas.addEventListener('pointermove', (e) => {
  if (!isDragging) return;
  const worldPt = clientToWorld(e.clientX, e.clientY);

  // If detox is active, keep slime centered while rubbing letters off
  const moveFactor = isDetoxActive ? 0.18 : 1.0;
  const nx = THREE.MathUtils.clamp((worldPt.x + dragOffset.x) * moveFactor, -bounds.halfW, bounds.halfW);
  const ny = THREE.MathUtils.clamp(
    isDetoxActive ? bounds.floorY + 0.15 : worldPt.y + dragOffset.y,
    bounds.floorY,
    bounds.ceilY
  );

  const speedX = (worldPt.x - prevPointerWorld.x) * 35;
  const speedY = (worldPt.y - prevPointerWorld.y) * 35;
  pointerVel.set(speedX, speedY);
  prevPointerWorld.set(worldPt.x, worldPt.y);

  state.x = nx;
  state.y = ny;
  state.rotZ = THREE.MathUtils.clamp(-pointerVel.x * 0.04, -0.45, 0.45);

  // Update vertex indentation point
  const rect = canvas.getBoundingClientRect();
  pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointerNDC, camera);
  const hits = raycaster.intersectObject(slimeBody, false);
  if (hits.length > 0) {
    activeTouchLocal.copy(hits[0].point);
    slimeBody.worldToLocal(activeTouchLocal);
    jellyUniforms.uTouchPos.value[0].lerp(activeTouchLocal, 0.45);
    touchTargetPower[0] = 1.05;
  }

  const speed = pointerVel.length();
  asmrAudio.updateStretch(Math.min(1, speed / 22));
  if (saveState.currentBase === 'crunchy' && speed > 3.5 && Math.random() < 0.45) {
    asmrAudio.playCrunch();
  }

  if (speed > 8) {
    state.sy = THREE.MathUtils.clamp(1.15 + speed * 0.025, 0.8, 1.48);
    state.sx = 1 / Math.sqrt(state.sy);
    if (Math.random() < 0.15) spawnParticle('bubble');
  }

  triggerDetoxMeltNear(e.clientX, e.clientY);
});

function releaseSlime(e) {
  if (!isDragging) return;
  isDragging = false;
  touchTargetPower[0] = 0.0;
  asmrAudio.stopStretch();

  canvas.classList.remove('grabbing');
  if (e && canvas.hasPointerCapture(e.pointerId)) {
    canvas.releasePointerCapture(e.pointerId);
  }

  const speed = pointerVel.length();
  if (speed < 1.5 || isDetoxActive) {
    state.action = 'idle';
    applySquash(0.68);
    asmrAudio.playPress(0.45);
    spawnParticle('heart');
    setTimeout(() => spawnParticle('star'), 80);
    setTimeout(() => spawnParticle('bubble'), 160);
    setSpeech(pick(['간지러워~ 탱글!', '헤헤 기분 좋다!', '말랑말랑하지?']));
    if (navigator.vibrate) navigator.vibrate([15, 10, 20]);
  } else {
    state.action = 'fall';
    state.vx = THREE.MathUtils.clamp(pointerVel.x, -7.5, 7.5);
    state.vy = THREE.MathUtils.clamp(pointerVel.y, -5, 8.5);
    if (moodStatus) moodStatus.textContent = '시원하게 날아가는 중!';
    if (navigator.vibrate) navigator.vibrate(30);
  }
}

canvas.addEventListener('pointerup', releaseSlime);
canvas.addEventListener('pointercancel', releaseSlime);

// ==========================================
// 6. Main Animation Loop
// ==========================================
let lastTime = performance.now();

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  const t = now * 0.001;

  // Blinking logic
  state.blinkTimer -= dt;
  if (state.blinkTimer <= 0) {
    if (!state.isBlinking) {
      state.isBlinking = true;
      state.blinkTimer = 0.14;
    } else {
      state.isBlinking = false;
      state.blinkTimer = 2.4 + Math.random() * 2.5;
    }
  }

  // Behavior State Machine
  if (state.action === 'grabbed') {
    setFace('grabbed');
    armL.rotation.z = 0.7 + Math.sin(t * 22) * 0.45;
    armR.rotation.z = -0.7 - Math.sin(t * 22) * 0.45;
  } else if (state.action === 'sleep') {
    setFace('closed');
    state.y = THREE.MathUtils.lerp(state.y, bounds.floorY + 0.05, dt * 6);
    state.rotZ = THREE.MathUtils.lerp(state.rotZ, 0, dt * 8);

    const breath = Math.sin(t * 2.2) * 0.03;
    state.sx = THREE.MathUtils.lerp(state.sx, 1.25 + breath, dt * 5);
    state.sy = THREE.MathUtils.lerp(state.sy, 0.8 - breath * 0.4, dt * 5);
    state.sz = THREE.MathUtils.lerp(state.sz, 1.2 + breath, dt * 5);
    armL.rotation.z = 0.4;
    armR.rotation.z = -0.4;

    state.zzzCooldown -= dt;
    if (state.zzzCooldown <= 0) {
      spawnParticle('Zzz', true);
      state.zzzCooldown = 1.6;
    }
    if (state.mode === 'auto') {
      state.actionTimer -= dt;
      if (state.actionTimer <= 0) {
        wakeFromSleep();
        state.action = 'idle';
        state.actionTimer = 2.0;
        if (moodStatus) moodStatus.textContent = '일어났다! 탱글!';
      }
    }
  } else if (state.action === 'climb') {
    setFace('normal');
    const wallBaseX = state.climbSide > 0 ? (bounds.halfW + 0.12) : (-bounds.halfW - 0.12);

    // 1. Dash to the wall first
    if (Math.abs(state.x - wallBaseX) > 0.15) {
      state.x = THREE.MathUtils.lerp(state.x, wallBaseX, dt * 7);
      state.rotZ = THREE.MathUtils.lerp(state.rotZ, 0, dt * 6);
    } else {
      // 2. 90-degree Wall Stick! Flat bottom suctioned to vertical wall
      const targetRotZ = state.climbSide > 0 ? (Math.PI / 2) : (-Math.PI / 2);
      state.rotZ = THREE.MathUtils.lerp(state.rotZ, targetRotZ, dt * 10);
      state.targetRotY = state.climbSide > 0 ? 0.22 : -0.22;

      // Hop/Crawl cycle along the vertical wall
      const wallHop = Math.abs(Math.sin(t * 7.5));
      state.y += (0.85 + wallHop * 0.4) * dt;

      if (state.climbSide > 0) {
        state.x = wallBaseX - wallHop * 0.1;
      } else {
        state.x = wallBaseX + wallHop * 0.1;
      }

      state.sy = 1 + wallHop * 0.22;
      state.sx = 1 / Math.sqrt(state.sy);
      state.sz = state.sx;

      armL.rotation.z = 0.65 + Math.sin(t * 12) * 0.35;
      armR.rotation.z = -0.65 - Math.sin(t * 12) * 0.35;

      // Ceiling reached -> peel off with a bounce!
      if (state.y >= bounds.ceilY - 0.1) {
        state.action = 'fall';
        state.vx = -state.climbSide * 2.2;
        state.vy = 0.8;
        state.rotZ = 0;
        state.targetRotY = 0;
        applySquash(0.85);
        if (moodStatus) moodStatus.textContent = '벽에서 폴짝!';
        spawnParticle('star');
      }
    }

    state.actionTimer -= dt;
    if (state.actionTimer <= 0 && state.mode === 'auto') {
      state.action = 'fall';
      state.vx = -state.climbSide * 1.8;
      state.vy = 0.5;
      state.rotZ = 0;
      state.targetRotY = 0;
    }
  } else if (state.action === 'fall') {
    setFace('grabbed');
    state.vy -= 14.5 * dt; // Gravity
    state.x += state.vx * dt;
    state.y += state.vy * dt;
    state.rotZ = THREE.MathUtils.lerp(state.rotZ, 0, dt * 8);

    // Wall bounce
    if (state.x > bounds.halfW) {
      state.x = bounds.halfW;
      state.vx = -Math.abs(state.vx) * 0.6;
      applySquash(1.18);
    } else if (state.x < -bounds.halfW) {
      state.x = -bounds.halfW;
      state.vx = Math.abs(state.vx) * 0.6;
      applySquash(1.18);
    }

    // Ceiling bounce
    if (state.y > bounds.ceilY) {
      state.y = bounds.ceilY;
      state.vy = -Math.abs(state.vy) * 0.5;
    }

    // Floor landing splat!
    if (state.y <= bounds.floorY) {
      state.y = bounds.floorY;
      if (Math.abs(state.vy) > 3.2) {
        state.vy = -state.vy * 0.32;
        state.vx *= 0.6;
        applySquash(0.64);
        if (Math.random() < 0.5) setSpeech(pick(I18N[currentLang].lines.land));
      } else {
        state.vy = 0;
        state.vx = 0;
        applySquash(0.72);
        state.action = state.mode === 'walk' ? 'walk' : state.mode === 'climb' ? 'climb' : 'idle';
        state.actionTimer = 2.0 + Math.random() * 2.0;
        setMoodStatus('idle');
        if (state.action === 'walk') startWalk();
        if (state.action === 'climb') startClimb();
      }
    }
  } else if (state.action === 'walk') {
    setFace(state.isBlinking ? 'closed' : 'normal');
    state.x += state.vx * dt;
    state.rotZ = THREE.MathUtils.lerp(state.rotZ, -state.vx * 0.08, dt * 8);

    const hop = Math.abs(Math.sin(t * 7.5));
    state.y = bounds.floorY + hop * 0.24;
    armL.rotation.z = 0.65 + Math.sin(t * 10) * 0.25;
    armR.rotation.z = -0.65 - Math.sin(t * 10) * 0.25;

    if (state.x >= bounds.halfW) {
      state.x = bounds.halfW;
      state.vx = -Math.abs(state.vx);
      state.targetRotY = -0.32;
    } else if (state.x <= -bounds.halfW) {
      state.x = -bounds.halfW;
      state.vx = Math.abs(state.vx);
      state.targetRotY = 0.32;
    }

    state.actionTimer -= dt;
    if (state.actionTimer <= 0 && state.mode === 'auto') {
      state.action = 'idle';
      state.vx = 0;
      state.actionTimer = 2.2 + Math.random() * 2.0;
      if (moodStatus) moodStatus.textContent = '말랑하게 대기 중';
    }
  } else {
    // Idle breathing
    setFace(state.isBlinking ? 'closed' : 'normal');
    state.y = THREE.MathUtils.lerp(state.y, bounds.floorY, dt * 8);
    state.rotZ = THREE.MathUtils.lerp(state.rotZ, 0, dt * 8);
    state.targetRotY = Math.sin(t * 0.9) * 0.12;
    armL.rotation.z = 0.65 + Math.sin(t * 2.5) * 0.08;
    armR.rotation.z = -0.65 - Math.sin(t * 2.5) * 0.08;

    state.actionTimer -= dt;
    if (state.actionTimer <= 0 && state.mode === 'auto') {
      const r = Math.random();
      if (r < 0.5) {
        startWalk();
      } else if (r < 0.78) {
        startClimb();
      } else {
        state.actionTimer = 6.5;
        startSleep();
      }
    }
  }

  // Elastic Jelly Spring for Scale (unless sleeping)
  if (state.action !== 'sleep') {
    const breathTarget = state.action === 'idle' ? 1 + Math.sin(t * 3.2) * 0.04 : 1;
    const targetSy = state.action === 'fall' ? 1.12 : breathTarget;
    const targetSx = 1 / Math.sqrt(targetSy);

    const k = 120;
    const damp = 10;
    state.vsy += ((targetSy - state.sy) * k - state.vsy * damp) * dt;
    state.vsx += ((targetSx - state.sx) * k - state.vsx * damp) * dt;
    state.sy = THREE.MathUtils.clamp(state.sy + state.vsy * dt, 0.55, 1.45);
    state.sx = THREE.MathUtils.clamp(state.sx + state.vsx * dt, 0.65, 1.45);
    state.sz = state.sx;
  }

  // Phase 1: Vertex Shader Touch Indentation Spring Recovery (stiffness 120, damping 8)
  jellyUniforms.uTime.value = t;
  for (let i = 0; i < 3; i++) {
    const cur = jellyUniforms.uTouchPower.value[i];
    const tgt = touchTargetPower[i];
    touchVelocity[i] += ((tgt - cur) * 120 - touchVelocity[i] * 8) * dt;
    jellyUniforms.uTouchPower.value[i] = Math.max(0, Math.min(1.4, cur + touchVelocity[i] * dt));
  }

  // Phase 1: Inner 3D Parts Physics (Gravity, Drag, Sphere boundary bounce & Quaternion roll)
  const maxR = 0.68;
  for (let i = 0; i < activePartPhysics.length; i++) {
    const pt = activePartPhysics[i];
    // Gentle buoyancy + inertia from slime velocity
    pt.v.y -= 1.65 * dt;
    pt.v.x -= state.vx * 0.25 * dt;
    pt.v.y -= state.vy * 0.25 * dt;
    pt.p.addScaledVector(pt.v, dt);
    pt.v.multiplyScalar(0.955);

    const len = pt.p.length();
    if (len > maxR) {
      const normal = pt.p.clone().normalize();
      pt.p.copy(normal.multiplyScalar(maxR));
      const dot = pt.v.dot(normal);
      if (dot > 0) {
        pt.v.addScaledVector(normal, -1.35 * dot);
        if (dot > 0.85 && Math.random() < 0.28) {
          asmrAudio.playPartClink();
        }
      }
    }

    pt.mesh.position.copy(pt.p);
    const spd = pt.v.length();
    if (spd > 0.02) {
      pt.mesh.rotation.x += pt.v.y * dt * 2.4;
      pt.mesh.rotation.y += pt.v.x * dt * 2.4;
    }
  }

  // Apply transforms (Scaled to cute, petite companion size; slightly larger in AR mode)
  const COMPACT_SCALE = isArModeActive ? 0.62 : 0.50;
  state.rotY = THREE.MathUtils.lerp(state.rotY, state.targetRotY, dt * 6);
  slimeGroup.position.set(state.x, state.y, 0);
  slimeGroup.rotation.set(0, state.rotY, state.rotZ);
  slimeGroup.scale.set(state.sx * COMPACT_SCALE, state.sy * COMPACT_SCALE, state.sz * COMPACT_SCALE);

  // Update shadow
  const heightAboveFloor = Math.max(0, state.y - bounds.floorY);
  const shadowScale = Math.max(0.16, 0.40 - heightAboveFloor * 0.14) * state.sx;
  shadowMesh.position.set(state.x, bounds.floorY - 0.42, -0.1);
  shadowMesh.scale.set(shadowScale, shadowScale * 0.3, 1);
  shadowMesh.material.opacity = Math.max(0.02, (isArModeActive ? 0.26 : 0.12) - heightAboveFloor * 0.04);

  renderer.render(scene, camera);
}

// ==========================================
// 7. Phase 1 & 2: Slime Craft Modal (Base, Color, Parts & Recipe Unlock)
// ==========================================
const craftModal = document.getElementById('craft-modal');
const btnOpenCraft = document.getElementById('btn-open-craft');
const btnCloseCraftModal = document.getElementById('btn-close-craft-modal');
const craftBaseList = document.getElementById('craft-base-list');
const craftColorList = document.getElementById('craft-color-list');
const craftPartsList = document.getElementById('craft-parts-list');
const selectedPartsTray = document.getElementById('selected-parts-tray');
const btnClearParts = document.getElementById('btn-clear-parts');
const btnConfirmCraft = document.getElementById('btn-confirm-craft');
const collectionProgressBadge = document.getElementById('collection-progress-badge');

let draftBase = saveState.currentBase;
let draftColor = saveState.currentColor;
let draftParts = [...saveState.currentParts];

function updateCollectionBadge() {
  if (collectionProgressBadge) {
    collectionProgressBadge.textContent = `${saveState.unlockedRecipes.length}/${RECIPES.length}`;
  }
}
updateCollectionBadge();

function renderCraftModalUI() {
  if (craftBaseList) {
    craftBaseList.innerHTML = '';
    SLIME_BASES.forEach((b) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `craft-base-btn ${draftBase === b.id ? 'active' : ''}`;
      btn.innerHTML = `
        <span class="craft-base-icon">${b.icon}</span>
        <div>
          <div class="craft-base-title">${b.name}</div>
          <div class="craft-base-desc">${b.desc}</div>
        </div>
      `;
      btn.addEventListener('click', () => {
        draftBase = b.id;
        applySlimeAppearance(draftBase, draftColor, draftParts);
        asmrAudio.playPress(0.6);
        renderCraftModalUI();
      });
      craftBaseList.appendChild(btn);
    });
  }

  if (craftColorList) {
    craftColorList.innerHTML = '';
    SLIME_COLORS.forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `color-swatch-btn ${draftColor.toLowerCase() === c.hex.toLowerCase() ? 'active' : ''}`;
      btn.style.backgroundColor = c.hex;
      btn.title = c.name;
      btn.addEventListener('click', () => {
        draftColor = c.hex;
        applySlimeAppearance(draftBase, draftColor, draftParts);
        asmrAudio.playPartClink(1.1);
        renderCraftModalUI();
      });
      craftColorList.appendChild(btn);
    });
  }

  if (selectedPartsTray) {
    selectedPartsTray.innerHTML = '';
    if (draftParts.length === 0) {
      selectedPartsTray.innerHTML = `<span class="tray-empty-hint">아래 파츠를 눌러 최대 3개를 넣어주세요!</span>`;
    } else {
      draftParts.forEach((pId, idx) => {
        const info = SLIME_PARTS.find((p) => p.id === pId) || SLIME_PARTS[0];
        const chip = document.createElement('span');
        chip.className = 'tray-slot';
        chip.innerHTML = `${info.icon} ${info.name} ✕`;
        chip.addEventListener('click', () => {
          draftParts.splice(idx, 1);
          applySlimeAppearance(draftBase, draftColor, draftParts);
          renderCraftModalUI();
        });
        selectedPartsTray.appendChild(chip);
      });
    }
  }

  if (craftPartsList) {
    craftPartsList.innerHTML = '';
    SLIME_PARTS.forEach((p) => {
      const isOwned = saveState.ownedParts.includes(p.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'part-pick-btn';
      btn.disabled = !isOwned || draftParts.length >= 3;
      btn.innerHTML = isOwned ? `${p.icon} ${p.name}` : `🔒 ${p.name} (미션보상)`;
      btn.addEventListener('click', () => {
        if (draftParts.length < 3) {
          draftParts.push(p.id);
          applySlimeAppearance(draftBase, draftColor, draftParts);
          asmrAudio.playPartClink(1.2);
          renderCraftModalUI();
        }
      });
      craftPartsList.appendChild(btn);
    });
  }
}

if (btnOpenCraft) {
  btnOpenCraft.addEventListener('click', () => {
    draftBase = saveState.currentBase;
    draftColor = saveState.currentColor;
    draftParts = [...saveState.currentParts];
    renderCraftModalUI();
    craftModal.classList.add('show');
  });
}

if (btnCloseCraftModal) {
  btnCloseCraftModal.addEventListener('click', () => craftModal.classList.remove('show'));
}

if (btnClearParts) {
  btnClearParts.addEventListener('click', () => {
    draftParts = [];
    applySlimeAppearance(draftBase, draftColor, draftParts);
    renderCraftModalUI();
  });
}

if (btnConfirmCraft) {
  btnConfirmCraft.addEventListener('click', () => {
    if (draftParts.length === 0) {
      draftParts = ['star'];
    }
    const comboKey = makeComboKey(draftBase, draftColor, draftParts);
    const matchedRecipe = RECIPES.find(
      (r) => makeComboKey(r.base, r.color, r.parts) === comboKey
    );

    let isNewUnlock = false;
    let isAlreadyKnown = false;

    saveState = updateSave((s) => {
      s.currentBase = draftBase;
      s.currentColor = draftColor;
      s.currentParts = [...draftParts];
      if (!s.triedCombos.includes(comboKey)) {
        s.triedCombos.push(comboKey);
      }
      if (matchedRecipe) {
        if (s.unlockedRecipes.includes(matchedRecipe.id)) {
          isAlreadyKnown = true;
        } else {
          s.unlockedRecipes.push(matchedRecipe.id);
          isNewUnlock = true;
        }
      }
      return s;
    });

    applySlimeAppearance(saveState.currentBase, saveState.currentColor, saveState.currentParts);
    updateCollectionBadge();
    craftModal.classList.remove('show');
    applySquash(1.32);

    if (isNewUnlock && matchedRecipe) {
      asmrAudio.playUnlockChime();
      spawnParticle('star');
      spawnParticle('heart');
      showToast(`🎉 새 레시피 발견! [${matchedRecipe.icon} ${matchedRecipe.name}]`);
      setSpeech(`우와! 숨은 레시피 [${matchedRecipe.name}] 도감이 열렸어! ✨`);
    } else if (isAlreadyKnown && matchedRecipe) {
      asmrAudio.playPress(0.7);
      showToast(`✨ 이미 아는 조합이에요: [${matchedRecipe.name}]`);
      setSpeech(`[${matchedRecipe.name}] 변신 완료! 탱글~`);
    } else {
      asmrAudio.playPress(0.7);
      showToast('나만의 커스텀 말랑이가 완성되었어요! 🫧');
      setSpeech('새로운 질감이랑 파츠 너무 마음에 들어! 만져봐~');
    }
  });
}

// ==========================================
// 8. Phase 2: Recipe Collection Book & Daily Order Mission
// ==========================================
const collectionModal = document.getElementById('collection-modal');
const btnOpenCollection = document.getElementById('btn-open-collection');
const btnCloseCollectionModal = document.getElementById('btn-close-collection-modal');
const tabBtnRecipes = document.getElementById('tab-btn-recipes');
const tabBtnMission = document.getElementById('tab-btn-mission');
const panelRecipes = document.getElementById('panel-recipes');
const panelMission = document.getElementById('panel-mission');
const recipeCountLabel = document.getElementById('recipe-count-label');
const dailyHintBox = document.getElementById('daily-hint-box');
const recipeGrid = document.getElementById('recipe-grid');

const streakCountText = document.getElementById('streak-count-text');
const missionGuestAvatar = document.getElementById('mission-guest-avatar');
const missionGuestName = document.getElementById('mission-guest-name');
const missionDateText = document.getElementById('mission-date-text');
const missionSpeechText = document.getElementById('mission-speech-text');
const missionConditions = document.getElementById('mission-conditions');
const btnDeliverOrder = document.getElementById('btn-deliver-order');

function renderCollectionAndMission() {
  saveState = loadSave();
  const todayStr = getTodayStr();

  // 1. Recipes Grid
  if (recipeCountLabel) {
    recipeCountLabel.textContent = `${saveState.unlockedRecipes.length} / ${RECIPES.length}`;
  }
  const hintRecipe = getTodayHintRecipe(todayStr, saveState.unlockedRecipes);
  if (dailyHintBox && hintRecipe) {
    dailyHintBox.textContent = `💡 오늘의 힌트: ${hintRecipe.hint}`;
  }

  if (recipeGrid) {
    recipeGrid.innerHTML = '';
    RECIPES.forEach((r) => {
      const unlocked = saveState.unlockedRecipes.includes(r.id);
      const baseObj = SLIME_BASES.find((b) => b.id === r.base);
      const colorObj = SLIME_COLORS.find((c) => c.hex.toLowerCase() === r.color.toLowerCase());
      const partsNames = r.parts
        .map((pid) => (SLIME_PARTS.find((p) => p.id === pid) || {}).icon || pid)
        .join(' ');

      const card = document.createElement('div');
      card.className = `recipe-card ${unlocked ? 'unlocked' : 'locked'}`;
      card.innerHTML = `
        <div class="recipe-top">
          <span class="recipe-icon">${r.icon}</span>
          <span class="recipe-name">${unlocked ? r.name : '??? (미발견)'}</span>
        </div>
        <div class="recipe-meta">
          ${unlocked ? `${baseObj ? baseObj.name : r.base} · ${colorObj ? colorObj.name : r.color}<br/>파츠: ${partsNames}` : r.hint}
        </div>
      `;
      if (unlocked) {
        card.title = '클릭하면 이 레시피로 바로 변신합니다';
        card.addEventListener('click', () => {
          saveState = updateSave((s) => {
            s.currentBase = r.base;
            s.currentColor = r.color;
            s.currentParts = [...r.parts];
            return s;
          });
          applySlimeAppearance(r.base, r.color, r.parts);
          collectionModal.classList.remove('show');
          showToast(`[${r.icon} ${r.name}] 레시피를 적용했어요!`);
        });
      }
      recipeGrid.appendChild(card);
    });
  }

  // 2. Daily Customer Order Mission
  const todayOrder = getTodayOrder(todayStr);
  const streak = getStreakCount(saveState.stamps);
  if (streakCountText) streakCountText.textContent = `${streak}일째 (총 ${saveState.stamps.length}회)`;
  if (missionGuestAvatar) missionGuestAvatar.textContent = todayOrder.avatar;
  if (missionGuestName) missionGuestName.textContent = todayOrder.guest;
  if (missionDateText) missionDateText.textContent = `${todayStr} 오늘의 의뢰`;
  if (missionSpeechText) missionSpeechText.textContent = `"${todayOrder.text}"`;

  if (missionConditions) {
    missionConditions.innerHTML = '';
    if (todayOrder.need.base) {
      const b = SLIME_BASES.find((x) => x.id === todayOrder.need.base);
      missionConditions.innerHTML += `<span class="cond-chip">질감: ${b ? b.name : todayOrder.need.base}</span>`;
    }
    if (todayOrder.need.color) {
      const c = SLIME_COLORS.find((x) => x.hex.toLowerCase() === todayOrder.need.color.toLowerCase());
      missionConditions.innerHTML += `<span class="cond-chip">컬러: ${c ? c.name : todayOrder.need.color}</span>`;
    }
    if (todayOrder.need.parts) {
      const pText = todayOrder.need.parts
        .map((pid) => {
          const p = SLIME_PARTS.find((x) => x.id === pid);
          return p ? `${p.icon}${p.name}` : pid;
        })
        .join(', ');
      missionConditions.innerHTML += `<span class="cond-chip">필수 파츠: ${pText} 포함</span>`;
    }
  }

  const alreadyDeliveredToday = saveState.lastOrderDate === todayStr;
  if (btnDeliverOrder) {
    btnDeliverOrder.disabled = alreadyDeliveredToday;
    btnDeliverOrder.textContent = alreadyDeliveredToday
      ? '✅ 오늘의 주문 납품 완료!'
      : '🎁 지금 말랑이로 납품하기';
  }
}

if (btnOpenCollection) {
  btnOpenCollection.addEventListener('click', () => {
    renderCollectionAndMission();
    collectionModal.classList.add('show');
  });
}

if (btnCloseCollectionModal) {
  btnCloseCollectionModal.addEventListener('click', () => collectionModal.classList.remove('show'));
}

if (tabBtnRecipes && tabBtnMission) {
  tabBtnRecipes.addEventListener('click', () => {
    tabBtnRecipes.classList.add('active');
    tabBtnMission.classList.remove('active');
    panelRecipes.classList.remove('hidden');
    panelMission.classList.add('hidden');
  });
  tabBtnMission.addEventListener('click', () => {
    tabBtnMission.classList.add('active');
    tabBtnRecipes.classList.remove('active');
    panelMission.classList.remove('hidden');
    panelRecipes.classList.add('hidden');
  });
}

if (btnDeliverOrder) {
  btnDeliverOrder.addEventListener('click', () => {
    const todayStr = getTodayStr();
    const order = getTodayOrder(todayStr);

    if (saveState.lastOrderDate === todayStr) {
      showToast('오늘은 이미 납품을 완료했어요!');
      return;
    }

    const need = order.need;
    if (need.base && saveState.currentBase !== need.base) {
      const b = SLIME_BASES.find((x) => x.id === need.base);
      showToast(`질감을 [${b ? b.name : need.base}](으)로 먼저 맞춰주세요! 🧪`);
      return;
    }
    if (need.color && saveState.currentColor.toLowerCase() !== need.color.toLowerCase()) {
      const c = SLIME_COLORS.find((x) => x.hex.toLowerCase() === need.color.toLowerCase());
      showToast(`컬러를 [${c ? c.name : need.color}](으)로 먼저 맞춰주세요! 🎨`);
      return;
    }
    if (need.parts && !need.parts.every((pid) => saveState.currentParts.includes(pid))) {
      showToast('손님이 요청한 필수 파츠가 빠져 있어요! 🧪');
      return;
    }

    const rewardInfo = SLIME_PARTS.find((p) => p.id === order.rewardPart);
    saveState = updateSave((s) => {
      s.lastOrderDate = todayStr;
      if (!s.stamps.includes(todayStr)) s.stamps.push(todayStr);
      if (order.rewardPart && !s.ownedParts.includes(order.rewardPart)) {
        s.ownedParts.push(order.rewardPart);
      }
      return s;
    });

    asmrAudio.playUnlockChime();
    renderCollectionAndMission();
    const streak = getStreakCount(saveState.stamps);
    const rewardMsg = rewardInfo ? `보상 파츠 [${rewardInfo.icon}${rewardInfo.name}] 획득!` : '';
    showToast(`🎉 납품 성공! 스탬프 쾅! (${streak}일 연속) ${rewardMsg}`);
    setSpeech(`오늘의 손님 의뢰 성공! ${rewardMsg} 고마워~ 💖`);
  });
}

// ==========================================
// 9. Phase 3: Emotional Detox + 1080x1080 Card + Once-a-Day Fortune Prescription
// ==========================================
const detoxModal = document.getElementById('detox-modal');
const btnOpenDetox = document.getElementById('btn-open-detox');
const btnCloseDetoxModal = document.getElementById('btn-close-detox-modal');
const inputDetoxText = document.getElementById('input-detox-text');
const btnStartDetox = document.getElementById('btn-start-detox');

const cardResultModal = document.getElementById('card-result-modal');
const btnCloseCardResult = document.getElementById('btn-close-card-result');
const cardPreviewImg = document.getElementById('card-preview-img');
const btnShareDownloadCard = document.getElementById('btn-share-download-card');
const btnQuoteCard = document.getElementById('btn-quote-card');

const fortuneBox = document.getElementById('fortune-prescription-box');
const fortuneBadge = document.getElementById('fortune-badge');
const fortuneMsg = document.getElementById('fortune-msg');
const btnFortuneCta = document.getElementById('btn-fortune-cta');

let latestCardCanvas = null;

if (btnOpenDetox) {
  btnOpenDetox.addEventListener('click', () => {
    if (inputDetoxText) inputDetoxText.value = '';
    detoxModal.classList.add('show');
    setTimeout(() => inputDetoxText && inputDetoxText.focus(), 100);
  });
}

if (btnCloseDetoxModal) {
  btnCloseDetoxModal.addEventListener('click', () => detoxModal.classList.remove('show'));
}

if (btnStartDetox) {
  btnStartDetox.addEventListener('click', () => {
    const raw = (inputDetoxText ? inputDetoxText.value : '').trim();
    if (!raw) {
      showToast('털어내고 싶은 한 줄을 적어주세요!');
      return;
    }
    currentDetoxRawText = raw;
    inputDetoxText.value = ''; // Immediately wipe input DOM value
    detoxModal.classList.remove('show');

    // Place characters on slime front overlay
    if (elDetoxCharsWrap && elDetoxOverlay) {
      elDetoxCharsWrap.innerHTML = '';
      detoxCharElements = [];
      Array.from(raw).forEach((ch) => {
        if (ch === ' ') {
          const sp = document.createElement('span');
          sp.style.width = '8px';
          elDetoxCharsWrap.appendChild(sp);
          return;
        }
        const span = document.createElement('span');
        span.className = 'detox-char';
        span.textContent = ch;
        elDetoxCharsWrap.appendChild(span);
        detoxCharElements.push({ el: span, melted: false });
      });
      isDetoxActive = true;
      state.x = 0;
      state.y = bounds.floorY;
      elDetoxOverlay.classList.add('active');
      setSpeech('내 몸 위의 글자를 손가락으로 꾹꾹 문질러서 녹여버려! 🫧');
    }
  });
}

function openCardResultModal({ mode = 'quote', detoxText = '' } = {}) {
  // Temporarily pose slime dead-center and close-up so the card portrait is huge, adorable & crystal-clear!
  const prevPos = slimeGroup.position.clone();
  const prevRot = slimeGroup.rotation.clone();
  const prevScale = slimeGroup.scale.clone();
  const prevShadowPos = shadowMesh.position.clone();
  const prevShadowScale = shadowMesh.scale.clone();

  setFace('normal');
  slimeGroup.position.set(0, -0.08, 0);
  slimeGroup.rotation.set(0.04, 0, 0);
  slimeGroup.scale.set(1.25, 1.20, 1.25);
  shadowMesh.position.set(0, -1.15, -0.2);
  shadowMesh.scale.set(1.05, 0.32, 1);

  renderer.render(scene, camera);

  const activeQuotes = I18N[currentLang].quotes;
  const quoteStr = activeQuotes[quoteIdx % activeQuotes.length];
  const mainQuote =
    mode === 'detox'
      ? '오늘 받은 스트레스, 말랑이가 한입에 꿀꺽 삼킴! 내일부터 행운 폭발 ✨'
      : quoteStr;
  const subBadge =
    mode === 'detox' ? '스트레스 퇴치 행운 부적' : '오늘의 말랑이 행운 부적';

  const comboKey = makeComboKey(saveState.currentBase, saveState.currentColor, saveState.currentParts);
  const matchedRecipe = RECIPES.find((r) => makeComboKey(r.base, r.color, r.parts) === comboKey);
  const baseObj = SLIME_BASES.find((b) => b.id === saveState.currentBase);
  const colorObj = SLIME_COLORS.find((c) => c.hex.toLowerCase() === saveState.currentColor.toLowerCase());
  const fallbackName = `✨ ${colorObj ? colorObj.name : '민트'} ${baseObj ? baseObj.name : '젤리'} 말랑이`;

  latestCardCanvas = renderSquareCardCanvas({
    glCanvas: canvas,
    slimeColor: saveState.currentColor,
    ddayTitle: customTitle,
    ddayBadge: elDday ? elDday.textContent : 'D-DAY',
    mainQuote,
    subBadge,
    recipeName: matchedRecipe ? `${matchedRecipe.icon} ${matchedRecipe.name}` : fallbackName
  });

  // Restore slime's live play position immediately
  slimeGroup.position.copy(prevPos);
  slimeGroup.rotation.copy(prevRot);
  slimeGroup.scale.copy(prevScale);
  shadowMesh.position.copy(prevShadowPos);
  shadowMesh.scale.copy(prevShadowScale);
  renderer.render(scene, camera);

  if (cardPreviewImg && latestCardCanvas) {
    cardPreviewImg.src = latestCardCanvas.toDataURL('image/png');
  }

  // ONCE-A-DAY Coupang Fortune Prescription Gate:
  // Checks if today's fortune has already been shown. If not, shows it ONCE today and marks today consumed.
  const canShowFortuneToday = checkAndConsumeDailyFortune(true);
  if (fortuneBox) {
    if (canShowFortuneToday) {
      const fortune = pickFortunePrescription(detoxText, getTodayStr());
      if (fortuneBadge) fortuneBadge.textContent = `${fortune.badge} (오늘의 1회 포춘쿠키)`;
      if (fortuneMsg) fortuneMsg.textContent = fortune.message;
      if (btnFortuneCta) {
        btnFortuneCta.textContent = fortune.ctaText;
        btnFortuneCta.href = fortune.url;
      }
      fortuneBox.classList.remove('hidden');
    } else {
      fortuneBox.classList.add('hidden');
    }
  }

  if (cardResultModal) {
    cardResultModal.classList.add('show');
  }
}

if (btnQuoteCard) {
  btnQuoteCard.addEventListener('click', () => {
    openCardResultModal({ mode: 'quote' });
  });
}

if (btnCloseCardResult) {
  btnCloseCardResult.addEventListener('click', () => {
    cardResultModal.classList.remove('show');
  });
}

if (btnShareDownloadCard) {
  btnShareDownloadCard.addEventListener('click', async () => {
    if (!latestCardCanvas) return;
    const res = await shareOrDownloadCardCanvas(latestCardCanvas, `mallang-${getTodayStr()}.png`);
    if (res.ok) {
      showToast(
        res.method === 'share'
          ? '공유 시트를 열었어요! 인스타·카톡으로 보내 보세요 ✨'
          : '1080×1080 카드 PNG가 저장되었어요! 📸'
      );
    }
  });
}

// ==========================================
// 10. Phase 4: Glasses-Free Smartphone Camera AR Mode
// ==========================================
const btnArToggle = document.getElementById('btn-ar-toggle');
const arVideo = document.getElementById('ar-camera-video');
let isArModeActive = false;
let arMediaStream = null;

async function stopArCamera() {
  if (arMediaStream) {
    arMediaStream.getTracks().forEach((track) => track.stop());
    arMediaStream = null;
  }
  if (arVideo) {
    arVideo.srcObject = null;
  }
  isArModeActive = false;
  document.body.classList.remove('ar-active');
  if (btnArToggle) {
    btnArToggle.classList.remove('active');
    btnArToggle.innerHTML = '<span>📷 AR</span>';
  }
  ambientLight.intensity = 1.2;
}

async function startArCamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showToast('카메라 AR은 HTTPS(또는 Safari/Chrome) 환경에서만 작동합니다.');
    return;
  }

  try {
    arMediaStream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: { ideal: 'environment' },
        width: { ideal: 1280 }
      },
      audio: false
    });
    if (arVideo) {
      arVideo.srcObject = arMediaStream;
      await arVideo.play();
    }
    isArModeActive = true;
    document.body.classList.add('ar-active');
    if (btnArToggle) {
      btnArToggle.classList.add('active');
      btnArToggle.innerHTML = '<span>✕ AR종료</span>';
    }
    ambientLight.intensity = 1.55; // Boost indoor visibility in AR
    showToast('📷 AR 모드 켜짐! 내 책상이나 손바닥 위에 말랑이를 올려보세요');
    setSpeech('우와! 여기가 네 방이야? 내 몸을 꾹꾹 눌러봐~ 탱글!');
  } catch {
    stopArCamera();
    showToast('카메라 권한이 거부되었거나 인앱 브라우저입니다. Safari/Chrome으로 열어 주세요!');
  }
}

if (btnArToggle) {
  btnArToggle.addEventListener('click', () => {
    if (isArModeActive) {
      stopArCamera();
      showToast('AR 모드를 종료했어요.');
    } else {
      startArCamera();
    }
  });
}

window.addEventListener('pagehide', stopArCamera);

// ==========================================
// 11. Install Modal & Auto-Upgrading PWA Service Worker
// ==========================================
const btnInstallApp = document.getElementById('btn-install-app');
const installModal = document.getElementById('install-modal');
const btnCloseInstallModal = document.getElementById('btn-close-install-modal');
const btnOpenExternalBrowser = document.getElementById('btn-open-external-browser');
let deferredInstallPrompt = null;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
});

if (btnInstallApp) {
  btnInstallApp.addEventListener('click', async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice.catch(() => {});
      deferredInstallPrompt = null;
      return;
    }
    if (installModal) installModal.classList.add('show');
  });
}

if (btnCloseInstallModal) {
  btnCloseInstallModal.addEventListener('click', () => installModal.classList.remove('show'));
}

if (btnOpenExternalBrowser) {
  btnOpenExternalBrowser.addEventListener('click', () => {
    const url = window.location.href;
    if (/KAKAOTALK/i.test(navigator.userAgent)) {
      window.location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(url);
    } else {
      window.open(url, '_blank');
    }
  });
}

// Start Main Loop
requestAnimationFrame(animate);

// Automatically Remove Netlify Floating Badge
const removeNetlifyBadge = () => {
  const badge = document.getElementById('nl-badge-frame') ||
    document.getElementById('nl-hud-frame') ||
    document.querySelector('iframe[title*="Netlify"]') ||
    document.querySelector('iframe[title*="Powered by"]');
  if (badge) badge.remove();
};
removeNetlifyBadge();
const badgeObserver = new MutationObserver(removeNetlifyBadge);
badgeObserver.observe(document.documentElement, { childList: true, subtree: true });

// Auto-Upgrading PWA Service Worker: Checks for update on launch & hot-swaps controller immediately
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js?v=49')
      .then((reg) => {
        reg.update().catch(() => {});
      })
      .catch(() => {});
  });
}
