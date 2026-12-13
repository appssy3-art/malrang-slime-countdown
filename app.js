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
  DETOX_REACTIONS,
  TAROT_DECK,
  hashDateString,
  pickFortunePrescription
} from './data.js';
import { createHandTracker } from './hand-tracker.js';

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
      '넘어져도 젤리처럼 다시 탱글하게 일어나면 그만이야. 화이팅!',
      '남의 속도에 맞추느라 내 리듬을 잃어버리지 말자. 지금도 충분히 잘 가고 있어.',
      '오늘 하루가 조금 삐걱거렸다면, 내일은 더 매끈하게 굴러갈 차례야.',
      '완벽하지 않아도 괜찮아. 적당히 대충, 하지만 꾸준히 해내는 게 진짜 실력이야.',
      '머리가 복잡할 땐 따뜻한 물 한 잔 마시고 딱 5분만 멍때려 보자.',
      '사소한 일에 너무 마음 쓰지 마. 일주일 뒤엔 기억도 안 날 일들이 대부분이야.',
      '지금 고민하는 그 일, 생각보다 훨씬 부드럽게 풀릴 거니까 걱정 내려놔.',
      '오늘따라 아무것도 하기 싫다면, 그건 네가 게으른 게 아니라 충전이 필요하다는 신호야.',
      '좋은 일은 늘 예고 없이 조용히 찾아온대. 오늘이 바로 그날일지도 몰라!',
      '실수 좀 하면 어때. 젤리는 찌그러져도 금방 원래 모양으로 돌아오는 걸.',
      '오늘 만나는 작은 행운 하나에 크게 웃을 수 있는 하루가 되길 바라.',
      '누군가의 말 한마디에 하루 종일 흔들리지 마. 네 가치는 네가 제일 잘 알잖아.',
      '바쁜 와중에도 하늘 한 번 올려다볼 여유는 챙기자. 생각보다 구름이 예쁠지도!',
      '지나간 어제는 바꿀 수 없고, 다가올 내일은 아직 안 왔어. 딱 오늘만 잘 버텨보자.',
      '남들 눈치 보느라 정작 내 기분을 뒷전으로 미루지 마. 오늘의 주인공은 너야.',
      '별일 없이 무사히 지나간 평범한 하루도 사실은 엄청난 행운이야.',
      '오늘 나에게 가장 다정한 사람은 다른 누구도 아닌 나 자신이었으면 좋겠어.',
      '힘이 들 땐 잠시 내려놓고 한숨 크게 쉬어도 돼. 아무도 뭐라고 안 해.',
      '어제보다 딱 1밀리미터만 더 가벼운 마음으로 오늘을 살아보자.',
      '마음이 몽글몽글해지는 좋아하는 노래 한 곡 들으면서 잠깐 숨 고르기!',
      '네가 진심을 다한 시간들은 절대 사라지지 않고 결국 너를 지켜줄 거야.',
      '오늘 저녁엔 맛있는 거 먹으면서 스스로에게 수고했다고 한마디 해줘.',
      '흐린 날 뒤에는 꼭 맑은 하늘이 오듯, 답답한 기분도 곧 맑게 갤 거야.',
      '오늘도 이 자리까지 걸어온 네가 정말 멋져. 푹 자고 내일 또 만나자!'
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
      'Even if you tumble, you will bounce right back up like mochi. You got this!',
      'Do not lose your own rhythm trying to match someone else’s pace.',
      'If today felt a little bumpy, tomorrow is your turn to roll smoothly.',
      'You do not have to be perfect. Showing up gently every day is real strength.',
      'Drink a glass of warm water and let your mind float blank for five quiet minutes.',
      'Most things stressing you out today won’t even matter a week from now.',
      'If you feel like doing nothing today, it’s just your battery asking for a recharge.',
      'Good things often arrive quietly without warning. Today might be that day.',
      'Mistakes happen—even jelly gets squished before bouncing right back into shape.',
      'Take a second to look up at the sky today. You deserve a breather.',
      'Be the kindest person to yourself today.',
      'Treat yourself to something sweet tonight—you earned it just by making it through.'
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
renderer.toneMappingExposure = 1.0;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50);
camera.position.set(0, 0.25, 8.2);

// Clean Bright Studio Environment (Pure pastel bounce + small overhead highlight sphere; zero muddy shadows or boxy glares)
const pmrem = new THREE.PMREMGenerator(renderer);
const envScene = new THREE.Scene();
envScene.background = new THREE.Color(0xf2f4f8);

const topSpot = new THREE.Mesh(
  new THREE.SphereGeometry(1.8, 24, 16),
  new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.2, 2.2) })
);
topSpot.position.set(-2.8, 7.2, 2.2);
envScene.add(topSpot);

const sideRimSpot = new THREE.Mesh(
  new THREE.SphereGeometry(1.3, 24, 16),
  new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 1.8, 1.85) })
);
sideRimSpot.position.set(5.4, 4.8, 1.2);
envScene.add(sideRimSpot);

const floorBounceBox = new THREE.Mesh(
  new THREE.PlaneGeometry(14, 14),
  new THREE.MeshBasicMaterial({ color: 0xffffff })
);
floorBounceBox.position.set(0, -5.5, 0);
floorBounceBox.rotation.x = -Math.PI / 2;
envScene.add(floorBounceBox);

scene.environment = pmrem.fromScene(envScene, 0.08).texture;
pmrem.dispose();

// Clean Studio Lights (Zero grey/muddy shadow tint)
const ambientLight = new THREE.AmbientLight(0xffffff, 0.92);
scene.add(ambientLight);

const keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
keyLight.position.set(-2.6, 5.5, 4.5);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0xffffff, 0.72);
rimLight.position.set(4.0, 3.0, -2.5);
scene.add(rimLight);

const bottomBounce = new THREE.PointLight(0xffffff, 0.55, 14);
bottomBounce.position.set(0, -2.8, 2.5);
scene.add(bottomBounce);

// Slime Root Group
const slimeGroup = new THREE.Group();
scene.add(slimeGroup);

// 3a. Smooth Plump Jelly-Dome Geometry (Clean continuous silhouette for smooth specular reflections)
const bodyGeo = new THREE.SphereGeometry(1.06, 72, 56);
const posAttr = bodyGeo.attributes.position;
for (let i = 0; i < posAttr.count; i++) {
  let x = posAttr.getX(i);
  let y = posAttr.getY(i);
  let z = posAttr.getZ(i);

  if (y > 0) {
    const t = y / 1.06;
    const taper = 1 - 0.08 * t * t;
    x *= taper;
    z *= taper;
    y *= 0.96;
  } else {
    const t = -y / 1.06;
    const spread = 1 + 0.11 * Math.sin(t * Math.PI * 0.55);
    x *= spread;
    z *= spread;
    y *= 0.80;
  }
  posAttr.setXYZ(i, x, y, z);
}
bodyGeo.computeVertexNormals();

// Phase 1 & Clean Duotone Shader Uniforms
const jellyUniforms = {
  uTouchPos: { value: [new THREE.Vector3(0, 0, 1.1), new THREE.Vector3(0, 0, 1.1), new THREE.Vector3(0, 0, 1.1)] },
  uTouchPower: { value: [0.0, 0.0, 0.0] },
  uTime: { value: 0.0 },
  uRimColor: { value: new THREE.Color(0x5eead4) },
  uColorA: { value: new THREE.Color(0x5eead4) },
  uColorB: { value: new THREE.Color(0x93c5fd) },
  uBaseMode: { value: 0.0 }, // 0: clear jelly, 1: mochi butter, 2: glossy candy
  uPullDir: { value: new THREE.Vector3(0, 1, 0) },
  uPullAmount: { value: 0.0 }
};
const touchVelocity = [0.0, 0.0, 0.0];
const touchTargetPower = [0.0, 0.0, 0.0];
let pullVelocity = 0.0;
let pullTargetAmount = 0.0;

// Clean Luminous Jelly & Mochi Material (Duotone applied BEFORE PBR lighting so speculars stay crystal sharp!)
const jellyMat = new THREE.MeshPhysicalMaterial({
  color: 0xffffff,
  emissive: 0x3af0c6,
  emissiveIntensity: 0.28,
  transparent: true,
  opacity: 0.86,
  roughness: 0.03,
  metalness: 0.0,
  clearcoat: 1.0,
  clearcoatRoughness: 0.03,
  ior: 1.45,
  reflectivity: 1.0,
  sheen: 0.6,
  sheenColor: new THREE.Color(0xffffff),
  sheenRoughness: 0.2,
  depthWrite: false
});

jellyMat.onBeforeCompile = (shader) => {
  shader.uniforms.uTouchPos = jellyUniforms.uTouchPos;
  shader.uniforms.uTouchPower = jellyUniforms.uTouchPower;
  shader.uniforms.uTime = jellyUniforms.uTime;
  shader.uniforms.uRimColor = jellyUniforms.uRimColor;
  shader.uniforms.uColorA = jellyUniforms.uColorA;
  shader.uniforms.uColorB = jellyUniforms.uColorB;
  shader.uniforms.uBaseMode = jellyUniforms.uBaseMode;
  shader.uniforms.uPullDir = jellyUniforms.uPullDir;
  shader.uniforms.uPullAmount = jellyUniforms.uPullAmount;

  shader.vertexShader = `
    uniform vec3 uTouchPos[3];
    uniform float uTouchPower[3];
    uniform float uTime;
    uniform vec3 uPullDir;
    uniform float uPullAmount;
    varying vec3 vLocalPos;
  ` + shader.vertexShader;

  shader.vertexShader = shader.vertexShader.replace(
    '#include <begin_vertex>',
    `
    #include <begin_vertex>
    if (abs(uPullAmount) > 0.001) {
      vec3 pullDirN = normalize(uPullDir + vec3(0.0001));
      float along = dot(transformed, pullDirN);
      float stretchMask = smoothstep(-0.35, 1.05, along);
      transformed += pullDirN * stretchMask * uPullAmount * 0.95;
      vec3 perp = transformed - pullDirN * dot(transformed, pullDirN);
      transformed -= perp * (stretchMask * abs(uPullAmount) * 0.22);
    }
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
    float microWave = sin(transformed.x * 4.2 + uTime * 3.0) * cos(transformed.y * 4.2 + uTime * 2.6) * 0.006;
    transformed += normal * microWave;
    vLocalPos = transformed;
    `
  );

  shader.fragmentShader = `
    uniform vec3 uRimColor;
    uniform vec3 uColorA;
    uniform vec3 uColorB;
    uniform float uBaseMode;
    uniform float uTime;
    varying vec3 vLocalPos;
  ` + shader.fragmentShader;

  // Apply clean duotone gradient into diffuseColor BEFORE PBR lighting
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <color_fragment>',
    `
    #include <color_fragment>
    float flow = sin(vLocalPos.x * 1.6 + uTime * 0.55) * 0.14;
    float gradMix = smoothstep(-0.78, 0.78, vLocalPos.y * 0.72 + vLocalPos.x * 0.42 + flow);
    diffuseColor.rgb = mix(uColorB, uColorA, gradMix);
    `
  );

  // Distinct visual identity per texture mode (Water Clear vs Matte Mochi vs Candy Glossy)
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <dithering_fragment>',
    `
    #include <dithering_fragment>
    vec3 viewDir = normalize(vViewPosition);
    float ndotv = clamp(abs(dot(normal, viewDir)), 0.0, 1.0);
    float fresnel = pow(1.0 - ndotv, 2.2);

    if (uBaseMode < 0.5) {
      // 1) Water Clear Jelly: see-through glassy center + vivid colored contour + sharp white highlight
      gl_FragColor.rgb = mix(gl_FragColor.rgb, uRimColor, fresnel * 0.42);
      gl_FragColor.rgb += vec3(1.0) * pow(fresnel, 4.5) * 0.65;
      gl_FragColor.a = clamp(0.40 + (1.0 - ndotv) * 0.52, 0.0, 0.92);
    } else if (uBaseMode < 1.5) {
      // 2) Matte Mochi Butter: opaque soft pastel velvet, zero harsh gloss
      gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(uColorA, vec3(1.0), 0.25), fresnel * 0.28);
      gl_FragColor.a = 1.0;
    } else {
      // 3) Candy Glossy: rich saturated jewel candy + intense wet specular rim
      gl_FragColor.rgb += uRimColor * fresnel * 0.22;
      gl_FragColor.rgb += vec3(1.0) * pow(fresnel, 4.2) * 0.58;
      gl_FragColor.a = clamp(0.90 + fresnel * 0.10, 0.0, 0.99);
    }
    `
  );
};

const slimeBody = new THREE.Mesh(bodyGeo, jellyMat);
slimeBody.renderOrder = 2;
slimeGroup.add(slimeBody);

let activePartPhysics = []; // Clean crystal-clear slime body

// Pure, Clean Palette-Matched Duotone (Stays true to the selected swatch without muddy mixing)
const SLIME_DUOTONE_MAP = {
  '#3af0c6': { a: '#3af0c6', b: '#8af7de' },
  '#fda4af': { a: '#fda4af', b: '#fecdd3' },
  '#fde047': { a: '#fde047', b: '#fef08a' },
  '#38bdf8': { a: '#38bdf8', b: '#93c5fd' },
  '#8b5cf6': { a: '#9d74f7', b: '#d8b4fe' },
  '#fb923c': { a: '#fb923c', b: '#fdba74' }
};

function applySlimeAppearance(baseId, colorHex) {
  const key = (colorHex || '#3af0c6').toLowerCase();
  const preset = SLIME_DUOTONE_MAP[key];

  const colA = new THREE.Color(preset ? preset.a : (colorHex || '#3af0c6'));
  const hsl = { h: 0, s: 0, l: 0 };
  colA.getHSL(hsl);

  const colB = preset
    ? new THREE.Color(preset.b)
    : new THREE.Color().setHSL(hsl.h, Math.min(1.0, hsl.s * 0.9), Math.min(0.88, hsl.l + 0.14));

  jellyMat.color.copy(colA);
  jellyMat.emissive.copy(colA);
  jellyUniforms.uColorA.value.copy(colA);
  jellyUniforms.uColorB.value.copy(colB);
  jellyUniforms.uRimColor.value.copy(colA);

  if (baseId === 'clear') {
    jellyUniforms.uBaseMode.value = 0.0;
    jellyMat.emissiveIntensity = 0.24;
    jellyMat.opacity = 0.60;
    jellyMat.roughness = 0.02;
    jellyMat.clearcoat = 1.0;
    jellyMat.clearcoatRoughness = 0.015;
    jellyMat.sheen = 0.0;
    jellyMat.depthWrite = false;
  } else if (baseId === 'butter') {
    jellyUniforms.uBaseMode.value = 1.0;
    jellyMat.emissiveIntensity = 0.34;
    jellyMat.opacity = 1.0;
    jellyMat.roughness = 0.72;
    jellyMat.clearcoat = 0.0;
    jellyMat.clearcoatRoughness = 0.6;
    jellyMat.sheen = 0.9;
    jellyMat.sheenRoughness = 0.5;
    jellyMat.depthWrite = true;
  } else {
    // glossy
    jellyUniforms.uBaseMode.value = 2.0;
    jellyMat.emissiveIntensity = 0.28;
    jellyMat.opacity = 0.93;
    jellyMat.roughness = 0.03;
    jellyMat.clearcoat = 1.0;
    jellyMat.clearcoatRoughness = 0.015;
    jellyMat.sheen = 0.2;
    jellyMat.depthWrite = true;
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

// Soft Radial Ground Shadow (scales with height)
function createSoftShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(30, 22, 42, 0.95)');
  g.addColorStop(0.55, 'rgba(30, 22, 42, 0.45)');
  g.addColorStop(1, 'rgba(30, 22, 42, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

const shadowMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(1.65, 1.65),
  new THREE.MeshBasicMaterial({
    map: createSoftShadowTexture(),
    transparent: true,
    opacity: 0.22,
    depthWrite: false
  })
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
  if (isArModeActive && handTracker.isEnabled()) {
    state.action = 'idle';
    state.rotZ = 0;
    return;
  }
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
  const nearSlime = Math.hypot(worldPt.x - state.x, worldPt.y - state.y) < 1.35;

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
    jellyUniforms.uTouchPos.value[0].lerp(activeTouchLocal, 0.78);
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
  if (speed > 2.5) {
    jellyUniforms.uPullDir.value.set(pointerVel.x, pointerVel.y, 0.1).normalize();
    pullTargetAmount = THREE.MathUtils.clamp(speed * 0.028, 0, 0.75);
  } else {
    pullTargetAmount = 0.0;
  }

  triggerDetoxMeltNear(e.clientX, e.clientY);
});

function releaseSlime(e) {
  if (!isDragging) return;
  isDragging = false;
  touchTargetPower[0] = 0.0;
  pullTargetAmount = 0.0;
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

  // AR Real-time Hand Tracking Interaction
  processArHandInteraction(now, dt);

  // Behavior State Machine
  if (state.action === 'grabbed') {
    setFace('grabbed');
    armL.rotation.z = 0.7 + Math.sin(t * 22) * 0.45;
    armR.rotation.z = -0.7 - Math.sin(t * 22) * 0.45;
  } else if (state.action === 'hand_palm') {
    setFace('happy');
    state.rotZ = THREE.MathUtils.lerp(state.rotZ, 0, dt * 10);
    state.targetRotY = Math.sin(t * 1.8) * 0.15;
    armL.rotation.z = 0.75 + Math.sin(t * 6) * 0.12;
    armR.rotation.z = -0.75 - Math.sin(t * 6) * 0.12;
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

  // Elastic Jelly Pull-Stretch Spring Recovery
  const curPull = jellyUniforms.uPullAmount.value;
  pullVelocity += ((pullTargetAmount - curPull) * 165 - pullVelocity * 9.5) * dt;
  jellyUniforms.uPullAmount.value = THREE.MathUtils.clamp(curPull + pullVelocity * dt, -0.5, 1.6);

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
// 7. Minimalist Mood Color & Texture Modal
// ==========================================
const customizeModal = document.getElementById('customize-modal');
const btnOpenCustomize = document.getElementById('btn-open-customize');
const btnCloseCustomize = document.getElementById('btn-close-customize');
const craftColorList = document.getElementById('craft-color-list');
const craftBaseList = document.getElementById('craft-base-list');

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

// ==========================================
// 8. Daily Tarot / One-Line Fortune Modal
// ==========================================
const tarotModal = document.getElementById('tarot-modal');
const btnOpenTarot = document.getElementById('btn-open-tarot');
const btnCloseTarot = document.getElementById('btn-close-tarot');
const tarotPickView = document.getElementById('tarot-pick-view');
const tarotResultView = document.getElementById('tarot-result-view');
const tarotRevealNumeral = document.getElementById('tarot-reveal-numeral');
const tarotRevealKeyword = document.getElementById('tarot-reveal-keyword');
const tarotEmblemWrap = document.getElementById('tarot-emblem-wrap');
const tarotRevealTitle = document.getElementById('tarot-reveal-title');
const tarotRevealText = document.getElementById('tarot-reveal-text');
const tarotRevealAdvice = document.getElementById('tarot-reveal-advice');
const btnApplyLuckyColor = document.getElementById('btn-apply-lucky-color');
const tarotLuckyDot = document.getElementById('tarot-lucky-dot');
const tarotLuckyLabel = document.getElementById('tarot-lucky-label');
const tarotCoupangBox = document.getElementById('tarot-coupang-box');
const tarotCoupangBadge = document.getElementById('tarot-coupang-badge');
const tarotCoupangMsg = document.getElementById('tarot-coupang-msg');
const tarotCoupangCta = document.getElementById('tarot-coupang-cta');

const TAROT_SVGS = {
  star: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M24 5 L27.2 20.8 L43 24 L27.2 27.2 L24 43 L20.8 27.2 L5 24 L20.8 20.8 Z"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="36" cy="12" r="1.5" fill="currentColor"/><circle cx="36" cy="36" r="1.5" fill="currentColor"/></svg>`,
  sun: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="24" cy="24" r="9"/><path d="M24 4v5M24 39v5M4 24h5M39 24h5M9.8 9.8l3.6 3.6M34.6 34.6l3.6 3.6M38.2 9.8l-3.6 3.6M13.4 34.6l-3.6 3.6"/></svg>`,
  moon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M31 11A14 14 0 1 0 37 33 11 11 0 1 1 31 11Z"/><circle cx="34" cy="14" r="1.5" fill="currentColor"/><circle cx="39" cy="22" r="1" fill="currentColor"/></svg>`,
  lovers: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="19" cy="24" r="10"/><circle cx="29" cy="24" r="10"/><path d="M24 14 L25.5 18.5 L30 20 L25.5 21.5 L24 26 L22.5 21.5 L18 20 L22.5 18.5 Z"/></svg>`,
  chariot: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M24 6 L37 22 L24 42 L11 22 Z"/><path d="M24 6v36M11 22h26"/></svg>`,
  chalice: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M13 13h22c0 10-4.5 16-11 16S13 23 13 13Z"/><path d="M24 29v11M16 40h16"/><path d="M24 7v3M18 8l1.5 2.5M30 8l-1.5 2.5"/></svg>`,
  wheel: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="24" cy="24" r="16"/><circle cx="24" cy="24" r="5"/><path d="M24 8v11M24 29v11M8 24h11M29 24h11M12.7 12.7l7.8 7.8M27.5 27.5l7.8 7.8M35.3 12.7l-7.8 7.8M20.5 27.5l-7.8 7.8"/></svg>`
};

let activeTarotCard = null;

function showTarotResult(card, triggerCoupangCheck = true) {
  activeTarotCard = card;
  if (tarotPickView) tarotPickView.classList.add('hidden');
  if (tarotResultView) tarotResultView.classList.remove('hidden');

  if (tarotRevealNumeral) tarotRevealNumeral.textContent = card.numeral;
  if (tarotRevealKeyword) tarotRevealKeyword.textContent = card.keyword;
  if (tarotEmblemWrap) tarotEmblemWrap.innerHTML = TAROT_SVGS[card.svgType] || TAROT_SVGS.star;
  if (tarotRevealTitle) tarotRevealTitle.textContent = card.title;
  if (tarotRevealText) tarotRevealText.textContent = card.text;
  if (tarotRevealAdvice) tarotRevealAdvice.textContent = card.advice;
  if (tarotLuckyDot) tarotLuckyDot.style.backgroundColor = card.luckyColor;
  if (tarotLuckyLabel) tarotLuckyLabel.textContent = `행운 컬러 [${card.luckyColorName}] 말랑이로 바꾸기`;

  if (tarotCoupangBox) {
    if (triggerCoupangCheck && checkAndConsumeDailyFortune(true)) {
      const fortune = pickFortunePrescription('', getTodayStr());
      if (tarotCoupangBadge) tarotCoupangBadge.textContent = `${fortune.badge} (오늘의 1회 처방)`;
      if (tarotCoupangMsg) tarotCoupangMsg.textContent = fortune.message;
      if (tarotCoupangCta) {
        tarotCoupangCta.textContent = fortune.ctaText;
        tarotCoupangCta.href = fortune.url;
      }
      tarotCoupangBox.classList.remove('hidden');
    } else {
      tarotCoupangBox.classList.add('hidden');
    }
  }
}

if (btnOpenTarot) {
  btnOpenTarot.addEventListener('click', () => {
    saveState = loadSave();
    const todayStr = getTodayStr();
    const drawnToday =
      saveState.todayTarotDate === todayStr
        ? TAROT_DECK.find((c) => c.id === saveState.todayTarotId)
        : null;

    if (drawnToday) {
      showTarotResult(drawnToday, false);
    } else {
      if (tarotPickView) tarotPickView.classList.remove('hidden');
      if (tarotResultView) tarotResultView.classList.add('hidden');
    }
    if (tarotModal) tarotModal.classList.add('show');
  });
}

if (btnCloseTarot) {
  btnCloseTarot.addEventListener('click', () => tarotModal.classList.remove('show'));
}

document.querySelectorAll('.tarot-card-back').forEach((btn) => {
  btn.addEventListener('click', () => {
    const slot = Number(btn.dataset.slot || 0);
    const todayStr = getTodayStr();
    const idx = (hashDateString(todayStr) + slot * 3) % TAROT_DECK.length;
    const picked = TAROT_DECK[idx];

    saveState = updateSave((s) => {
      s.todayTarotDate = todayStr;
      s.todayTarotId = picked.id;
      return s;
    });

    asmrAudio.playUnlockChime();
    spawnParticle('star');
    showTarotResult(picked, true);
    setSpeech(`오늘의 타로 카드는 [${picked.title}] — ${picked.keyword}`);
  });
});

if (btnApplyLuckyColor) {
  btnApplyLuckyColor.addEventListener('click', () => {
    if (!activeTarotCard) return;
    saveState = updateSave((s) => {
      s.currentColor = activeTarotCard.luckyColor;
      return s;
    });
    applySlimeAppearance(saveState.currentBase, saveState.currentColor);
    asmrAudio.playBubblePop(1.15);
    tarotModal.classList.remove('show');
    showToast(`오늘의 행운 컬러 [${activeTarotCard.luckyColorName}] 적용 완료! 🍀`);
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
const btnArExit = document.getElementById('btn-ar-exit');
const btnArSnap = document.getElementById('btn-ar-snap');
const btnArHand = document.getElementById('btn-ar-hand');
const btnArFlip = document.getElementById('btn-ar-flip');
const arVideo = document.getElementById('ar-camera-video');
const arHandCursor = document.getElementById('ar-hand-cursor');
const arHandCursor2 = document.getElementById('ar-hand-cursor-2');
let isArModeActive = false;
let arMediaStream = null;
let arFacingMode = 'environment';

// AR Hand Interaction State
let isHandGrabbing = false;
let isHandFingerDragging = false;
let isTwoHandPlaying = false;
let lastHandResult = null;
let lastHandSeenMs = 0;
let handWorldVel = new THREE.Vector2();
let prevHandWorld = new THREE.Vector2();
let lastHandPokeMs = 0;
let lastPeaceMs = 0;
let lastPetMs = 0;
let lastPalmBounceMs = 0;

const handTracker = createHandTracker({
  videoEl: arVideo,
  onStatusChange: (status) => {
    if (!btnArHand) return;
    if (status === 'loading') {
      btnArHand.textContent = '🖐️ 준비중...';
      btnArHand.classList.remove('active');
    } else if (status === 'ready') {
      btnArHand.textContent = handTracker.isEnabled() ? '🖐️ 손놀이 ON' : '🖐️ 손놀이';
      btnArHand.classList.toggle('active', handTracker.isEnabled());
    } else if (status === 'error') {
      btnArHand.textContent = '🖐️ 손놀이';
      btnArHand.classList.remove('active');
      showToast('손 추적 모델을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.');
    }
  }
});

function updateCursorEl(el, clientPt, pinching, palm) {
  if (!el) return;
  if (!clientPt) {
    el.classList.remove('visible', 'pinching', 'palm');
    return;
  }
  el.style.left = `${clientPt.x}px`;
  el.style.top = `${clientPt.y}px`;
  el.classList.add('visible');
  el.classList.toggle('pinching', Boolean(pinching));
  el.classList.toggle('palm', Boolean(palm));
}

function hideHandCursor() {
  updateCursorEl(arHandCursor, null);
  updateCursorEl(arHandCursor2, null);
}

function releaseHandState() {
  if (isHandGrabbing || isHandFingerDragging || isTwoHandPlaying) {
    isHandGrabbing = false;
    isHandFingerDragging = false;
    isTwoHandPlaying = false;
    touchTargetPower[0] = 0.0;
    touchTargetPower[1] = 0.0;
    pullTargetAmount = 0.0;
    state.action = 'fall';
    state.vx = THREE.MathUtils.clamp(handWorldVel.x, -12, 12);
    state.vy = THREE.MathUtils.clamp(handWorldVel.y, -12, 12);
  } else if (state.action === 'hand_palm') {
    state.action = 'fall';
    state.vx = 0;
    state.vy = 0;
  }
  lastHandResult = null;
}

function applySlimeStretchToward(targetX, targetY, maxPull = 1.35) {
  const dx = targetX - state.x;
  const dy = targetY - state.y;
  const pullLen = Math.hypot(dx, dy);
  if (pullLen > 0.04) {
    jellyUniforms.uPullDir.value.set(dx, dy, 0.18).normalize();
    pullTargetAmount = THREE.MathUtils.clamp(pullLen * 1.15, 0.0, maxPull);
  } else {
    pullTargetAmount = 0.0;
  }
}

function processArHandInteraction(now, dt) {
  if (!isArModeActive || !handTracker.isEnabled() || isDragging) {
    hideHandCursor();
    return;
  }

  const fresh = handTracker.detect(now);
  if (fresh) {
    if (fresh.detected) {
      lastHandResult = fresh;
      lastHandSeenMs = now;
      if (btnArHand && btnArHand.textContent !== '🖐️ 손 인식됨') {
        btnArHand.textContent = '🖐️ 손 인식됨';
      }
    } else if (now - lastHandSeenMs > 160) {
      // Short grace period (160ms) so quick hand swipes don't drop the slime
      if (btnArHand && handTracker.isReady() && btnArHand.textContent !== '🖐️ 손 찾는 중') {
        btnArHand.textContent = '🖐️ 손 찾는 중';
      }
      hideHandCursor();
      releaseHandState();
      return;
    }
  }

  const res = lastHandResult;
  if (!res || !res.detected || !res.hands || res.hands.length === 0) return;

  const hands = res.hands;
  const h0 = hands[0];
  const h1 = hands[1] || null;

  const c0 = h0.isOpenPalm ? h0.palmClient : h0.indexClient;
  const c1 = h1 ? (h1.isOpenPalm ? h1.palmClient : h1.indexClient) : null;
  updateCursorEl(arHandCursor, c0, h0.isPinching || isHandFingerDragging, h0.isOpenPalm);
  updateCursorEl(arHandCursor2, c1, h1 ? h1.isPinching : false, h1 ? h1.isOpenPalm : false);

  // ==========================================
  // Dual-Hand Interaction: Two-Hand Squish or Two-Hand Stretch!
  // ==========================================
  if (h0 && h1 && c0 && c1) {
    const w0 = clientToWorld(c0.x, c0.y);
    const w1 = clientToWorld(c1.x, c1.y);
    const midX = THREE.MathUtils.clamp((w0.x + w1.x) * 0.5, -bounds.halfW, bounds.halfW);
    const midY = THREE.MathUtils.clamp((w0.y + w1.y) * 0.5, bounds.floorY, bounds.ceilY);
    const handGap = Math.hypot(w1.x - w0.x, w1.y - w0.y);
    const distToMid = Math.hypot(midX - state.x, midY - state.y);

    if (isTwoHandPlaying || (distToMid < 1.65 && handGap < 3.2)) {
      isTwoHandPlaying = true;
      isHandGrabbing = false;
      isHandFingerDragging = false;
      wakeFromSleep();
      state.action = 'grabbed';
      state.vx = 0;
      state.vy = 0;
      state.x = THREE.MathUtils.lerp(state.x, midX, 0.45);
      state.y = THREE.MathUtils.lerp(state.y, midY, 0.45);

      const dirX = w1.x - w0.x;
      const dirY = w1.y - w0.y;
      const dirLen = Math.max(0.05, Math.hypot(dirX, dirY));
      const nx = dirX / dirLen;
      const ny = dirY / dirLen;

      if (h0.isPinching || h1.isPinching || handGap > 1.75) {
        // Two-hand stretch: pull slime wide between both hands!
        jellyUniforms.uPullDir.value.set(nx, ny, 0.05).normalize();
        pullTargetAmount = THREE.MathUtils.clamp((handGap - 1.1) * 0.85, 0.25, 1.55);
        touchTargetPower[0] = 0.4;
        touchTargetPower[1] = 0.4;
        jellyUniforms.uTouchPos.value[0].set(-nx * 0.8, -ny * 0.8, 0.5);
        jellyUniforms.uTouchPos.value[1].set(nx * 0.8, ny * 0.8, 0.5);
        setSpeech('우와아~ 양손으로 쭉 늘어난다! 🫧');
      } else {
        // Two-hand squish: press both sides inward!
        pullTargetAmount = 0.0;
        const squishPower = THREE.MathUtils.clamp((1.9 - handGap) * 1.15, 0.55, 1.35);
        jellyUniforms.uTouchPos.value[0].set(-nx * 0.9, -ny * 0.9, 0.45);
        jellyUniforms.uTouchPos.value[1].set(nx * 0.9, ny * 0.9, 0.45);
        touchTargetPower[0] = squishPower;
        touchTargetPower[1] = squishPower;
        state.sx = THREE.MathUtils.lerp(state.sx, 0.78, 0.35);
        state.sy = THREE.MathUtils.lerp(state.sy, 1.28, 0.35);
        setSpeech('으앙 양손 찌부~ 말랑말랑! 💖');
      }

      if (now - lastHandPokeMs > 420) {
        lastHandPokeMs = now;
        asmrAudio.playPress(0.6);
        spawnParticle('heart');
      }
      return;
    }
  }

  if (isTwoHandPlaying) {
    releaseHandState();
    return;
  }

  // ==========================================
  // Single-Hand Interaction
  // ==========================================
  const { isPinching, isOpenPalm, isPeace, isFist, indexClient } = h0;
  const isGrabGesture = isPinching || isFist;
  const activeClient = isOpenPalm ? palmClient : indexClient;

  // ✌️ Peace Sign Pose Reaction (Jump + Sparkles for AR Selfies!)
  if (isPeace && now - lastPeaceMs > 1400) {
    lastPeaceMs = now;
    wakeFromSleep();
    state.action = 'fall';
    state.vy = 5.4;
    state.vx = (Math.random() - 0.5) * 1.6;
    applySquash(0.75);
    setMoodStatus('happy');
    setSpeech('브이~! 같이 인증샷 찍자! 📸✨');
    spawnParticle('star');
    spawnParticle('heart');
    asmrAudio.playUnlockChime();
  }

  const worldPt = clientToWorld(activeClient.x, activeClient.y);
  const clampedX = THREE.MathUtils.clamp(worldPt.x, -bounds.halfW, bounds.halfW);
  const clampedY = THREE.MathUtils.clamp(worldPt.y, bounds.floorY, bounds.ceilY);
  const safeDt = Math.max(0.008, dt);

  if (prevHandWorld.lengthSq() === 0) {
    prevHandWorld.set(clampedX, clampedY);
  } else {
    const instVx = (clampedX - prevHandWorld.x) / safeDt;
    const instVy = (clampedY - prevHandWorld.y) / safeDt;
    handWorldVel.lerp(new THREE.Vector2(instVx, instVy), 0.62);
    prevHandWorld.set(clampedX, clampedY);
  }

  const distToSlime = Math.hypot(worldPt.x - state.x, worldPt.y - state.y);
  const handSpeed = handWorldVel.length();

  // 0a) Falling Juggle / Palm Bounce: If slime falls onto your hand, bounce it upward!
  if (state.action === 'fall' && state.vy < -0.3 && distToSlime < 1.35 && worldPt.y <= state.y + 0.45) {
    lastPalmBounceMs = now;
    state.vy = Math.max(6.2, Math.abs(state.vy) * 0.85 + Math.max(0, handWorldVel.y * 0.65));
    state.vx = THREE.MathUtils.clamp((state.x - worldPt.x) * 3.0 + handWorldVel.x * 0.45, -8, 8);
    applySquash(1.34);
    setMoodStatus('happy');
    setSpeech('통통! 더 높이 튕겨줘~ 🫧');
    asmrAudio.playPress(0.75);
    spawnParticle('bubble');
    jellyUniforms.uTouchPos.value[0].set(0, -0.85, 0.35);
    touchTargetPower[0] = 1.1;
    return;
  }

  // 0b) Fast Hand Slap / Hit: Swatting the slime hard knocks it flying with a juicy squash!
  if (!isHandGrabbing && !isHandFingerDragging && !isGrabGesture && distToSlime < 1.1 && handSpeed > 6.8 && now - lastHandPokeMs > 300) {
    lastHandPokeMs = now;
    wakeFromSleep();
    state.action = 'fall';
    state.vx = THREE.MathUtils.clamp(handWorldVel.x * 1.05, -12, 12);
    state.vy = THREE.MathUtils.clamp(handWorldVel.y * 0.95 + 3.4, -6, 12);
    applySquash(0.60);
    setMoodStatus('grabbed');
    setSpeech('으앗! 날아간다~ 탱글!');
    asmrAudio.playPress(0.95);
    spawnParticle('star');
    spawnParticle('bubble');
    jellyUniforms.uTouchPos.value[0].set(
      THREE.MathUtils.clamp((worldPt.x - state.x) * 1.4, -0.8, 0.8),
      THREE.MathUtils.clamp((worldPt.y - state.y) * 1.4, -0.8, 0.8),
      0.9
    );
    touchTargetPower[0] = 1.35;
    jellyUniforms.uPullDir.value.set(state.vx, state.vy, 0.1).normalize();
    pullTargetAmount = 0.9;
    setTimeout(() => {
      if (!isHandGrabbing && !isHandFingerDragging) pullTargetAmount = 0.0;
    }, 130);
    return;
  }

  // 1) Pinch or Fist Grab & Elastic Stretch / Drag / Toss (Higher priority & generous catch radius!)
  if (isGrabGesture && (isHandGrabbing || distToSlime < 1.95)) {
    isHandFingerDragging = false;
    if (!isHandGrabbing) {
      isHandGrabbing = true;
      wakeFromSleep();
      state.action = 'grabbed';
      state.vx = 0;
      state.vy = 0;
      applySquash(1.26);
      setMoodStatus('grabbed');
      setSpeech('앗! 손에 꽉 잡혔다~ 탱글!');
      asmrAudio.playPress(0.78);
      spawnParticle('bubble');
      touchTargetPower[0] = 1.0;
      jellyUniforms.uTouchPos.value[0].set(0, 0.15, 1.0);
    } else {
      // Stretch toward grabbing hand and follow smoothly!
      applySlimeStretchToward(clampedX, clampedY, 1.45);
      state.x = THREE.MathUtils.lerp(state.x, clampedX, 0.60);
      state.y = THREE.MathUtils.lerp(state.y, clampedY, 0.60);
      state.rotZ = THREE.MathUtils.clamp(-handWorldVel.x * 0.04, -0.35, 0.35);
    }
    return;
  }

  if (isHandGrabbing && !isGrabGesture) {
    releaseHandState();
    return;
  }

  // 0c) Gentle Head Petting: Rubbing top of slime slowly makes it purr with hearts!
  if (
    !isHandGrabbing &&
    !isGrabGesture &&
    distToSlime < 0.95 &&
    worldPt.y > state.y + 0.12 &&
    handSpeed > 0.45 &&
    handSpeed <= 4.5
  ) {
    setFace('closed');
    jellyUniforms.uTouchPos.value[0].set(
      THREE.MathUtils.clamp((worldPt.x - state.x) * 1.2, -0.6, 0.6),
      0.85,
      0.45
    );
    touchTargetPower[0] = 0.55;
    if (now - lastPetMs > 480) {
      lastPetMs = now;
      wakeFromSleep();
      applySquash(1.12);
      setMoodStatus('happy');
      setSpeech('쓰담쓰담 기분 최고야~ 💕');
      spawnParticle('heart');
      asmrAudio.playPress(0.38);
    }
    return;
  }

  // 2) Open Palm Perch & Upward Tap-Bounce (톡톡 치면 위로 올라감!)
  if (isOpenPalm) {
    isHandFingerDragging = false;
    pullTargetAmount = 0.0;
    const palmTargetY = THREE.MathUtils.clamp(clampedY + 0.34, bounds.floorY, bounds.ceilY);
    if (
      state.action !== 'hand_palm' &&
      now - lastPalmBounceMs > 320 &&
      Math.hypot(clampedX - state.x, palmTargetY - state.y) < 1.8
    ) {
      wakeFromSleep();
      state.action = 'hand_palm';
      applySquash(1.16);
      setMoodStatus('happy');
      setSpeech('손바닥 위! 위로 톡톡 쳐봐~ 🫧');
      spawnParticle('heart');
      asmrAudio.playPress(0.5);
    }
    if (state.action === 'hand_palm') {
      // Tap/lift palm upward -> launch slime upward!
      if (handWorldVel.y > 1.85 && now - lastPalmBounceMs > 260) {
        lastPalmBounceMs = now;
        state.action = 'fall';
        state.vy = THREE.MathUtils.clamp(handWorldVel.y * 1.15 + 4.8, 5.8, 11.0);
        state.vx = THREE.MathUtils.clamp(handWorldVel.x * 0.45, -6, 6);
        applySquash(1.32);
        setMoodStatus('happy');
        setSpeech('폴짝! 톡톡 더 올려봐~ ✨');
        asmrAudio.playPress(0.75);
        spawnParticle('bubble');
        spawnParticle('star');
        return;
      }
      state.x = THREE.MathUtils.lerp(state.x, clampedX, Math.min(1, dt * 16));
      state.y = THREE.MathUtils.lerp(state.y, palmTargetY, Math.min(1, dt * 16));
      state.vx = 0;
      state.vy = 0;
      touchTargetPower[0] = 0.0;
      return;
    }
  } else if (state.action === 'hand_palm') {
    state.action = 'fall';
  }

  // 3) Single-Finger Touch & Elastic Stretch Pull (Pull slime with index finger!)
  const touchRadius = isHandFingerDragging ? 1.85 : 0.95;
  if (distToSlime < touchRadius) {
    if (!isHandFingerDragging) {
      isHandFingerDragging = true;
      wakeFromSleep();
      state.action = 'grabbed';
      state.vx = 0;
      state.vy = 0;
      applySquash(1.18);
      setMoodStatus('grabbed');
      asmrAudio.playPress(0.65);
      spawnParticle('bubble');
    } else {
      // Slime stretches out toward the pulling finger, then follows!
      applySlimeStretchToward(clampedX, clampedY, 1.45);
      state.x = THREE.MathUtils.lerp(state.x, clampedX, 0.28);
      state.y = THREE.MathUtils.lerp(state.y, clampedY, 0.28);
      state.rotZ = THREE.MathUtils.clamp(-handWorldVel.x * 0.035, -0.32, 0.32);
    }

    const rect = canvas.getBoundingClientRect();
    pointerNDC.x = ((indexClient.x - rect.left) / rect.width) * 2 - 1;
    pointerNDC.y = -((indexClient.y - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, camera);
    const hits = raycaster.intersectObject(slimeBody, false);

    if (hits.length > 0) {
      activeTouchLocal.copy(hits[0].point);
      slimeBody.worldToLocal(activeTouchLocal);
    } else {
      activeTouchLocal.set(
        THREE.MathUtils.clamp((worldPt.x - state.x) * 1.5, -0.8, 0.8),
        THREE.MathUtils.clamp((worldPt.y - state.y) * 1.5, -0.8, 0.8),
        0.9
      );
    }
    jellyUniforms.uTouchPos.value[0].lerp(activeTouchLocal, 0.75);
    touchTargetPower[0] = 1.05;

    if (now - lastHandPokeMs > 300 && handSpeed > 2.2) {
      lastHandPokeMs = now;
      spawnParticle('bubble');
    }
  } else if (isHandFingerDragging) {
    releaseHandState();
  } else if (!isDragging) {
    touchTargetPower[0] = 0.0;
    pullTargetAmount = 0.0;
  }
}

async function enableHandPlay() {
  handTracker.setEnabled(true);
  // Bring slime off the wall into center play area when AR hand play starts
  if (state.action === 'climb') {
    state.action = 'idle';
    state.rotZ = 0;
    state.x = THREE.MathUtils.clamp(state.x, -1.0, 1.0);
    state.y = bounds.floorY;
  }
  if (btnArHand) {
    btnArHand.classList.add('active');
  }
  const ok = await handTracker.init();
  if (ok && isArModeActive) {
    if (btnArHand) btnArHand.textContent = '🖐️ 손놀이 ON';
    showToast('🖐️ 카메라에 손을 비춰 말랑이를 찌르거나 손바닥에 올려보세요!');
  } else {
    handTracker.setEnabled(false);
    if (btnArHand) {
      btnArHand.classList.remove('active');
      btnArHand.textContent = '🖐️ 손놀이';
    }
  }
}

async function stopArCamera() {
  handTracker.setEnabled(false);
  hideHandCursor();
  releaseHandState();
  if (btnArHand) {
    btnArHand.classList.remove('active');
    btnArHand.textContent = '🖐️ 손놀이';
  }
  if (arMediaStream) {
    arMediaStream.getTracks().forEach((track) => track.stop());
    arMediaStream = null;
  }
  if (arVideo) {
    arVideo.srcObject = null;
    arVideo.classList.remove('mirrored');
  }
  isArModeActive = false;
  document.body.classList.remove('ar-active');
  if (btnArToggle) {
    btnArToggle.classList.remove('active');
    btnArToggle.innerHTML = '<span>📷 AR</span>';
  }
  ambientLight.intensity = 0.92;
  setTimeout(handleResize, 50);
}

async function startArCamera(facing = arFacingMode) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showToast('카메라 AR은 HTTPS(또는 Safari/Chrome) 환경에서만 작동합니다.');
    return;
  }

  // Stop existing stream cleanly when switching cameras
  if (arMediaStream) {
    arMediaStream.getTracks().forEach((track) => track.stop());
    arMediaStream = null;
  }

  arFacingMode = facing;
  const isFront = arFacingMode === 'user';

  try {
    arMediaStream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: { ideal: arFacingMode },
        width: { ideal: 1280 }
      },
      audio: false
    });
    if (arVideo) {
      arVideo.srcObject = arMediaStream;
      arVideo.classList.toggle('mirrored', isFront);
      await arVideo.play();
    }
    handTracker.setMirrored(isFront);
    isArModeActive = true;
    document.body.classList.add('ar-active');
    if (btnArToggle) {
      btnArToggle.classList.add('active');
      btnArToggle.innerHTML = '<span>✕ AR</span>';
    }
    ambientLight.intensity = 1.25; // Boost indoor visibility in AR
    setTimeout(handleResize, 50);
    setSpeech('손바닥이나 손가락을 카메라 앞에 대봐! 🫧');
    enableHandPlay();
  } catch {
    stopArCamera();
    showToast('카메라 권한이 거부되었거나 인앱 브라우저입니다. Safari/Chrome으로 열어 주세요!');
  }
}

if (btnArHand) {
  btnArHand.addEventListener('click', () => {
    if (handTracker.isEnabled()) {
      handTracker.setEnabled(false);
      hideHandCursor();
      releaseHandState();
      btnArHand.classList.remove('active');
      btnArHand.textContent = '🖐️ 손놀이';
      showToast('손 추적을 잠시 껐어요.');
    } else {
      enableHandPlay();
    }
  });
}

if (btnArFlip) {
  btnArFlip.addEventListener('click', () => {
    const nextFacing = arFacingMode === 'environment' ? 'user' : 'environment';
    startArCamera(nextFacing);
    showToast(nextFacing === 'user' ? '🤳 전면 카메라로 전환했어요' : '📷 후면 카메라로 전환했어요');
  });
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

if (btnArExit) {
  btnArExit.addEventListener('click', () => {
    stopArCamera();
    showToast('AR 모드를 종료했어요.');
  });
}

if (btnArSnap) {
  btnArSnap.addEventListener('click', () => {
    if (!arVideo || !isArModeActive) return;
    renderer.render(scene, camera);

    const w = window.innerWidth;
    const h = window.innerHeight;
    const snap = document.createElement('canvas');
    snap.width = w * 2;
    snap.height = h * 2;
    const ctx = snap.getContext('2d');

    // Draw camera video feed covering canvas (mirror horizontally if front camera)
    const vw = arVideo.videoWidth || w;
    const vh = arVideo.videoHeight || h;
    const scale = Math.max(snap.width / vw, snap.height / vh);
    const dw = vw * scale;
    const dh = vh * scale;
    ctx.save();
    if (arFacingMode === 'user') {
      ctx.translate(snap.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(arVideo, (snap.width - dw) / 2, (snap.height - dh) / 2, dw, dh);
    ctx.restore();

    // Composite WebGL slime on top
    ctx.drawImage(canvas, 0, 0, snap.width, snap.height);

    snap.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File([blob], `mallang-ar-${getTodayStr()}.png`, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: '말랑이 AR 인증샷' });
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `mallang-ar-${getTodayStr()}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
      showToast('📸 AR 인증샷이 저장되었어요!');
    }, 'image/png');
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
      .register('./sw.js?v=69')
      .then((reg) => {
        reg.update().catch(() => {});
      })
      .catch(() => {});
  });
}
