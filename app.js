import * as THREE from 'three';
import {
  getTodayStr,
  loadSave,
  updateSave,
  checkAndConsumeDailyFortune
} from './save.js';
import { asmrAudio } from './audio.js';
import {
  SLIME_BASES,
  SLIME_COLORS,
  SLIME_HATS,
  DETOX_REACTIONS,
  pickFortunePrescription
} from './data.js';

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
// 3D Head Accessories System (Unlocked via Jelly Capsules)
// ==========================================
const hatAnchor = new THREE.Group();
hatAnchor.position.set(0, 0.96, 0.06);
slimeGroup.add(hatAnchor);

let activePartPhysics = []; // kept empty for clean crystal-clear slime body

function buildHatMesh(hatId) {
  const g = new THREE.Group();

  if (hatId === 'sprout') {
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.35 });
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.24, 12), stemMat);
    stem.position.y = 0.10;
    const leafGeo = new THREE.SphereGeometry(0.11, 14, 10);
    leafGeo.scale(1.3, 0.35, 0.75);
    const leafL = new THREE.Mesh(leafGeo, stemMat);
    leafL.position.set(-0.11, 0.23, 0);
    leafL.rotation.z = 0.45;
    const leafR = new THREE.Mesh(leafGeo, stemMat);
    leafR.position.set(0.11, 0.23, 0);
    leafR.rotation.z = -0.45;
    g.add(stem, leafL, leafR);
  } else if (hatId === 'ribbon') {
    const ribMat = new THREE.MeshPhysicalMaterial({ color: 0xff5c93, roughness: 0.25, clearcoat: 0.8 });
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 12), ribMat);
    const wingGeo = new THREE.ConeGeometry(0.14, 0.24, 14);
    const wingL = new THREE.Mesh(wingGeo, ribMat);
    wingL.rotation.z = -Math.PI / 2.2;
    wingL.position.set(-0.14, 0.02, 0);
    const wingR = new THREE.Mesh(wingGeo, ribMat);
    wingR.rotation.z = Math.PI / 2.2;
    wingR.position.set(0.14, 0.02, 0);
    g.position.set(0.28, 0.02, 0.14);
    g.rotation.z = -0.25;
    g.add(knot, wingL, wingR);
  } else if (hatId === 'sunglasses') {
    const frameMat = new THREE.MeshPhysicalMaterial({ color: 0x18181b, roughness: 0.15, clearcoat: 1.0 });
    const lensGeo = new THREE.BoxGeometry(0.32, 0.18, 0.06);
    const lensL = new THREE.Mesh(lensGeo, frameMat);
    lensL.position.set(-0.22, -0.78, 0.96);
    const lensR = new THREE.Mesh(lensGeo, frameMat);
    lensR.position.set(0.22, -0.78, 0.96);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.05), frameMat);
    bridge.position.set(0, -0.76, 0.96);
    g.add(lensL, lensR, bridge);
  } else if (hatId === 'crown') {
    const goldMat = new THREE.MeshPhysicalMaterial({ color: 0xfacc15, metalness: 0.65, roughness: 0.2, clearcoat: 1.0 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.20, 0.12, 16), goldMat);
    base.position.y = 0.05;
    g.add(base);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 8), goldMat);
      tip.position.set(Math.cos(a) * 0.18, 0.17, Math.sin(a) * 0.18);
      g.add(tip);
    }
  } else if (hatId === 'halo') {
    const haloMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.85, roughness: 0.15 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.042, 14, 32), haloMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.22;
    g.add(ring);
  } else if (hatId === 'headphones') {
    const bandMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.25, clearcoat: 0.9 });
    const padMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.05, 12, 32, Math.PI), bandMat);
    arch.position.set(0, -0.62, 0.05);
    const padL = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.10, 16), padMat);
    padL.rotation.z = Math.PI / 2;
    padL.position.set(-0.76, -0.65, 0.05);
    const padR = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.10, 16), padMat);
    padR.rotation.z = Math.PI / 2;
    padR.position.set(0.76, -0.65, 0.05);
    g.add(arch, padL, padR);
  } else if (hatId === 'star_pin') {
    const starMat = new THREE.MeshPhysicalMaterial({ color: 0xfde047, emissive: 0xfbbf24, emissiveIntensity: 0.35, clearcoat: 1.0 });
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), starMat);
    star.scale.set(1.1, 1.1, 0.45);
    star.position.set(-0.32, 0.02, 0.22);
    star.rotation.z = 0.3;
    g.add(star);
  } else if (hatId === 'tophat') {
    const hatMat = new THREE.MeshPhysicalMaterial({ color: 0x27272a, roughness: 0.35, clearcoat: 0.5 });
    const bandMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e });
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.04, 24), hatMat);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.20, 0.30, 20), hatMat);
    crown.position.y = 0.16;
    const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.21, 0.06, 20), bandMat);
    ribbon.position.y = 0.05;
    g.add(brim, crown, ribbon);
  }

  return g;
}

function applyEquippedHat(hatId) {
  while (hatAnchor.children.length > 0) {
    hatAnchor.remove(hatAnchor.children[0]);
  }
  if (!hatId) return;
  const mesh = buildHatMesh(hatId);
  hatAnchor.add(mesh);
}

function applySlimeAppearance(baseId, colorHex) {
  const col = new THREE.Color(colorHex || '#3af0c6');
  const hsl = { h: 0, s: 0, l: 0 };
  col.getHSL(hsl);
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
  } else {
    // glossy
    jellyMat.opacity = 0.92;
    jellyMat.roughness = 0.04;
    jellyMat.clearcoat = 1.0;
    jellyMat.sheen = 0.85;
    jellyMat.depthWrite = false;
  }
  jellyMat.needsUpdate = true;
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
applySlimeAppearance(saveState.currentBase, saveState.currentColor);
applyEquippedHat(saveState.equippedHat);

const capsuleGaugeBadge = document.getElementById('capsule-gauge-badge');
const btnOpenCapsule = document.getElementById('btn-open-capsule');

function syncCapsuleBadge() {
  if (!capsuleGaugeBadge || !btnOpenCapsule) return;
  if (saveState.capsulesReady > 0) {
    capsuleGaugeBadge.textContent = `${saveState.capsulesReady}개!`;
    btnOpenCapsule.classList.add('has-capsule');
  } else {
    capsuleGaugeBadge.textContent = `${Math.min(99, Math.round(saveState.squishGauge))}%`;
    btnOpenCapsule.classList.remove('has-capsule');
  }
}
syncCapsuleBadge();

function addSquishEnergy(amount = 8) {
  let gotNewCapsule = false;
  saveState = updateSave((s) => {
    s.squishGauge = (s.squishGauge || 0) + amount;
    if (s.squishGauge >= 100) {
      s.squishGauge -= 100;
      s.capsulesReady = (s.capsulesReady || 0) + 1;
      gotNewCapsule = true;
    }
    return s;
  });
  syncCapsuleBadge();
  if (gotNewCapsule) {
    asmrAudio.playUnlockChime();
    spawnParticle('star');
    showToast('🎁 말랑이 캡슐 게이지 100%! 상단 [🎁 캡슐]을 열어보세요!');
  }
}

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
      openDetoxDoneModal(currentDetoxRawText);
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
    addSquishEnergy(10);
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
    addSquishEnergy(12);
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
// 7. Slime Customize Modal (Color, Texture & 3D Hat Closet)
// ==========================================
const customizeModal = document.getElementById('customize-modal');
const btnOpenCustomize = document.getElementById('btn-open-customize');
const btnCloseCustomize = document.getElementById('btn-close-customize');
const craftColorList = document.getElementById('craft-color-list');
const craftBaseList = document.getElementById('craft-base-list');
const hatClosetGrid = document.getElementById('hat-closet-grid');
const hatCountLabel = document.getElementById('hat-count-label');
const btnUnequipHat = document.getElementById('btn-unequip-hat');

function renderCustomizeModal() {
  saveState = loadSave();

  if (craftColorList) {
    craftColorList.innerHTML = '';
    SLIME_COLORS.forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `color-swatch-btn ${saveState.currentColor.toLowerCase() === c.hex.toLowerCase() ? 'active' : ''}`;
      btn.style.backgroundColor = c.hex;
      btn.title = c.name;
      btn.addEventListener('click', () => {
        saveState = updateSave((s) => {
          s.currentColor = c.hex;
          return s;
        });
        applySlimeAppearance(saveState.currentBase, saveState.currentColor);
        asmrAudio.playBubblePop(1.1);
        renderCustomizeModal();
      });
      craftColorList.appendChild(btn);
    });
  }

  if (craftBaseList) {
    craftBaseList.innerHTML = '';
    SLIME_BASES.forEach((b) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `craft-base-btn ${saveState.currentBase === b.id ? 'active' : ''}`;
      btn.innerHTML = `
        <span class="craft-base-icon">${b.icon}</span>
        <div>
          <div class="craft-base-title">${b.name}</div>
          <div class="craft-base-desc">${b.desc}</div>
        </div>
      `;
      btn.addEventListener('click', () => {
        saveState = updateSave((s) => {
          s.currentBase = b.id;
          return s;
        });
        applySlimeAppearance(saveState.currentBase, saveState.currentColor);
        asmrAudio.playPress(0.6);
        renderCustomizeModal();
      });
      craftBaseList.appendChild(btn);
    });
  }

  if (hatCountLabel) {
    hatCountLabel.textContent = `${saveState.unlockedHats.length}/${SLIME_HATS.length}`;
  }

  if (hatClosetGrid) {
    hatClosetGrid.innerHTML = '';
    SLIME_HATS.forEach((hat) => {
      const unlocked = saveState.unlockedHats.includes(hat.id);
      const equipped = saveState.equippedHat === hat.id;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `hat-item-btn ${equipped ? 'equipped' : ''} ${!unlocked ? 'locked' : ''}`;
      btn.disabled = !unlocked;
      btn.innerHTML = `
        <span class="hat-icon">${unlocked ? hat.icon : '🔒'}</span>
        <div>
          <div class="hat-name">${unlocked ? hat.name : '미획득 (캡슐)'}</div>
          <div class="hat-rarity">${unlocked ? (equipped ? '착용 중 ✨' : hat.rarity) : hat.rarity}</div>
        </div>
      `;
      if (unlocked) {
        btn.addEventListener('click', () => {
          const nextHat = equipped ? '' : hat.id;
          saveState = updateSave((s) => {
            s.equippedHat = nextHat;
            return s;
          });
          applyEquippedHat(nextHat);
          asmrAudio.playBubblePop(1.25);
          renderCustomizeModal();
          showToast(nextHat ? `[${hat.icon} ${hat.name}] 착용 완료!` : '모자를 벗었어요.');
        });
      }
      hatClosetGrid.appendChild(btn);
    });
  }
}

if (btnOpenCustomize) {
  btnOpenCustomize.addEventListener('click', () => {
    renderCustomizeModal();
    customizeModal.classList.add('show');
  });
}

if (btnCloseCustomize) {
  btnCloseCustomize.addEventListener('click', () => customizeModal.classList.remove('show'));
}

if (btnUnequipHat) {
  btnUnequipHat.addEventListener('click', () => {
    saveState = updateSave((s) => {
      s.equippedHat = '';
      return s;
    });
    applyEquippedHat('');
    renderCustomizeModal();
    showToast('모자를 벗었어요.');
  });
}

// ==========================================
// 8. Jelly Capsule Gacha Modal (Pop to Unlock 3D Hats)
// ==========================================
const capsuleModal = document.getElementById('capsule-modal');
const btnCloseCapsule = document.getElementById('btn-close-capsule');
const capsuleOrb = document.getElementById('capsule-orb');
const capsuleStatusTitle = document.getElementById('capsule-status-title');
const capsuleStatusDesc = document.getElementById('capsule-status-desc');
const capsuleProgressFill = document.getElementById('capsule-progress-fill');
const btnPopCapsule = document.getElementById('btn-pop-capsule');

function renderCapsuleModal() {
  saveState = loadSave();
  if (capsuleOrb) {
    capsuleOrb.textContent = saveState.capsulesReady > 0 ? '🎁' : '🫧';
    capsuleOrb.classList.remove('pop');
  }
  if (capsuleStatusTitle) {
    capsuleStatusTitle.textContent =
      saveState.capsulesReady > 0
        ? `보유 중인 젤리 캡슐: ${saveState.capsulesReady}개!`
        : `다음 캡슐까지 ${Math.round(saveState.squishGauge)}% 모였어요`;
  }
  if (capsuleStatusDesc) {
    capsuleStatusDesc.textContent =
      saveState.capsulesReady > 0
        ? '캡슐을 톡! 터뜨리면 말랑이 머리에 씌울 수 있는 3D 액세서리가 나와요!'
        : '말랑이를 꾹꾹 누르고 던지면 게이지가 금방 차올라요! (100% 달성 시 캡슐 1개)';
  }
  if (capsuleProgressFill) {
    capsuleProgressFill.style.width = `${Math.min(100, Math.round(saveState.squishGauge))}%`;
  }
  if (btnPopCapsule) {
    btnPopCapsule.disabled = saveState.capsulesReady <= 0;
    btnPopCapsule.textContent =
      saveState.capsulesReady > 0 ? '✨ 캡슐 톡! 열어보기' : '말랑이를 더 주물러서 게이지 채우기';
  }
}

if (btnOpenCapsule) {
  btnOpenCapsule.addEventListener('click', () => {
    renderCapsuleModal();
    capsuleModal.classList.add('show');
  });
}

if (btnCloseCapsule) {
  btnCloseCapsule.addEventListener('click', () => capsuleModal.classList.remove('show'));
}

if (btnPopCapsule) {
  btnPopCapsule.addEventListener('click', () => {
    if (saveState.capsulesReady <= 0) return;

    const lockedHats = SLIME_HATS.filter((h) => !saveState.unlockedHats.includes(h.id));
    const pool = lockedHats.length > 0 ? lockedHats : SLIME_HATS;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    const isNew = !saveState.unlockedHats.includes(picked.id);

    saveState = updateSave((s) => {
      s.capsulesReady = Math.max(0, (s.capsulesReady || 1) - 1);
      if (isNew) s.unlockedHats.push(picked.id);
      s.equippedHat = picked.id;
      return s;
    });

    applyEquippedHat(picked.id);
    syncCapsuleBadge();
    asmrAudio.playUnlockChime();
    spawnParticle('star');
    spawnParticle('heart');

    if (capsuleOrb) {
      capsuleOrb.textContent = picked.icon;
      capsuleOrb.classList.add('pop');
    }
    if (capsuleStatusTitle) {
      capsuleStatusTitle.textContent = isNew
        ? `🎉 새 아이템 획득! [${picked.icon} ${picked.name}]`
        : `✨ [${picked.icon} ${picked.name}] 바로 착용!`;
    }
    if (capsuleStatusDesc) {
      capsuleStatusDesc.textContent = `${picked.desc} — 말랑이 머리 위에 바로 씌워줬어요!`;
    }
    if (btnPopCapsule) {
      btnPopCapsule.disabled = saveState.capsulesReady <= 0;
      btnPopCapsule.textContent =
        saveState.capsulesReady > 0 ? `✨ 남은 캡슐(${saveState.capsulesReady}개) 더 열기` : '모두 열었어요! 더 놀아서 게이지 채우기';
    }
    setSpeech(`우와! 내 머리 위에 ${picked.icon} ${picked.name} 생겼다!! 어때? ✨`);
  });
}

// ==========================================
// 9. Emotional Detox & Lightweight Reply + Once-a-Day Coupang Fortune
// ==========================================
const detoxModal = document.getElementById('detox-modal');
const btnOpenDetox = document.getElementById('btn-open-detox');
const btnCloseDetoxModal = document.getElementById('btn-close-detox-modal');
const inputDetoxText = document.getElementById('input-detox-text');
const btnStartDetox = document.getElementById('btn-start-detox');

const detoxDoneModal = document.getElementById('detox-done-modal');
const btnCloseDetoxDone = document.getElementById('btn-close-detox-done');
const btnOkDetoxDone = document.getElementById('btn-ok-detox-done');
const detoxReplyText = document.getElementById('detox-reply-text');

const fortuneBox = document.getElementById('fortune-prescription-box');
const fortuneBadge = document.getElementById('fortune-badge');
const fortuneMsg = document.getElementById('fortune-msg');
const btnFortuneCta = document.getElementById('btn-fortune-cta');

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
    inputDetoxText.value = '';
    detoxModal.classList.remove('show');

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

function openDetoxDoneModal(detoxText = '') {
  addSquishEnergy(35); // Reward capsule energy for completing detox!

  if (detoxReplyText) {
    const reply = DETOX_REACTIONS[Math.floor(Math.random() * DETOX_REACTIONS.length)];
    detoxReplyText.textContent = `"${reply}"`;
  }

  // ONCE-A-DAY Coupang Fortune Prescription Gate
  const canShowFortuneToday = checkAndConsumeDailyFortune(true);
  if (fortuneBox) {
    if (canShowFortuneToday) {
      const fortune = pickFortunePrescription(detoxText, getTodayStr());
      if (fortuneBadge) fortuneBadge.textContent = `${fortune.badge} (오늘의 1회 처방)`;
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

  if (detoxDoneModal) {
    detoxDoneModal.classList.add('show');
  }
}

if (btnCloseDetoxDone) {
  btnCloseDetoxDone.addEventListener('click', () => detoxDoneModal.classList.remove('show'));
}

if (btnOkDetoxDone) {
  btnOkDetoxDone.addEventListener('click', () => detoxDoneModal.classList.remove('show'));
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
      .register('./sw.js?v=53')
      .then((reg) => {
        reg.update().catch(() => {});
      })
      .catch(() => {});
  });
}
