import type {
  BarcodeBookPreset,
  ChatRoom,
  MarketItem,
  ReviewItem,
  SafeSpotOption,
  StudentUser,
} from '../types';

function encodeSvg(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}

export const AVATAR_KIM_INHA = encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <linearGradient id="bg1" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#E0E7FF"/>
      <stop offset="100%" stop-color="#C7D2FE"/>
    </linearGradient>
  </defs>
  <rect width="120" height="120" fill="url(#bg1)"/>
  <rect x="14" y="16" width="92" height="60" rx="8" fill="#F8FAFC" opacity="0.65"/>
  <path d="M22 120 C22 86 98 86 98 120 Z" fill="#312E81"/>
  <path d="M44 88 L60 105 L76 88 Z" fill="#FFFFFF"/>
  <circle cx="60" cy="56" r="24" fill="#FCD9BD"/>
  <path d="M35 50 C35 28 85 28 85 50 C85 40 76 33 60 33 C44 33 35 40 35 50 Z" fill="#1E293B"/>
  <circle cx="51" cy="56" r="2.6" fill="#1E293B"/>
  <circle cx="69" cy="56" r="2.6" fill="#1E293B"/>
  <path d="M53 66 Q60 72 67 66" stroke="#9A3412" stroke-width="2.4" fill="none" stroke-linecap="round"/>
</svg>
`);

export const AVATAR_PEER_AERO = encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <rect width="120" height="120" fill="#DBEAFE"/>
  <path d="M20 120 C20 84 100 84 100 120 Z" fill="#1D4ED8"/>
  <circle cx="60" cy="55" r="24" fill="#FDE6D2"/>
  <path d="M35 52 C34 26 86 26 85 52 C80 39 70 36 60 36 C48 36 40 41 35 52 Z" fill="#0F172A"/>
  <rect x="44" y="51" width="13" height="9" rx="3" fill="none" stroke="#334155" stroke-width="2"/>
  <rect x="63" y="51" width="13" height="9" rx="3" fill="none" stroke="#334155" stroke-width="2"/>
  <line x1="57" y1="55" x2="63" y2="55" stroke="#334155" stroke-width="2"/>
  <path d="M54 66 Q60 71 66 66" stroke="#9A3412" stroke-width="2.2" fill="none" stroke-linecap="round"/>
</svg>
`);

export const AVATAR_PEER_MECH = encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <rect width="120" height="120" fill="#EDE9FE"/>
  <path d="M22 120 C22 86 98 86 98 120 Z" fill="#4338CA"/>
  <circle cx="60" cy="56" r="23" fill="#FBD3B6"/>
  <path d="M36 49 C37 26 83 26 84 49 C78 38 68 35 60 35 C50 35 42 39 36 49 Z" fill="#27272A"/>
  <circle cx="51" cy="56" r="2.5" fill="#18181B"/>
  <circle cx="69" cy="56" r="2.5" fill="#18181B"/>
  <path d="M54 66 Q60 71 66 66" stroke="#7C2D12" stroke-width="2.2" fill="none" stroke-linecap="round"/>
</svg>
`);

function makeBookCoverImg(title: string, subtitle: string, bgTop: string, bgBottom: string, accent: string, code: string): string {
  return encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320">
  <defs>
    <linearGradient id="desk" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#E7DDD0"/>
      <stop offset="100%" stop-color="#D4C5B2"/>
    </linearGradient>
    <linearGradient id="cover" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${bgTop}"/>
      <stop offset="100%" stop-color="${bgBottom}"/>
    </linearGradient>
  </defs>
  <rect width="400" height="320" fill="url(#desk)"/>
  <ellipse cx="210" cy="276" rx="135" ry="18" fill="#0F172A" opacity="0.16"/>
  <g transform="rotate(-7 200 160)">
    <rect x="98" y="34" width="212" height="248" rx="10" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2"/>
    <rect x="92" y="28" width="210" height="246" rx="8" fill="url(#cover)"/>
    <rect x="92" y="28" width="20" height="246" rx="4" fill="#0F172A" opacity="0.22"/>
    <rect x="130" y="54" width="150" height="6" rx="3" fill="${accent}" opacity="0.85"/>
    <text x="205" y="102" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="800" fill="#FFFFFF">${title}</text>
    <text x="205" y="130" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="600" fill="#E2E8F0">${subtitle}</text>
    <rect x="148" y="156" width="114" height="58" rx="8" fill="#FFFFFF" opacity="0.14"/>
    <path d="M165 196 Q205 168 245 190" stroke="${accent}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <circle cx="205" cy="182" r="5" fill="#FFFFFF"/>
    <text x="205" y="246" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="700" fill="#CBD5E1">${code}</text>
  </g>
  <g transform="translate(52, 82) rotate(14)">
    <rect x="0" y="0" width="10" height="145" rx="4" fill="#CBD5E1" stroke="#64748B" stroke-width="1"/>
    <rect x="0" y="0" width="10" height="28" rx="3" fill="#4338CA"/>
    <polygon points="1,145 9,145 5,158" fill="#334155"/>
  </g>
</svg>
`);
}

function makeBookNotesImg(heading: string, formula: string): string {
  return encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320">
  <rect width="400" height="320" fill="#EAE4DA"/>
  <rect x="34" y="28" width="332" height="264" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2"/>
  <line x1="200" y1="28" x2="200" y2="292" stroke="#E2E8F0" stroke-width="3"/>
  <text x="58" y="66" font-family="sans-serif" font-size="14" font-weight="800" fill="#1E293B">${heading}</text>
  <rect x="58" y="84" width="118" height="72" rx="6" fill="#F8FAFC" stroke="#94A3B8" stroke-width="1.5"/>
  <path d="M68 140 L108 100 L166 100" stroke="#4338CA" stroke-width="2.5" fill="none"/>
  <line x1="58" y1="178" x2="174" y2="178" stroke="#CBD5E1" stroke-width="2"/>
  <line x1="58" y1="198" x2="156" y2="198" stroke="#FDE047" stroke-width="8" opacity="0.65"/>
  <line x1="58" y1="198" x2="168" y2="198" stroke="#64748B" stroke-width="2"/>
  <line x1="58" y1="218" x2="170" y2="218" stroke="#CBD5E1" stroke-width="2"/>
  <text x="224" y="66" font-family="monospace" font-size="13" font-weight="700" fill="#4338CA">${formula}</text>
  <rect x="224" y="88" width="118" height="92" rx="8" fill="#EEF2FF" stroke="#C7D2FE"/>
  <path d="M236 154 Q276 112 328 134" stroke="#F97316" stroke-width="2.8" fill="none"/>
  <rect x="242" y="204" width="94" height="58" rx="4" fill="#FEF08A" stroke="#EAB308"/>
  <text x="252" y="226" font-family="sans-serif" font-size="11" font-weight="700" fill="#854D0E">중간고사 핵심!</text>
  <text x="252" y="244" font-family="sans-serif" font-size="10" fill="#A16207">교수님 필기 포함</text>
</svg>
`);
}

function makeCalculatorImg(modelName: string, brand: string): string {
  return encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320">
  <rect width="400" height="320" fill="#E2E8F0"/>
  <rect x="22" y="34" width="210" height="236" rx="12" fill="#1E293B"/>
  <rect x="34" y="48" width="186" height="130" rx="6" fill="#F8FAFC"/>
  <line x1="48" y1="74" x2="170" y2="74" stroke="#CBD5E1" stroke-width="6" stroke-linecap="round"/>
  <line x1="48" y1="94" x2="198" y2="94" stroke="#E2E8F0" stroke-width="4" stroke-linecap="round"/>
  <rect x="48" y="112" width="142" height="44" rx="4" fill="#EEF2FF"/>
  <rect x="218" y="26" width="136" height="268" rx="18" fill="#1F2937" stroke="#0F172A" stroke-width="3"/>
  <text x="242" y="52" font-family="sans-serif" font-size="11" font-weight="800" fill="#F8FAFC">${brand}</text>
  <text x="336" y="52" text-anchor="end" font-family="monospace" font-size="9" fill="#94A3B8">${modelName}</text>
  <rect x="234" y="62" width="104" height="46" rx="6" fill="#D1FAE5" stroke="#065F46" stroke-width="2"/>
  <text x="328" y="88" text-anchor="end" font-family="monospace" font-size="14" font-weight="700" fill="#064E3B">∫x²dx=0.333</text>
  <g fill="#475569">
    <rect x="236" y="124" width="20" height="14" rx="4" fill="#4338CA"/>
    <rect x="262" y="124" width="20" height="14" rx="4"/>
    <rect x="288" y="124" width="20" height="14" rx="4"/>
    <rect x="314" y="124" width="20" height="14" rx="4" fill="#F97316"/>
    <rect x="236" y="148" width="20" height="16" rx="4"/>
    <rect x="262" y="148" width="20" height="16" rx="4"/>
    <rect x="288" y="148" width="20" height="16" rx="4"/>
    <rect x="314" y="148" width="20" height="16" rx="4"/>
    <rect x="236" y="172" width="20" height="16" rx="4"/>
    <rect x="262" y="172" width="20" height="16" rx="4"/>
    <rect x="288" y="172" width="20" height="16" rx="4"/>
    <rect x="314" y="172" width="20" height="16" rx="4"/>
    <rect x="236" y="196" width="20" height="16" rx="4"/>
    <rect x="262" y="196" width="20" height="16" rx="4"/>
    <rect x="288" y="196" width="20" height="16" rx="4"/>
    <rect x="314" y="196" width="20" height="16" rx="4"/>
    <rect x="236" y="220" width="46" height="18" rx="4" fill="#334155"/>
    <rect x="288" y="220" width="46" height="18" rx="4" fill="#4338CA"/>
  </g>
</svg>
`);
}

function makeLabCoatImg(): string {
  return encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320">
  <rect width="400" height="320" fill="#F1F5F9"/>
  <path d="M200 18 L200 34 M160 54 Q200 30 240 54" stroke="#94A3B8" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M136 62 L264 62 L320 132 L292 154 L264 114 L264 282 L136 282 L136 114 L108 154 L80 132 Z" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="3"/>
  <line x1="200" y1="62" x2="200" y2="282" stroke="#E2E8F0" stroke-width="2"/>
  <polygon points="174,62 200,118 200,62" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
  <polygon points="226,62 200,118 200,62" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
  <rect x="150" y="114" width="36" height="22" rx="4" fill="#EEF2FF" stroke="#4338CA" stroke-width="1.5"/>
  <text x="168" y="129" text-anchor="middle" font-family="sans-serif" font-size="9" font-weight="800" fill="#4338CA">INHA</text>
  <rect x="218" y="118" width="34" height="34" rx="4" fill="#F8FAFC" stroke="#CBD5E1"/>
  <circle cx="200" cy="144" r="3" fill="#94A3B8"/>
  <circle cx="200" cy="182" r="3" fill="#94A3B8"/>
  <circle cx="200" cy="220" r="3" fill="#94A3B8"/>
</svg>
`);
}

function makeDraftingSetImg(): string {
  return encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320">
  <rect width="400" height="320" fill="#DFD3C3"/>
  <rect x="44" y="40" width="312" height="236" rx="8" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2"/>
  <g stroke="#93C5FD" stroke-width="1" opacity="0.5">
    <line x1="44" y1="90" x2="356" y2="90"/>
    <line x1="44" y1="140" x2="356" y2="140"/>
    <line x1="44" y1="190" x2="356" y2="190"/>
    <line x1="120" y1="40" x2="120" y2="276"/>
    <line x1="200" y1="40" x2="200" y2="276"/>
    <line x1="280" y1="40" x2="280" y2="276"/>
  </g>
  <polygon points="88,240 248,240 88,92" fill="#4338CA" opacity="0.18" stroke="#4338CA" stroke-width="3"/>
  <polygon points="116,216 196,216 116,144" fill="#FFFFFF" stroke="#4338CA" stroke-width="2"/>
  <polygon points="212,240 328,240 328,112" fill="#F97316" opacity="0.2" stroke="#F97316" stroke-width="3"/>
  <rect x="64" y="54" width="268" height="22" rx="4" fill="#F1F5F9" stroke="#64748B" stroke-width="2"/>
  <rect x="270" y="196" width="66" height="38" rx="6" fill="#1E293B"/>
</svg>
`);
}

function makeCaliperImg(): string {
  return encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320">
  <rect width="400" height="320" fill="#CBD5E1"/>
  <rect x="34" y="46" width="332" height="228" rx="14" fill="#1E293B"/>
  <rect x="52" y="138" width="290" height="24" rx="4" fill="#E2E8F0"/>
  <polygon points="82,138 112,138 98,84 82,84" fill="#94A3B8"/>
  <polygon points="82,162 114,162 104,228 82,228" fill="#CBD5E1"/>
  <rect x="134" y="122" width="108" height="56" rx="8" fill="#334155" stroke="#94A3B8" stroke-width="2"/>
  <rect x="148" y="132" width="76" height="30" rx="4" fill="#D1FAE5"/>
  <text x="218" y="153" text-anchor="end" font-family="monospace" font-size="16" font-weight="800" fill="#064E3B">24.50</text>
  <text x="200" y="250" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="700" fill="#94A3B8">MITUTOYO DIGITAL CALIPER</text>
</svg>
`);
}

function makeJacketImg(): string {
  return encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320">
  <rect width="400" height="320" fill="#EEF2FF"/>
  <path d="M126 68 L274 68 L334 148 L302 174 L268 124 L268 272 L132 272 L132 124 L98 174 L66 148 Z" fill="#1E3A8A"/>
  <path d="M126 68 L132 124 L98 174 L66 148 Z" fill="#F8FAFC"/>
  <path d="M274 68 L268 124 L302 174 L334 148 Z" fill="#F8FAFC"/>
  <rect x="158" y="64" width="84" height="14" rx="4" fill="#4338CA"/>
  <rect x="132" y="254" width="136" height="18" rx="4" fill="#312E81"/>
  <text x="200" y="154" text-anchor="middle" font-family="sans-serif" font-size="24" font-weight="900" fill="#FFFFFF">INHA</text>
  <text x="200" y="182" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="700" fill="#C7D2FE">AVIATION 24</text>
</svg>
`);
}

function makeLampImg(): string {
  return encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320">
  <rect width="400" height="320" fill="#FFF7ED"/>
  <ellipse cx="200" cy="256" rx="90" ry="18" fill="#FDBA74" opacity="0.5"/>
  <rect x="148" y="236" width="104" height="22" rx="11" fill="#334155"/>
  <path d="M200 236 L200 130 L132 84" stroke="#475569" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="88" y="68" width="96" height="22" rx="10" transform="rotate(-18 136 79)" fill="#1E293B"/>
  <polygon points="100,96 172,78 214,228 60,228" fill="#FDE047" opacity="0.35"/>
</svg>
`);
}

export const DEPARTMENT_MAP_BY_PREFIX: Record<string, string> = {
  '202345': '조선해양과',
  '202411': '항공운항과',
  '202233': '항공정비과',
  '202421': '컴퓨터정보과',
  '202312': '기계설계과',
  '202455': '실내건축과',
  '202501': '소프트웨어융합과',
  '202408': '기계공학과',
};

export function inferDepartmentFromStudentId(studentId: string): {
  dept: string;
  year: string;
  matched: boolean;
} {
  const clean = studentId.replace(/\D/g, '');
  if (clean.length < 4) {
    return { dept: '학번 8자리를 입력하면 학과가 자동 매칭됩니다', year: '', matched: false };
  }
  const year = `${clean.slice(2, 4)}학번`;
  const prefix6 = clean.slice(0, 6);
  if (DEPARTMENT_MAP_BY_PREFIX[prefix6]) {
    return { dept: DEPARTMENT_MAP_BY_PREFIX[prefix6], year, matched: true };
  }
  const fallbackPool = ['조선해양과', '컴퓨터정보과', '항공정비과', '기계설계과', '항공운항과', '실내건축과'];
  const code = Number(clean.slice(-2)) || 0;
  return {
    dept: fallbackPool[code % fallbackPool.length],
    year,
    matched: true,
  };
}

export const SAFE_SPOTS: SafeSpotOption[] = [
  {
    id: 'library',
    name: '도서관 1층 학술정보관 로비',
    shortName: '도서관 1층 로비',
    subText: '실내 보안데스크 정면 · 가장 추천하는 만남 장소',
    detailDesc: '출입구 무인반납기 앞 테이블',
    isCctvFocused: true,
  },
  {
    id: 'building7',
    name: '7호관 종합관 1층 CU 앞 휴게홀',
    shortName: '7호관 종합관 앞',
    subText: '유동인구 많음 · 편의점 앞 자동판매기 인근',
    detailDesc: '엘리베이터 홀 카페테리아 부근',
  },
  {
    id: 'student_hall',
    name: '학생회관 로비 잔디광장 출구',
    shortName: '학생회관 잔디광장',
    subText: '점심/공강 시간 활발 · 벤치 구역',
    detailDesc: '야외 오픈 공간',
  },
  {
    id: 'main_gate',
    name: '인하공전 정문 통학로 버스정류장',
    shortName: '정문 버스정류장',
    subText: '하교길 빠른 거래 추천 스팟',
    detailDesc: '하교길 빠른 거래 가능',
  },
];

export const DEFAULT_USER: StudentUser = {
  id: '20234508',
  studentId: '20234508',
  email: '20234508@itc.ac.kr',
  name: '김인하',
  department: '조선해양과',
  admissionYear: '23학번',
  avatarUrl: AVATAR_KIM_INHA,
  mannerScore: 4.38,
  tradeCount: 28,
  promiseRate: 100,
  responseSpeed: '5분 이내',
  freeTimeSlot: '화/목 13:00 ~ 14:30 점심공강 가능',
};

export const INITIAL_ITEMS: MarketItem[] = [
  {
    id: 'item-aero-01',
    title: '2024 최신판 항공역학개론 (인하공전 전공교재)',
    category: '전공서적',
    price: 22000,
    originalPrice: 38000,
    isFreeShare: false,
    condition: '필기/사용감 거의 없음',
    conditionBadge: '필기 없음 · 밑줄 약간',
    description:
      '1학기 수강 후 바로 보관하여 찢어짐이나 물 젖음 전혀 없습니다. 3장과 5장 핵심 공식 유도 부분에만 연필 밑줄 약간 그어져 있고, 나머지 단원은 완전 새책 상태입니다. 바로 이번 주 수업에 챙겨가셔도 무방합니다.',
    noteHighlight: '담당 교수님 1학기 과제 풀이 및 중간고사 기출 족보 수록',
    images: [
      makeBookCoverImg('항공역학개론', '2024 최신판 · 인하공전', '#1E3A8A', '#0F172A', '#38BDF8', 'AERODYNAMICS · 4TH'),
      makeBookNotesImg('3장 양력 및 항력 계수', 'CL = L / (½ρV²S)'),
      makeBookNotesImg('5장 에어포일 공력 중심', 'CM,ac = const'),
      makeBookCoverImg('교재 뒷면 / ISBN', '정가 38,000원 · 상태 최상', '#312E81', '#1E1B4B', '#F97316', 'ISBN 979-11-6210-442'),
    ],
    sellerId: '20223314',
    sellerName: '박항공',
    sellerDept: '항공정비과',
    sellerYear: '22학번',
    sellerManner: 4.35,
    sellerNoAccidentCount: 19,
    sellerAvatar: AVATAR_PEER_AERO,
    spots: ['library', 'building7', 'student_hall', 'main_gate'],
    primarySpotName: '도서관 1층 로비',
    overlayTag: '항공기계 전공필수',
    likes: 14,
    chats: 6,
    viewersNow: 8,
    closeProbability: 92,
    createdAt: '15분 전 등록',
    createdTimestamp: Date.now() - 15 * 60 * 1000,
    status: 'selling',
  },
  {
    id: 'item-math-02',
    title: '공학수학 10판 (거의 새책)',
    category: '전공서적',
    price: 18000,
    originalPrice: 35000,
    isFreeShare: false,
    condition: '필기/사용감 거의 없음',
    conditionBadge: '거의 새책',
    description:
      'Kreyszig 공학수학 10판 한글 번역본입니다. 필기 없이 1학기만 깔끔하게 봤고, 모서리 까짐 거의 없습니다. 7호관 수업 전후 바로 직거래 가능합니다.',
    noteHighlight: '연습문제 핵심 풀이 PDF 링크 공유 가능',
    images: [
      makeBookCoverImg('공학수학 10판', 'Advanced Engineering Math', '#065F46', '#064E3B', '#34D399', '10TH EDITION'),
      makeBookNotesImg('1장 상미분방정식', "y' + p(x)y = r(x)"),
      makeBookCoverImg('책등 및 상태', '모서리 구김 없음', '#0F766E', '#115E59', '#FBBF24', 'CLEAN CONDITION'),
    ],
    sellerId: '20231205',
    sellerName: '이기계',
    sellerDept: '기계공학과',
    sellerYear: '23학번',
    sellerManner: 4.41,
    sellerNoAccidentCount: 15,
    sellerAvatar: AVATAR_PEER_MECH,
    spots: ['building7', 'library'],
    primarySpotName: '7호관 종합관 앞',
    gapTimeTag: '12:00 공강 거래',
    gapTimeShort: '12:00 공강',
    overlayTag: '12:00 공강 거래',
    likes: 9,
    chats: 4,
    viewersNow: 5,
    closeProbability: 88,
    createdAt: '28분 전',
    createdTimestamp: Date.now() - 28 * 60 * 1000,
    status: 'selling',
  },
  {
    id: 'item-clang-03',
    title: '컴퓨터정보과 C언어 바이블',
    category: '전공서적',
    price: 14000,
    originalPrice: 28000,
    isFreeShare: false,
    condition: '필기 있음',
    conditionBadge: '실습 코드 주석 포함',
    description:
      '포인터와 구조체 단원 핵심 요약 메모가 포스트잇으로 붙어 있어 1학년 전공 입문 학우분께 추천합니다.',
    noteHighlight: '중간·기말 코딩테스트 출제 유형 체크 완료',
    images: [
      makeBookCoverImg('C언어 바이블', '컴퓨터정보과 전공필수', '#1E293B', '#0F172A', '#60A5FA', 'C PROGRAMMING'),
      makeBookNotesImg('포인터와 메모리 주소', 'int *ptr = &arr[0];'),
    ],
    sellerId: '20242109',
    sellerName: '최컴정',
    sellerDept: '컴퓨터정보과',
    sellerYear: '24학번',
    sellerManner: 4.28,
    sellerNoAccidentCount: 9,
    sellerAvatar: AVATAR_PEER_AERO,
    spots: ['library', 'student_hall'],
    primarySpotName: '학술정보관 1층',
    gapTimeTag: '13:10 즉시 직거래',
    gapTimeShort: '13:10 공강',
    overlayTag: '13:10 즉시 직거래',
    likes: 7,
    chats: 3,
    viewersNow: 4,
    closeProbability: 84,
    createdAt: '40분 전',
    createdTimestamp: Date.now() - 40 * 60 * 1000,
    status: 'selling',
  },
  {
    id: 'item-caliper-04',
    title: '미쓰토요 버니어 캘리퍼스',
    category: '실습기자재',
    price: 22000,
    originalPrice: 45000,
    isFreeShare: false,
    condition: '실습 동작 완벽',
    conditionBadge: '영점 정확 · 케이스 포함',
    description:
      '정밀측정 실습 한 학기만 사용하고 보관했습니다. 영점 세팅 정확하고 LCD 액정 선명합니다. 새 건전지 여분 1개 같이 드립니다.',
    images: [makeCaliperImg()],
    sellerId: '20231288',
    sellerName: '정정밀',
    sellerDept: '기계설계과',
    sellerYear: '23학번',
    sellerManner: 4.45,
    sellerNoAccidentCount: 22,
    sellerAvatar: AVATAR_PEER_MECH,
    spots: ['building7', 'main_gate'],
    primarySpotName: '실습동 1층 로비',
    gapTimeTag: '급처분',
    isUrgent: true,
    overlayTag: '급처분',
    likes: 11,
    chats: 5,
    viewersNow: 6,
    closeProbability: 91,
    createdAt: '52분 전',
    createdTimestamp: Date.now() - 52 * 60 * 1000,
    status: 'selling',
  },
  {
    id: 'item-phys-05',
    title: '일반물리학실험 교재 + 레포트자료',
    category: '전공서적',
    price: 12000,
    originalPrice: 22000,
    isFreeShare: false,
    condition: '필기 있음',
    conditionBadge: '깔끔한 필기 포함',
    description:
      '일반물리학실험 교재에 그래프 오차율 계산법과 결과보고서 A+ 작성 팁이 정리되어 있습니다.',
    noteHighlight: '실험 그래프 엑셀 서식 파일 메일로 전송해드려요',
    images: [
      makeBookNotesImg('일반물리학실험', 'Slope = 오차율 계산'),
      makeBookCoverImg('일반물리학실험', '기계과 · 공과계열 공통', '#3730A3', '#1E1B4B', '#F97316', 'PHYSICS LAB'),
    ],
    sellerId: '20231211',
    sellerName: '한기계',
    sellerDept: '기계과',
    sellerYear: '23학번',
    sellerManner: 4.32,
    sellerNoAccidentCount: 11,
    sellerAvatar: AVATAR_PEER_MECH,
    spots: ['building7', 'library'],
    primarySpotName: '7호관 앞 직거래',
    overlayTag: '깔끔한 필기 포함',
    likes: 5,
    chats: 3,
    viewersNow: 4,
    closeProbability: 79,
    createdAt: '1시간 전',
    createdTimestamp: Date.now() - 60 * 60 * 1000,
    status: 'selling',
  },
  {
    id: 'item-calc-06',
    title: '카시오 공학용 계산기 fx-570ES',
    category: '실습기자재',
    price: 15000,
    originalPrice: 32000,
    isFreeShare: false,
    condition: '실습 동작 완벽',
    conditionBadge: '모든 키 정상 작동',
    description:
      '기사 시험 및 전공 시험 허용 기종인 카시오 fx-570ES PLUS입니다. 버튼 씹힘 전혀 없고 보호 커버 포함입니다.',
    images: [makeCalculatorImg('fx-570ES PLUS', 'CASIO')],
    sellerId: '20241122',
    sellerName: '강항공',
    sellerDept: '항공운항과',
    sellerYear: '24학번',
    sellerManner: 4.39,
    sellerNoAccidentCount: 14,
    sellerAvatar: AVATAR_PEER_AERO,
    spots: ['library', 'student_hall'],
    primarySpotName: '도서관 로비',
    likes: 12,
    chats: 7,
    viewersNow: 7,
    closeProbability: 94,
    createdAt: '1시간 전',
    createdTimestamp: Date.now() - 75 * 60 * 1000,
    status: 'selling',
  },
  {
    id: 'item-gown-07',
    title: '인하공전 항공정비 실습 가운 (L사이즈)',
    category: '과잠·제복',
    price: 20000,
    originalPrice: 48000,
    isFreeShare: false,
    condition: '필기/사용감 거의 없음',
    conditionBadge: '세탁 및 다림질 완료',
    description:
      '항공정비과 1학년 실습 시 3회 착용 후 드라이클리닝 보관했습니다. 얼룩이나 오일 자국 전혀 없는 깨끗한 L사이즈입니다.',
    images: [makeLabCoatImg()],
    sellerId: '20223309',
    sellerName: '서정비',
    sellerDept: '항공정비과',
    sellerYear: '22학번',
    sellerManner: 4.44,
    sellerNoAccidentCount: 20,
    sellerAvatar: AVATAR_PEER_AERO,
    spots: ['main_gate', 'building7'],
    primarySpotName: '정문 버스정류장',
    overlayTag: '인증 학우',
    likes: 8,
    chats: 4,
    viewersNow: 5,
    closeProbability: 86,
    createdAt: '2시간 전',
    createdTimestamp: Date.now() - 120 * 60 * 1000,
    status: 'selling',
  },
  {
    id: 'item-draft-08',
    title: '제도용 삼각자 & 평행자 세트',
    category: '실습기자재',
    price: 10000,
    originalPrice: 24000,
    isFreeShare: false,
    condition: '실습 동작 완벽',
    conditionBadge: '눈금 지워짐 없음',
    description:
      '실내건축과 및 기계설계과 제도 수업 필수 삼각자 30cm·평행자 세트입니다. 전용 보관 파우치까지 함께 드립니다.',
    images: [makeDraftingSetImg()],
    sellerId: '20245512',
    sellerName: '윤건축',
    sellerDept: '실내건축과',
    sellerYear: '24학번',
    sellerManner: 4.29,
    sellerNoAccidentCount: 8,
    sellerAvatar: AVATAR_PEER_MECH,
    spots: ['library', 'student_hall'],
    primarySpotName: '학술정보관 1층',
    likes: 3,
    chats: 2,
    viewersNow: 2,
    closeProbability: 74,
    createdAt: '3시간 전',
    createdTimestamp: Date.now() - 180 * 60 * 1000,
    status: 'selling',
  },
  {
    id: 'item-cad-09',
    title: '공학설계 제도 도구 세트',
    category: '실습기자재',
    price: 15000,
    originalPrice: 31000,
    isFreeShare: false,
    condition: '실습 동작 완벽',
    conditionBadge: '컴퍼스·샤프 풀구성',
    description:
      '기계설계과 제도 실습용 컴퍼스, 제도 샤프 0.5/0.3mm, 템플릿 자가 하드케이스에 모두 들어있습니다.',
    images: [makeDraftingSetImg()],
    sellerId: '20234508',
    sellerName: '김인하',
    sellerDept: '조선해양과',
    sellerYear: '23학번',
    sellerManner: 4.38,
    sellerNoAccidentCount: 28,
    sellerAvatar: AVATAR_KIM_INHA,
    spots: ['library', 'building7'],
    primarySpotName: '7호관 / 도서관',
    likes: 6,
    chats: 2,
    viewersNow: 3,
    closeProbability: 90,
    createdAt: '3시간 전',
    createdTimestamp: Date.now() - 210 * 60 * 1000,
    status: 'reserved',
    isMine: true,
  },
  {
    id: 'item-lamp-10',
    title: '자취방 원룸 LED 스탠드 (후배 나눔)',
    category: '무료나눔',
    price: 0,
    isFreeShare: true,
    condition: '실습 동작 완벽',
    conditionBadge: '3단 밝기 조절',
    description:
      '후문 원룸 이사하면서 잘 쓰던 LED 책상 스탠드 무료나눔합니다! 밤샘 과제할 때 눈 안 부시고 좋아요. 정문이나 도서관 앞에서 드릴게요.',
    images: [makeLampImg()],
    sellerId: '20223319',
    sellerName: '오선배',
    sellerDept: '조선해양과',
    sellerYear: '22학번',
    sellerManner: 4.48,
    sellerNoAccidentCount: 31,
    sellerAvatar: AVATAR_PEER_MECH,
    spots: ['main_gate', 'library'],
    primarySpotName: '정문 버스정류장',
    overlayTag: '학우 나눔',
    likes: 18,
    chats: 9,
    viewersNow: 11,
    closeProbability: 98,
    createdAt: '4시간 전',
    createdTimestamp: Date.now() - 240 * 60 * 1000,
    status: 'selling',
  },
  {
    id: 'item-jacket-11',
    title: '항공운항과 동계 과잠 (M사이즈)',
    category: '과잠·제복',
    price: 35000,
    originalPrice: 68000,
    isFreeShare: false,
    condition: '필기/사용감 거의 없음',
    conditionBadge: '보풀 없음',
    description:
      '여분으로 샀다가 2번만 입고 옷장에 보관한 과잠입니다. M사이즈(95)로 핏 깔끔합니다.',
    images: [makeJacketImg()],
    sellerId: '20241103',
    sellerName: '조운항',
    sellerDept: '항공운항과',
    sellerYear: '24학번',
    sellerManner: 4.33,
    sellerNoAccidentCount: 10,
    sellerAvatar: AVATAR_PEER_AERO,
    spots: ['student_hall', 'library'],
    primarySpotName: '학생회관 잔디광장',
    likes: 10,
    chats: 5,
    viewersNow: 4,
    closeProbability: 82,
    createdAt: '5시간 전',
    createdTimestamp: Date.now() - 300 * 60 * 1000,
    status: 'selling',
  },
];

export const INITIAL_CHAT_ROOMS: ChatRoom[] = [
  {
    id: 'room-cad-09',
    itemId: 'item-cad-09',
    itemTitle: '공학설계 제도 도구 세트',
    itemPrice: 15000,
    itemImage: makeDraftingSetImg(),
    itemLocationLabel: '7호관 / 도서관',
    statusLabel: '예약 대기중',
    peerDeptYear: '기계설계과 24학번',
    peerName: '박설계',
    peerManner: 4.2,
    peerAvatar: AVATAR_PEER_MECH,
    commonGapTime: '오늘 12:30 ~ 13:30 (점심시간)',
    suggestedMeetTime: '오늘 12:35',
    suggestedSpotName: '도서관 앞',
    unreadCount: 1,
    messages: [
      {
        id: 'm1',
        sender: 'peer',
        text: '안녕하세요 선배님! 7호관 강의 끝나고 12시 35분쯤 학술정보관 1층 로비에서 뵐 수 있을까요?',
        time: '오전 11:20',
      },
      {
        id: 'm2',
        sender: 'me',
        text: '네 좋습니다! 그때 1층 카페 앞 안심거래 벤치에서 뵐게요. 상태 확인하시고 가져가세요 :)',
        time: '오전 11:22',
        isRead: true,
      },
    ],
  },
];

export const INITIAL_REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    itemTitle: '선박유체역학 전공서적 (필기 없음)',
    itemPrice: 20000,
    itemDeptTag: '조선해양',
    itemSpot: '7호관 종합관 앞',
    itemImage: makeBookCoverImg('선박유체역학', '조선해양과 전공', '#0F172A', '#1E3A8A', '#38BDF8', 'HYDRODYNAMICS'),
    dateLabel: '3일 전 거래',
    buyerDept: '항공운항과 구매 학우',
    buyerInitial: '인',
    buyerBadgeColor: '#EEF2FF',
    rating: 5,
    comment: '공강 시간 맞춰 바로 7호관 로비까지 와주셔서 편하게 직거래했어요! 책도 새것 같아요.',
  },
  {
    id: 'rev-2',
    itemTitle: '공학용 계산기 샤프 EL-509X',
    itemPrice: 14000,
    itemDeptTag: '공과계열',
    itemSpot: '도서관 1층 로비',
    itemImage: makeCalculatorImg('EL-509X', 'SHARP'),
    dateLabel: '1주일 전 거래',
    buyerDept: '컴퓨터정보과 구매 학우',
    buyerInitial: '컴',
    buyerBadgeColor: '#FFF7ED',
    rating: 5,
    comment: '작동 잘 되고 건전지도 새로 갈아주셨네요. 친절한 거래 감사드립니다!',
  },
];

export const BARCODE_BOOK_PRESETS: BarcodeBookPreset[] = [
  {
    isbn: '979-11-5664-592-4',
    title: '[소프트웨어과] C++ 객체지향 프로그래밍 전공도서',
    category: '전공서적',
    price: 18000,
    originalPrice: 32000,
    condition: '필기/사용감 거의 없음',
    publisherInfo: '한빛아카데미 · 정가 32,000원',
    description:
      '컴퓨터정보과/소프트웨어과 1학년 2학기 객체지향 프로그래밍 전공 교재입니다. 챕터 1~4 핵심 요약 연필 표시만 있고 모서리 깨끗합니다.',
  },
  {
    isbn: '978-89-7050-981-5',
    title: '[기계·조선] 유체역학 8판 (최신 개정판)',
    category: '전공서적',
    price: 21000,
    originalPrice: 39000,
    condition: '필기 있음',
    publisherInfo: '퍼스트북 · 정가 39,000원',
    description:
      '유체역학 수업 핵심 공식 포스트잇 정리되어 있습니다. 찢어진 곳 없고 기출문제 팁 같이 드립니다.',
  },
  {
    isbn: '979-11-8854-112-0',
    title: '[항공정비] 항공기 가스터빈 엔진 개론',
    category: '전공서적',
    price: 19000,
    originalPrice: 34000,
    condition: '미개봉 새상품',
    publisherInfo: '태영문화사 · 정가 34,000원',
    description:
      '비닐만 뜯고 필기 한 번도 안 한 새책입니다. 도서관 1층이나 7호관 앞에서 바로 거래 가능합니다.',
  },
];

export const LIVE_CAMPUS_TICKERS = [
  '방금 항공기계과 학우가 7호관에서 전공책 거래를 마쳤어요',
  '조선해양과 학우가 도서관 1층 로비에서 공강 직거래를 확정했어요',
  '컴퓨터정보과 학우가 10분 전 공학용 계산기를 안심에스크로로 구매했어요',
  '실내건축과 학우가 학생회관 앞에서 제도용 삼각자를 나눔했어요',
];

export const PRAISE_BADGES = [
  { emoji: '⏱️', label: '공강 시간 칼약속', count: 24 },
  { emoji: '💎', label: '물품 상태가 설명과 같아요', count: 19 },
  { emoji: '👏', label: '매너가 훌륭한 학우예요', count: 18 },
  { emoji: '⚡', label: '친절하고 빠른 답장', count: 15 },
];
