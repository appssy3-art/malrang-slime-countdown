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
    numeral: 'XVII',
    title: 'THE STAR · 별',
    svgType: 'star',
    keyword: '뜻밖의 행운 · 영감',
    text: '막혀 있던 일에 조용히 빛이 스며드는 날입니다. 기대하지 않았던 곳에서 기분 좋은 소식이나 기회가 찾아옵니다.',
    advice: '마음에 담아둔 계획이 있다면 오늘 작게라도 시작해 보세요.',
    luckyColor: '#3af0c6',
    luckyColorName: '민트 소다'
  },
  {
    id: 'the_sun',
    numeral: 'XIX',
    title: 'THE SUN · 태양',
    svgType: 'sun',
    keyword: '확신 · 빛나는 성취',
    text: '당신의 존재감과 노력이 주변에 선명하게 드러나는 하루입니다. 묵묵히 해오던 일에서 만족스러운 결과를 얻게 됩니다.',
    advice: '스스로를 의심하지 말고 지금의 흐름을 당당하게 이어가세요.',
    luckyColor: '#fde047',
    luckyColorName: '레몬 샤벳'
  },
  {
    id: 'the_moon',
    numeral: 'XVIII',
    title: 'THE MOON · 달',
    svgType: 'moon',
    keyword: '직관 · 내면의 고요',
    text: '외부의 소음보다 내면의 감각이 유독 예리해지는 날입니다. 무리해서 속도를 내기보다 잠시 멈춰 방향을 가다듬기 좋습니다.',
    advice: '오늘 밤에는 불필요한 생각을 비우고 온전한 휴식을 취하세요.',
    luckyColor: '#8b5cf6',
    luckyColorName: '밤하늘 보라'
  },
  {
    id: 'the_lovers',
    numeral: 'VI',
    title: 'THE LOVERS · 연인',
    svgType: 'lovers',
    keyword: '조화 · 깊은 교감',
    text: '가까운 사람과의 대화 속에서 예상치 못한 따뜻함과 위로를 얻습니다. 진심이 담긴 한마디가 관계를 한층 단단하게 만듭니다.',
    advice: '고마웠던 사람에게 먼저 짧은 안부를 건네보세요.',
    luckyColor: '#fda4af',
    luckyColorName: '딸기 우유'
  },
  {
    id: 'the_chariot',
    numeral: 'VII',
    title: 'THE CHARIOT · 전차',
    svgType: 'chariot',
    keyword: '돌파 · 흔들림 없는 전진',
    text: '망설이던 일을 단숨에 밀어붙이기에 가장 좋은 타이밍입니다. 복잡한 계산보다 빠른 실행이 훨씬 큰 결과를 가져옵니다.',
    advice: '완벽한 준비를 기다리기보다 오늘 첫 발을 내디뎌 보세요.',
    luckyColor: '#38bdf8',
    luckyColorName: '바다 소다'
  },
  {
    id: 'temperance',
    numeral: 'XIV',
    title: 'TEMPERANCE · 절제',
    svgType: 'chalice',
    keyword: '균형 · 차분한 조율',
    text: '일과 감정 사이의 밸런스가 안정적으로 자리 잡는 하루입니다. 조급함을 내려놓을수록 원하는 답이 자연스럽게 보입니다.',
    advice: '오늘은 한 템포 늦추어 여유 있게 하루를 음미해 보세요.',
    luckyColor: '#fb923c',
    luckyColorName: '피치 자몽'
  },
  {
    id: 'wheel_fortune',
    numeral: 'X',
    title: 'WHEEL OF FORTUNE · 운명의 수레바퀴',
    svgType: 'wheel',
    keyword: '전환점 · 우연한 기회',
    text: '반복되던 일상에 산뜻한 변화의 바람이 불어옵니다. 우연한 만남이나 스쳐 지나간 문장에서 뜻밖의 힌트를 얻게 됩니다.',
    advice: '익숙한 루틴에서 벗어나 작은 새로움을 허락해 보세요.',
    luckyColor: '#3af0c6',
    luckyColorName: '민트 소다'
  },
  {
    id: 'ace_cups',
    numeral: 'I',
    title: 'ACE OF CUPS · 컵의 에이스',
    svgType: 'chalice',
    keyword: '정화 · 새로운 설렘',
    text: '무거웠던 감정이 맑게 비워지고 기분 좋은 에너지가 차오르기 시작합니다. 스스로를 조금 더 너그럽게 대하기 좋은 날입니다.',
    advice: '작은 성취에도 스스로를 아낌없이 칭찬해 주세요.',
    luckyColor: '#fda4af',
    luckyColorName: '딸기 우유'
  },
  {
    id: 'the_magician',
    numeral: 'I',
    title: 'THE MAGICIAN · 마법사',
    svgType: 'star',
    keyword: '창의성 · 현실화',
    text: '당신 안에 이미 필요한 재료와 재능이 모두 갖추어져 있습니다. 머릿속으로만 그리던 아이디어를 꺼내 놓을 때입니다.',
    advice: '가장 먼저 떠오른 직관을 믿고 메모로 남겨두세요.',
    luckyColor: '#8b5cf6',
    luckyColorName: '밤하늘 보라'
  },
  {
    id: 'the_empress',
    numeral: 'III',
    title: 'THE EMPRESS · 여황제',
    svgType: 'sun',
    keyword: '풍요 · 다정한 여유',
    text: '마음의 여유가 생기면서 주변의 아름다움이 눈에 들어오는 날입니다. 억지로 애쓰지 않아도 좋은 흐름이 당신 편이 되어줍니다.',
    advice: '오늘은 맛있는 음식과 편안한 공간으로 나를 대접하세요.',
    luckyColor: '#fb923c',
    luckyColorName: '피치 자몽'
  },
  {
    id: 'strength',
    numeral: 'VIII',
    title: 'STRENGTH · 힘',
    svgType: 'chariot',
    keyword: '유연한 강인함 · 평정심',
    text: '겉으로 소리 내지 않아도 내면의 단단함이 상황을 부드럽게 이끕니다. 까다로운 문제도 차분한 태도 앞에서 힘을 잃습니다.',
    advice: '부드러움이 강함을 이긴다는 사실을 기억하세요.',
    luckyColor: '#38bdf8',
    luckyColorName: '바다 소다'
  },
  {
    id: 'the_hermit',
    numeral: 'IX',
    title: 'THE HERMIT · 은둔자',
    svgType: 'moon',
    keyword: '성찰 · 선명한 시야',
    text: '잠시 사람들과 거리를 두고 혼자만의 시간을 가질 때 가장 명쾌한 해답이 떠오릅니다. 내 기준을 다시 세우기 좋은 하루입니다.',
    advice: '타인의 속도에 맞추지 말고 나만의 보폭을 지키세요.',
    luckyColor: '#8b5cf6',
    luckyColorName: '밤하늘 보라'
  },
  {
    id: 'the_world',
    numeral: 'XXI',
    title: 'THE WORLD · 세계',
    svgType: 'wheel',
    keyword: '완성 · 새로운 챕터',
    text: '그동안 마음 쓰던 한 가지 매듭이 깔끔하게 지어집니다. 끝남과 동시에 더 넓고 가벼운 다음 단계가 열리고 있습니다.',
    advice: '지나간 일에 미련을 두지 말고 가벼운 마음으로 다음을 맞이하세요.',
    luckyColor: '#3af0c6',
    luckyColorName: '민트 소다'
  },
  {
    id: 'high_priestess',
    numeral: 'II',
    title: 'HIGH PRIESTESS · 여사제',
    svgType: 'moon',
    keyword: '통찰 · 고요한 확신',
    text: '겉으로 드러난 말보다 그 이면의 분위기와 맥락이 정확히 읽히는 날입니다. 성급히 반응하지 않는 침착함이 빛을 발합니다.',
    advice: '오늘은 듣는 편에 설수록 더 많은 것을 얻게 됩니다.',
    luckyColor: '#38bdf8',
    luckyColorName: '바다 소다'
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
