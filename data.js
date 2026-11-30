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
