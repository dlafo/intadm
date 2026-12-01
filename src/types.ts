export type ScreenName = 'onboarding' | 'home' | 'detail' | 'chat' | 'sell' | 'my';

export type Category = '전체' | '전공서적' | '실습기자재' | '과잠·제복' | '자취·원룸' | '무료나눔';

export type ItemCondition = '미개봉 새상품' | '필기/사용감 거의 없음' | '필기 있음' | '실습 동작 완벽';

export type SortOption = 'latest' | 'price_asc' | 'likes_desc';

export type SafeSpotId = 'library' | 'building7' | 'student_hall' | 'main_gate';

export interface SafeSpotOption {
  id: SafeSpotId;
  name: string;
  shortName: string;
  subText: string;
  detailDesc: string;
  isCctvFocused?: boolean;
}

export interface StudentUser {
  id: string;
  studentId: string;
  email: string;
  name: string;
  department: string;
  admissionYear: string;
  avatarUrl: string;
  mannerScore: number;
  tradeCount: number;
  promiseRate: number;
  responseSpeed: string;
  freeTimeSlot: string;
}

export interface MarketItem {
  id: string;
  title: string;
  category: Exclude<Category, '전체'>;
  price: number;
  originalPrice?: number;
  isFreeShare: boolean;
  condition: ItemCondition;
  conditionBadge?: string;
  description: string;
  noteHighlight?: string;
  images: string[];
  sellerId: string;
  sellerName: string;
  sellerDept: string;
  sellerYear: string;
  sellerManner: number;
  sellerNoAccidentCount: number;
  sellerAvatar: string;
  spots: SafeSpotId[];
  primarySpotName: string;
  gapTimeTag?: string;
  gapTimeShort?: string;
  isUrgent?: boolean;
  overlayTag?: string;
  likes: number;
  chats: number;
  viewersNow: number;
  closeProbability: number;
  createdAt: string;
  createdTimestamp: number;
  status: 'selling' | 'reserved' | 'completed';
  isMine?: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'peer' | 'system' | 'appointment';
  text?: string;
  time: string;
  isRead?: boolean;
  appointmentData?: {
    dateLabel: string;
    timeSlot: string;
    spotTitle: string;
    spotDetail: string;
    isCalendarAdded?: boolean;
    isReviewed?: boolean;
  };
}

export interface ChatRoom {
  id: string;
  itemId: string;
  itemTitle: string;
  itemPrice: number;
  itemImage: string;
  itemLocationLabel: string;
  statusLabel: '예약 대기중' | '에스크로 보호중' | '거래 완료' | '거래 가능';
  peerDeptYear: string;
  peerName: string;
  peerManner: number;
  peerAvatar: string;
  commonGapTime: string;
  suggestedMeetTime: string;
  suggestedSpotName: string;
  unreadCount: number;
  messages: ChatMessage[];
}

export interface ReviewItem {
  id: string;
  itemTitle: string;
  itemPrice: number;
  itemDeptTag: string;
  itemSpot: string;
  itemImage: string;
  dateLabel: string;
  buyerDept: string;
  buyerInitial: string;
  buyerBadgeColor: string;
  rating: number;
  comment: string;
}

export interface BarcodeBookPreset {
  isbn: string;
  title: string;
  category: Exclude<Category, '전체'>;
  price: number;
  originalPrice: number;
  condition: ItemCondition;
  description: string;
  publisherInfo: string;
}
