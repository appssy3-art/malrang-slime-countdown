// ==========================================
// Game Content Data:
// 1. Slime Bases (4 textures) & Color Palette (6 colors)
// 2. 3D Inner Parts (5 core + 3 unlockable special parts)
// 3. 12 Hidden Slime Recipes (Collection Book)
// 4. 20 Daily Customer Orders (Deterministic by YYYY-MM-DD hash)
// 5. Once-a-Day Fortune Prescription (Coupang Partners search links)
// ==========================================

export const SLIME_BASES = [
  { id: 'clear', name: '클리어', nameEn: 'Clear', icon: '💧', desc: '투명하고 맑은 물젤리' },
  { id: 'butter', name: '버터', nameEn: 'Butter', icon: '🧈', desc: '부드럽고 포근한 모찌' },
  { id: 'crunchy', name: '크런치', nameEn: 'Crunchy', icon: '🍬', desc: '바삭바삭 파츠 가득' },
  { id: 'glossy', name: '글로시', nameEn: 'Glossy', icon: '✨', desc: '윤기 좔좔 캔디 코팅' }
];

export const SLIME_COLORS = [
  { hex: '#3af0c6', name: '민트 소다', nameEn: 'Mint Soda' },
  { hex: '#fda4af', name: '딸기 우유', nameEn: 'Strawberry Pink' },
  { hex: '#fde047', name: '레몬 샤벳', nameEn: 'Lemon Sherbet' },
  { hex: '#38bdf8', name: '바다 소다', nameEn: 'Ocean Blue' },
  { hex: '#8b5cf6', name: '밤하늘 보라', nameEn: 'Cosmic Purple' },
  { hex: '#fb923c', name: '피치 자몽', nameEn: 'Peach Coral' }
];

export const SLIME_PARTS = [
  { id: 'star', name: '별사탕', nameEn: 'Star', icon: '⭐', color: 0xffe066 },
  { id: 'heart', name: '러브하트', nameEn: 'Heart', icon: '💖', color: 0xff6b9d },
  { id: 'marble', name: '유리구슬', nameEn: 'Marble', icon: '🔮', color: 0x7dd3fc },
  { id: 'pearl', name: '진주알', nameEn: 'Pearl', icon: '🫧', color: 0xffffff },
  { id: 'cube', name: '젤리큐브', nameEn: 'Cube', icon: '🧊', color: 0xa7f3d0 },
  { id: 'lemon', name: '상큼레몬', nameEn: 'Lemon', icon: '🍋', color: 0xfef08a, special: true },
  { id: 'clover', name: '네잎클로버', nameEn: 'Clover', icon: '🍀', color: 0x4ade80, special: true },
  { id: 'crown', name: '골드왕관', nameEn: 'Crown', icon: '👑', color: 0xfbbf24, special: true }
];

// 12 Achievable Recipes using the exact 4 bases, 6 colors, and 3 selected parts
export const RECIPES = [
  {
    id: 'mint_soda',
    name: '민트 별사탕 소다',
    icon: '🥤',
    base: 'clear',
    color: '#3af0c6',
    parts: ['star', 'heart', 'pearl'],
    hint: '투명한 민트 젤리에 별사탕, 하트, 진주알이 퐁당!'
  },
  {
    id: 'space',
    name: '우주 은하수 젤리',
    icon: '🌌',
    base: 'clear',
    color: '#8b5cf6',
    parts: ['star', 'marble', 'pearl'],
    hint: '투명한 밤하늘 보라에 별과 유리구슬, 진주가 떠 있다'
  },
  {
    id: 'straw',
    name: '딸기 우유 푸딩',
    icon: '🍓',
    base: 'butter',
    color: '#fda4af',
    parts: ['heart', 'pearl', 'pearl'],
    hint: '분홍 버터 베이스에 하트 하나와 진주알 두 개'
  },
  {
    id: 'sea',
    name: '바다 유리 조각',
    icon: '🌊',
    base: 'glossy',
    color: '#38bdf8',
    parts: ['marble', 'marble', 'cube'],
    hint: '윤기 나는 파란 글로시에 유리구슬 두 개와 각진 큐브'
  },
  {
    id: 'lemon_pop',
    name: '상큼 레몬 스파클',
    icon: '🍋',
    base: 'clear',
    color: '#fde047',
    parts: ['star', 'cube', 'cube'],
    hint: '투명한 노란 레몬 젤리에 별 하나와 얼음 큐브 두 개'
  },
  {
    id: 'peach_crunch',
    name: '피치 크런치 사탕',
    icon: '🍑',
    base: 'crunchy',
    color: '#fb923c',
    parts: ['heart', 'star', 'cube'],
    hint: '바삭한 피치 크런치에 하트, 별, 큐브를 하나씩!'
  },
  {
    id: 'aurora_pearl',
    name: '인어공주 진주조개',
    icon: '🧜‍♀️',
    base: 'glossy',
    color: '#3af0c6',
    parts: ['pearl', 'pearl', 'marble'],
    hint: '반짝이는 민트 글로시에 진주알 두 개와 유리구슬 하나'
  },
  {
    id: 'love_potion',
    name: '큐피드의 사랑 묘약',
    icon: '💘',
    base: 'clear',
    color: '#fda4af',
    parts: ['heart', 'heart', 'star'],
    hint: '투명한 분홍 물젤리에 하트 두 개와 별사탕 한 알'
  },
  {
    id: 'honey_butter',
    name: '허니 버터 슈가볼',
    icon: '🍯',
    base: 'butter',
    color: '#fde047',
    parts: ['star', 'star', 'pearl'],
    hint: '노란 버터 모찌 속에 별사탕 두 개와 진주알 하나'
  },
  {
    id: 'ice_crystal',
    name: '북극 얼음 크리스탈',
    icon: '❄️',
    base: 'crunchy',
    color: '#38bdf8',
    parts: ['cube', 'cube', 'cube'],
    hint: '바삭한 파란 크런치에 각진 젤리큐브만 세 개 가득!'
  },
  {
    id: 'dream_cloud',
    name: '자정 꿈나라 구름',
    icon: '🌙',
    base: 'butter',
    color: '#8b5cf6',
    parts: ['star', 'heart', 'marble'],
    hint: '포근한 보라 버터에 별, 하트, 유리구슬이 사이좋게'
  },
  {
    id: 'sunset_candy',
    name: '노을빛 유리사탕',
    icon: '🌅',
    base: 'glossy',
    color: '#fb923c',
    parts: ['marble', 'heart', 'heart'],
    hint: '윤기 나는 피치 글로시에 유리구슬 하나와 하트 두 개'
  }
];

// 20 Daily Orders (picked deterministically via YYYY-MM-DD hash)
export const DAILY_ORDERS = [
  {
    id: 'ord_1',
    guest: '우울한 직장인 토끼',
    avatar: '🐰',
    text: '비도 오고 기분이 처지는데… 투명하고 상큼한 노란 레몬 젤리에 하트 좀 띄워줄래?',
    need: { base: 'clear', color: '#fde047', parts: ['heart'] },
    rewardPart: 'lemon'
  },
  {
    id: 'ord_2',
    guest: '잠 못 드는 밤부엉이',
    avatar: '🦉',
    text: '밤하늘처럼 깊은 보라색 투명 젤리 속에 별사탕이 반짝이는 걸 보고 싶어!',
    need: { base: 'clear', color: '#8b5cf6', parts: ['star'] },
    rewardPart: 'clover'
  },
  {
    id: 'ord_3',
    guest: '딸기 덕후 아기고양이',
    avatar: '🐱',
    text: '폭신한 분홍색 버터 말랑이에 하트랑 진주알을 넣어서 달콤하게 만들어 줘~',
    need: { base: 'butter', color: '#fda4af', parts: ['heart', 'pearl'] },
    rewardPart: 'crown'
  },
  {
    id: 'ord_4',
    guest: 'ASMR 수집가 다람쥐',
    avatar: '🐿️',
    text: '오늘은 귀가 즐거운 바삭바삭 크런치 질감에 각진 큐브 파츠가 들어간 게 땡겨!',
    need: { base: 'crunchy', parts: ['cube'] },
    rewardPart: 'lemon'
  },
  {
    id: 'ord_5',
    guest: '여름바다 아기물개',
    avatar: '🦭',
    text: '시원한 바다색 글로시 말랑이에 유리구슬이 데구르르 굴러다니면 좋겠어!',
    need: { base: 'glossy', color: '#38bdf8', parts: ['marble'] },
    rewardPart: 'clover'
  },
  {
    id: 'ord_6',
    guest: '시험 끝난 햄스터',
    avatar: '🐹',
    text: '드디어 시험 끝!! 상큼한 민트 소다색 말랑이에 별사탕 넣어 축하해 줘!',
    need: { color: '#3af0c6', parts: ['star'] },
    rewardPart: 'crown'
  },
  {
    id: 'ord_7',
    guest: '피치 공주 푸들',
    avatar: '🐩',
    text: '반짝반짝 윤기 나는 피치 자몽색 글로시 젤리에 하트 파츠를 꼭 넣어줘!',
    need: { base: 'glossy', color: '#fb923c', parts: ['heart'] },
    rewardPart: 'lemon'
  },
  {
    id: 'ord_8',
    guest: '구름 위 아기곰',
    avatar: '🐻‍❄️',
    text: '부드러운 버터 베이스에 진주알이 콕콕 박힌 말랑이를 만지면서 낮잠 자고 싶어.',
    need: { base: 'butter', parts: ['pearl'] },
    rewardPart: 'clover'
  },
  {
    id: 'ord_9',
    guest: '얼음왕국 펭귄',
    avatar: '🐧',
    text: '파란색 크런치 슬라임에 시원한 얼음 큐브를 넣어서 아삭하게 만들어 줘!',
    need: { base: 'crunchy', color: '#38bdf8', parts: ['cube'] },
    rewardPart: 'crown'
  },
  {
    id: 'ord_10',
    guest: '마법학교 아기여우',
    avatar: '🦊',
    text: '신비로운 보라색 말랑이에 유리구슬과 별사탕을 함께 섞어 주겠니?',
    need: { color: '#8b5cf6', parts: ['marble', 'star'] },
    rewardPart: 'lemon'
  },
  {
    id: 'ord_11',
    guest: '월요병 걸린 판다',
    avatar: '🐼',
    text: '눈이 번쩍 뜨이게 바삭한 노란색 크런치 말랑이에 별사탕 좀 넣어줘!',
    need: { base: 'crunchy', color: '#fde047', parts: ['star'] },
    rewardPart: 'clover'
  },
  {
    id: 'ord_12',
    guest: '고백 앞둔 아기오리',
    avatar: '🐥',
    text: '투명한 핑크빛 클리어 말랑이 속에 하트가 둥둥 떠다니게 해줘!',
    need: { base: 'clear', color: '#fda4af', parts: ['heart'] },
    rewardPart: 'crown'
  },
  {
    id: 'ord_13',
    guest: '보석상 까마귀',
    avatar: '🐦‍⬛',
    text: '번쩍번쩍 글로시 베이스에 진주알과 유리구슬이 같이 들어간 보석 말랑이 부탁해!',
    need: { base: 'glossy', parts: ['pearl', 'marble'] },
    rewardPart: 'lemon'
  },
  {
    id: 'ord_14',
    guest: '캠핑 온 너구리',
    avatar: '🦝',
    text: '모닥불처럼 따뜻한 피치 오렌지색에 별사탕이 들어간 말랑이를 주물러 보고 싶어.',
    need: { color: '#fb923c', parts: ['star'] },
    rewardPart: 'clover'
  },
  {
    id: 'ord_15',
    guest: '민초단 아기수달',
    avatar: '🦦',
    text: '민트색 버터 말랑이에 큐브 파츠를 넣어서 민트초코칩 아이스크림처럼 만들어 줘!',
    need: { base: 'butter', color: '#3af0c6', parts: ['cube'] },
    rewardPart: 'crown'
  },
  {
    id: 'ord_16',
    guest: '우주비행사 시바견',
    avatar: '🐕',
    text: '투명한 클리어 베이스에 유리구슬을 넣어서 무중력 행성처럼 굴러가게 해줘!',
    need: { base: 'clear', parts: ['marble'] },
    rewardPart: 'lemon'
  },
  {
    id: 'ord_17',
    guest: '디저트 셰프 쿼카',
    avatar: '🦘',
    text: '노란 버터 베이스에 별사탕을 넣은 달콤한 커스터드 푸딩 말랑이 주문할게요!',
    need: { base: 'butter', color: '#fde047', parts: ['star'] },
    rewardPart: 'clover'
  },
  {
    id: 'ord_18',
    guest: '비눗방울 요정 나비',
    avatar: '🦋',
    text: '하늘색 투명 클리어 젤리에 진주알이 포르르 떠오르는 걸 보고 싶어!',
    need: { base: 'clear', color: '#38bdf8', parts: ['pearl'] },
    rewardPart: 'crown'
  },
  {
    id: 'ord_19',
    guest: '파티 플래너 토이푸들',
    avatar: '🐶',
    text: '화려한 분홍 크런치 말랑이에 별과 하트를 둘 다 넣어서 파티 분위기를 내줘!',
    need: { base: 'crunchy', color: '#fda4af', parts: ['star', 'heart'] },
    rewardPart: 'lemon'
  },
  {
    id: 'ord_20',
    guest: '힐링이 필요한 코알라',
    avatar: '🐨',
    text: '윤기 나는 민트 글로시 말랑이에 하트 하나 넣어서 내 마음을 토닥여 줘.',
    need: { base: 'glossy', color: '#3af0c6', parts: ['heart'] },
    rewardPart: 'clover'
  }
];

export function hashDateString(dateStr) {
  let h = 2166136261;
  for (let i = 0; i < dateStr.length; i++) {
    h ^= dateStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function getTodayOrder(dateStr) {
  const idx = hashDateString(dateStr) % DAILY_ORDERS.length;
  return DAILY_ORDERS[idx];
}

export function getTodayHintRecipe(dateStr, unlockedIds = []) {
  const locked = RECIPES.filter((r) => !unlockedIds.includes(r.id));
  const pool = locked.length > 0 ? locked : RECIPES;
  const idx = hashDateString(dateStr + '_hint') % pool.length;
  return pool[idx];
}

// ==========================================
// 5. Once-a-Day Fortune Prescription (Official Coupang Partners Tracking Links)
// - Link 1: Maltesers Milk Chocolate Bucket 465g -> https://link.coupang.com/a/i6oWh7ZHnE
// - Link 2: Top Fruit Fudge Mango Jelly (Rocket Delivery) -> https://link.coupang.com/a/i6o6HYi89k
// ==========================================
export const FORTUNE_PRESCRIPTIONS = [
  {
    id: 'maltesers_bucket',
    keywords: ['짜증', '화나', '열받', '스트레스', '야근', '피곤', '출근', '힘들', '지쳐', '월요', '초코'],
    badge: '🍫 말랑이의 극약 처방 (몰티져스 밀크초콜릿 버켓)',
    message: '스트레스엔 입안에서 바삭! 터지는 몰티져스 초코볼 한 주먹이 특효약! 그냥 먹어도, 우유에 말아 먹어도 피로가 싹 녹아요.',
    ctaText: '🪣 로켓배송 몰티져스 밀크초콜릿 버켓 보러가기',
    url: 'https://link.coupang.com/a/i6oWh7ZHnE'
  },
  {
    id: 'topfruit_mango_jelly',
    keywords: ['우울', '심심', '배고', '간식', '달달', '젤리', '과일', '답답', '공부', '시험', '졸려'],
    badge: '🥭 말랑이의 쫀득 과즙 처방 (탑후르츠 퍼지 망고젤리)',
    message: '말랑이를 주무르다 보니 진짜 쫀득한 망고 과즙 젤리가 땡기지 않나요? 리뷰 2만 개 돌파한 인스타 대란 망고젤리!',
    ctaText: '🥭 로켓배송 탑후르츠 퍼지 망고젤리 특가 보기',
    url: 'https://link.coupang.com/a/i6o6HYi89k'
  }
];

export function pickFortunePrescription(userText = '', dateStr = '') {
  if (userText) {
    for (const item of FORTUNE_PRESCRIPTIONS) {
      if (item.keywords.some((kw) => userText.includes(kw))) {
        return item;
      }
    }
  }
  const idx = hashDateString(dateStr || 'default') % FORTUNE_PRESCRIPTIONS.length;
  return FORTUNE_PRESCRIPTIONS[idx];
}

