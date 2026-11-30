// ==========================================
// Game Content Data:
// 1. 3 Clean Slime Bases & 6 Vivid Candy Colors
// 2. 8 Collectible 3D Head Accessories (Unlocked via Jelly Capsules)
// 3. Witty Detox Reactions
// 4. Once-a-Day Fortune Prescription (User's Real Coupang Partners Links)
// ==========================================

export const SLIME_BASES = [
  { id: 'clear', name: '물젤리', icon: '💧', desc: '맑고 투명한 젤리' },
  { id: 'butter', name: '모찌버터', icon: '🧈', desc: '포근하고 매트한 모찌' },
  { id: 'glossy', name: '캔디광택', icon: '✨', desc: '유리알처럼 반짝!' }
];

export const SLIME_COLORS = [
  { hex: '#3af0c6', name: '민트 소다' },
  { hex: '#fda4af', name: '딸기 우유' },
  { hex: '#fde047', name: '레몬 샤벳' },
  { hex: '#38bdf8', name: '바다 소다' },
  { hex: '#8b5cf6', name: '밤하늘 보라' },
  { hex: '#fb923c', name: '피치 자몽' }
];

export const SLIME_HATS = [
  { id: 'sprout', name: '파릇 새싹', icon: '🌱', rarity: '귀여움', desc: '머리 위에 뿅! 자라난 작은 새싹' },
  { id: 'ribbon', name: '핑크 리본', icon: '🎀', rarity: '러블리', desc: '선물처럼 묶어준 상큼한 리본' },
  { id: 'sunglasses', name: '힙한 선글라스', icon: '🕶️', rarity: '스웨그', desc: '쓰는 순간 시크해지는 블랙 선글라스' },
  { id: 'crown', name: '골드 왕관', icon: '👑', rarity: '레전드', desc: '오늘의 주인공에게만 허락된 미니 왕관' },
  { id: 'halo', name: '천사링', icon: '😇', rarity: '희귀', desc: '말랑이 머리 위에 둥둥 떠 있는 빛나는 링' },
  { id: 'headphones', name: 'ASMR 헤드셋', icon: '🎧', rarity: '인싸', desc: '음악 감상 중인 힙스터 말랑이' },
  { id: 'star_pin', name: '별빛 머리핀', icon: '🌟', rarity: '반짝', desc: '밤하늘의 별을 따서 꽂은 황금 핀' },
  { id: 'tophat', name: '꼬마 신사 모자', icon: '🎩', rarity: '클래식', desc: '예의 바른 젠틀맨 말랑이 변신' }
];

export const DETOX_REACTIONS = [
  '방금 그 스트레스, 내가 한입에 앙! 씹어먹어 버렸어! 꺼억~ 🫧',
  '나쁜 기분은 내 뱃속에서 달달한 젤리로 녹아버렸대! 이제 개운하지? ✨',
  '에잇, 그런 일로 속상해하지 마! 내가 대신 다 먹어치웠으니까 오늘은 푹 쉬어~ 💖',
  '후후, 내가 다 삼켰으니 내일부터는 좋은 일만 통통 튀어 올 거야! 🍀',
  '스트레스 소화 완료! 탱글탱글해진 기분으로 오늘도 가볍게 넘겨버리자~ 🌈'
];

export const TAROT_DECK = [
  {
    id: 'the_star',
    numeral: 'ⅩⅦ',
    title: '별 (The Star)',
    icon: '🌟',
    keyword: '뜻밖의 행운 · 반짝이는 영감',
    text: '오늘 당신에게 작은 행운이 조용히 찾아옵니다. 막혔던 일이나 고민이 의외의 계기로 술술 풀릴 조짐이 보이네요.',
    advice: '마음에 들었던 일이 있다면 오늘 가볍게 시도해 보세요.',
    luckyColor: '#3af0c6',
    luckyColorName: '민트 소다'
  },
  {
    id: 'the_sun',
    numeral: 'ⅩⅨ',
    title: '태양 (The Sun)',
    icon: '☀️',
    keyword: '자신감 · 기분 좋은 에너지',
    text: '주변 사람들 사이에서 당신의 매력이 유독 빛나는 날입니다. 묵묵히 해오던 일에서 기분 좋은 칭찬이나 보상이 따릅니다.',
    advice: '망설이지 말고 당신의 페이스를 당당하게 유지하세요.',
    luckyColor: '#fde047',
    luckyColorName: '레몬 샤벳'
  },
  {
    id: 'the_moon',
    numeral: 'ⅩⅧ',
    title: '달 (The Moon)',
    icon: '🌙',
    keyword: '직관 · 감성 충전',
    text: '남들의 시선보다 내 안의 목소리에 귀 기울여야 하는 날입니다. 감성이 예민해질 수 있지만, 그만큼 좋은 아이디어가 떠오릅니다.',
    advice: '오늘은 무리한 약속보다 나만의 조용한 휴식이 보약입니다.',
    luckyColor: '#8b5cf6',
    luckyColorName: '밤하늘 보라'
  },
  {
    id: 'the_lovers',
    numeral: 'Ⅵ',
    title: '연인 (The Lovers)',
    icon: '💖',
    keyword: '좋은 인연 · 따뜻한 대화',
    text: '누군가와의 짧은 대화 속에서 큰 위로나 설렘을 얻게 됩니다. 연락이 뜸했던 반가운 사람에게 먼저 안부를 물어봐도 좋아요.',
    advice: '솔직한 감정 표현이 오늘의 관계를 한층 부드럽게 만듭니다.',
    luckyColor: '#fda4af',
    luckyColorName: '딸기 우유'
  },
  {
    id: 'the_chariot',
    numeral: 'Ⅶ',
    title: '전차 (The Chariot)',
    icon: '🌊',
    keyword: '추진력 · 시원한 돌파',
    text: '미뤄왔던 숙제나 업무를 단숨에 끝내기에 완벽한 타이밍입니다. 고민만 하던 일에 첫 발을 떼면 생각보다 빠르게 진전이 있습니다.',
    advice: '완벽주의는 잠시 내려놓고 일단 시작하는 데 집중하세요.',
    luckyColor: '#38bdf8',
    luckyColorName: '바다 소다'
  },
  {
    id: 'temperance',
    numeral: 'ⅩⅣ',
    title: '절제 (Temperance)',
    icon: '🍑',
    keyword: '균형 · 지혜로운 소비',
    text: '일과 휴식, 감정과 이성 사이의 밸런스가 아주 편안하게 잡히는 하루입니다. 충동적인 결정만 피하면 모든 게 순조롭습니다.',
    advice: '따뜻한 음료 한 잔 마시며 한 템포 쉬어가는 여유를 가져보세요.',
    luckyColor: '#fb923c',
    luckyColorName: '피치 자몽'
  },
  {
    id: 'wheel_fortune',
    numeral: 'Ⅹ',
    title: '운명의 수레바퀴',
    icon: '🍀',
    keyword: '기분 좋은 전환점 · 타이밍',
    text: '지루하던 일상에 산뜻한 변화의 바람이 불어옵니다. 우연히 본 글이나 지나가다 들른 곳에서 좋은 힌트를 얻을 수 있습니다.',
    advice: '평소와 다른 길로 가보거나 새로운 간식을 골라보세요.',
    luckyColor: '#3af0c6',
    luckyColorName: '민트 소다'
  },
  {
    id: 'ace_cups',
    numeral: 'Ⅰ',
    title: '에이스 오브 컵',
    icon: '🫧',
    keyword: '마음의 평화 · 설레는 시작',
    text: '감정이 맑게 정화되고 기분 좋은 일들이 차곡차곡 쌓이기 시작하는 날입니다. 스스로를 조금 더 예뻐해 줘도 괜찮습니다.',
    advice: '오늘 하루 고생한 나에게 작은 달달한 선물을 건네보세요.',
    luckyColor: '#fda4af',
    luckyColorName: '딸기 우유'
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

// ==========================================
// Once-a-Day Fortune Prescription (Official Coupang Partners Tracking Links)
// - Link 1: Maltesers Milk Chocolate Bucket 465g -> https://link.coupang.com/a/i6oWh7ZHnE
// - Link 2: Top Fruit Fudge Mango Jelly (Rocket Delivery) -> https://link.coupang.com/a/i6o6HYi89k
// ==========================================
export const FORTUNE_PRESCRIPTIONS = [
  {
    id: 'maltesers_bucket',
    keywords: ['짜증', '화나', '열받', '스트레스', '야근', '피곤', '출근', '힘들', '지쳐', '월요', '초코'],
    badge: '🍫 말랑이의 당 충전 처방 (몰티져스 밀크초콜릿 버켓)',
    message: '스트레스 다 털어낸 기념! 입안에서 바삭 터지는 몰티져스 초코볼 한 주먹이면 피로가 싹 녹아요.',
    ctaText: '🪣 로켓배송 몰티져스 밀크초콜릿 버켓 보기',
    url: 'https://link.coupang.com/a/i6oWh7ZHnE'
  },
  {
    id: 'topfruit_mango_jelly',
    keywords: ['우울', '심심', '배고', '간식', '달달', '젤리', '과일', '답답', '공부', '시험', '졸려'],
    badge: '🥭 말랑이의 쫀득 과즙 처방 (탑후르츠 퍼지 망고젤리)',
    message: '말랑이를 주무르다 보니 진짜 쫀득한 망고 과즙 젤리가 땡기지 않나요? 리뷰 2만 개 돌파 인기템!',
    ctaText: '🥭 로켓배송 탑후르츠 퍼지 망고젤리 보기',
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
