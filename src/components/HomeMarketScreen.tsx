import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  BookOpen,
  Calculator,
  ChevronDown,
  ChevronRight,
  Clock,
  Gift,
  Heart,
  Home,
  LayoutGrid,
  MapPin,
  MessageSquare,
  Plus,
  Search,
  ShieldCheck,
  Shirt,
  X,
  Zap,
} from 'lucide-react';
import { LIVE_CAMPUS_TICKERS } from '../data/mockData';
import type { Category, MarketItem, SortOption, StudentUser } from '../types';

interface HomeMarketScreenProps {
  items: MarketItem[];
  likedIds: string[];
  currentUser: StudentUser;
  searchBarOpen: boolean;
  onSetSearchBarOpen: (open: boolean) => void;
  onSelectItem: (item: MarketItem) => void;
  onToggleLike: (itemId: string) => void;
  onOpenSell: () => void;
  onOpenMy: () => void;
}

const CATEGORIES: Array<{ id: Category; label: string; icon: typeof LayoutGrid; isFree?: boolean }> = [
  { id: '전체', label: '전체', icon: LayoutGrid },
  { id: '전공서적', label: '전공서적', icon: BookOpen },
  { id: '실습기자재', label: '실습기자재', icon: Calculator },
  { id: '과잠·제복', label: '과잠·제복', icon: Shirt },
  { id: '자취·원룸', label: '자취·원룸', icon: Home },
  { id: '무료나눔', label: '무료나눔', icon: Gift, isFree: true },
];

const CAMPUS_ZONES = ['전체 캠퍼스', '7호관 종합관', '학술정보관(도서관)', '학생회관', '정문 버스정류장'];

export function HomeMarketScreen({
  items,
  likedIds,
  currentUser,
  searchBarOpen,
  onSetSearchBarOpen,
  onSelectItem,
  onToggleLike,
  onOpenSell,
  onOpenMy,
}: HomeMarketScreenProps) {
  const [selectedCategory, setSelectedCategory] = useState<Category>('전체');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState<SortOption>('latest');
  const [campusZone, setCampusZone] = useState('전체 캠퍼스');
  const [showZoneMenu, setShowZoneMenu] = useState(false);
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [showAlerts, setShowAlerts] = useState(false);
  const [tickerIdx, setTickerIdx] = useState(0);
  const [onlyGapTime, setOnlyGapTime] = useState(false);

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const t = setInterval(() => {
      setTickerIdx((prev) => (prev + 1) % LIVE_CAMPUS_TICKERS.length);
    }, 4000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (searchBarOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  }, [searchBarOpen]);

  const gapTimeItems = items.filter((item) => item.status !== 'completed' && (item.gapTimeTag || item.isUrgent));

  const filteredItems = items
    .filter((item) => item.status !== 'completed')
    .filter((item) => {
      if (selectedCategory === '무료나눔') {
        return item.isFreeShare || item.category === '무료나눔';
      }
      if (selectedCategory !== '전체') {
        return item.category === selectedCategory;
      }
      return true;
    })
    .filter((item) => {
      if (!onlyGapTime) return true;
      return Boolean(item.gapTimeTag || item.isUrgent);
    })
    .filter((item) => {
      if (campusZone === '전체 캠퍼스') return true;
      if (campusZone.includes('7호관')) return item.primarySpotName.includes('7호관') || item.spots.includes('building7');
      if (campusZone.includes('도서관'))
        return item.primarySpotName.includes('도서관') || item.primarySpotName.includes('학술') || item.spots.includes('library');
      if (campusZone.includes('학생회관'))
        return item.primarySpotName.includes('학생회관') || item.spots.includes('student_hall');
      if (campusZone.includes('정문'))
        return item.primarySpotName.includes('정문') || item.spots.includes('main_gate');
      return true;
    })
    .filter((item) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.sellerDept.toLowerCase().includes(q) ||
        item.primarySpotName.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (sortOption === 'price_asc') return a.price - b.price;
      if (sortOption === 'likes_desc') return b.likes - a.likes;
      return b.createdTimestamp - a.createdTimestamp;
    });

  const sortLabel =
    sortOption === 'latest' ? '최신순' : sortOption === 'price_asc' ? '낮은가격순' : '찜많은순';

  return (
    <div className="relative h-full flex flex-col bg-[#F5F6FA]">
      {/* Sticky Top Header */}
      <header className="shrink-0 bg-white px-4 pt-3 pb-2.5 border-b border-[#F1F5F9] z-20">
        <div className="flex items-center justify-between gap-2">
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowZoneMenu((v) => !v)}
              className="flex items-center gap-1 text-[18px] font-extrabold text-[#111827] tracking-tight cursor-pointer"
            >
              <span>{campusZone === '전체 캠퍼스' ? '인하공전 캠퍼스' : campusZone}</span>
              <MapPin className="w-4 h-4 text-[#EF4444]" />
              <ChevronDown className="w-4 h-4 text-[#475569]" />
            </button>

            {showZoneMenu && (
              <div className="absolute left-0 top-9 w-48 bg-white rounded-2xl shadow-lg border border-[#E2E8F0] py-1.5 z-40">
                {CAMPUS_ZONES.map((zone) => (
                  <button
                    key={zone}
                    type="button"
                    onClick={() => {
                      setCampusZone(zone);
                      setShowZoneMenu(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-[12.5px] font-semibold transition-colors cursor-pointer ${
                      campusZone === zone
                        ? 'bg-[#EEF2FF] text-[#4338CA]'
                        : 'text-[#334155] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    {zone}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="물품 검색"
              onClick={() => onSetSearchBarOpen(!searchBarOpen)}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                searchBarOpen ? 'bg-[#EEF2FF] text-[#4338CA]' : 'bg-[#F8FAFC] text-[#334155] hover:bg-[#EEF2FF]'
              }`}
            >
              <Search className="w-[18px] h-[18px]" />
            </button>

            <div className="relative">
              <button
                type="button"
                aria-label="실시간 알림"
                onClick={() => setShowAlerts((v) => !v)}
                className="relative w-9 h-9 rounded-full bg-[#F8FAFC] text-[#334155] hover:bg-[#EEF2FF] flex items-center justify-center transition-colors cursor-pointer"
              >
                <Bell className="w-[18px] h-[18px]" />
                <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-[#F97316] ring-2 ring-white" />
              </button>

              {showAlerts && (
                <div className="absolute right-0 top-10 w-64 bg-white rounded-2xl shadow-xl border border-[#E2E8F0] p-3 z-40">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[12px] font-bold text-[#111827]">캠퍼스 거래 알림</span>
                    <button
                      type="button"
                      onClick={() => setShowAlerts(false)}
                      className="text-[#94A3B8] hover:text-[#334155] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="space-y-2 text-[11.5px]">
                    <div className="p-2 rounded-xl bg-[#EEF2FF]/70 text-[#1E293B]">
                      <p className="font-bold text-[#4338CA]">기계설계과 24학번 학우</p>
                      <p className="text-[#475569]">12:35 도서관 로비 직거래 약속을 기다리고 있어요.</p>
                    </div>
                    <div className="p-2 rounded-xl bg-[#F8FAFC] text-[#475569]">
                      <p className="font-semibold text-[#0F172A]">내 공강 매칭 알림</p>
                      <p>오늘 점심 공강 시간 거래 가능한 전공서적이 3건 올라왔어요.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onOpenMy}
              aria-label="마이 인하 이동"
              className="w-8 h-8 rounded-full overflow-hidden border border-[#E0E7FF] cursor-pointer shrink-0"
            >
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.name}
                className="w-full h-full object-cover"
              />
            </button>
          </div>
        </div>

        {/* Expandable Search Input */}
        {searchBarOpen && (
          <div className="mt-2.5 flex items-center gap-2 px-3 py-2 rounded-xl bg-[#F1F5F9] border border-[#E2E8F0] focus-within:border-[#4338CA] focus-within:bg-white transition-colors">
            <Search className="w-4 h-4 text-[#64748B] shrink-0" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="전공서적, 실습기자재, 학과, 직거래 장소 검색"
              className="flex-1 bg-transparent text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-[#94A3B8] hover:text-[#475569] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </header>

      {/* Scrollable Feed */}
      <div className="flex-1 overflow-y-auto no-scrollbar pb-24">
        {/* Live Transaction Ticker */}
        <div className="px-4 pt-3 pb-2 bg-white">
          <div className="flex items-center gap-2 px-3 py-2 rounded-full bg-[#F8FAFC] border border-[#EEF0F6]">
            <span className="w-2 h-2 rounded-full bg-[#EF4444] shrink-0" />
            <span className="text-[11.5px] font-medium text-[#475569] truncate">
              ✋ {LIVE_CAMPUS_TICKERS[tickerIdx]}
            </span>
          </div>

          {/* 6 Circular Category Filters */}
          <div className="grid grid-cols-6 gap-1.5 pt-3.5 pb-1">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    setOnlyGapTime(false);
                  }}
                  className="flex flex-col items-center gap-1.5 cursor-pointer group"
                >
                  <div
                    className={`w-11 h-11 rounded-full flex items-center justify-center transition-all ${
                      isActive
                        ? cat.isFree
                          ? 'bg-[#F97316] text-white shadow-[0_4px_12px_rgba(249,115,22,0.3)]'
                          : 'bg-[#4338CA] text-white shadow-[0_4px_12px_rgba(67,56,202,0.28)]'
                        : cat.isFree
                          ? 'bg-[#FFF7ED] text-[#EA580C] border border-[#FFEDD5] group-hover:bg-[#FFEDD5]'
                          : 'bg-[#EEF2FF] text-[#4338CA] group-hover:bg-[#E0E7FF]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span
                    className={`text-[10.5px] whitespace-nowrap tracking-tight ${
                      isActive
                        ? cat.isFree
                          ? 'font-bold text-[#EA580C]'
                          : 'font-bold text-[#4338CA]'
                        : cat.isFree
                          ? 'font-semibold text-[#EA580C]'
                          : 'font-medium text-[#475569]'
                    }`}
                  >
                    {cat.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 1: Gap-Time Immediate Trade Horizontal Carousel */}
        {!searchQuery && selectedCategory === '전체' && gapTimeItems.length > 0 && (
          <section className="mt-3 px-4">
            <div className="flex items-center justify-between mb-2.5">
              <h2 className="text-[15.5px] font-extrabold text-[#111827] flex items-center gap-1">
                <span>지금 공강 시간 즉시 거래 가능</span>
                <Zap className="w-4 h-4 text-[#F59E0B] fill-[#F59E0B]" />
              </h2>
              <button
                type="button"
                onClick={() => setOnlyGapTime((v) => !v)}
                className="inline-flex items-center text-[12px] font-semibold text-[#4338CA] cursor-pointer"
              >
                <span>{onlyGapTime ? '전체보기' : '더보기'}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
              {gapTimeItems.map((item) => (
                <div
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelectItem(item)}
                  onKeyDown={(e) => e.key === 'Enter' && onSelectItem(item)}
                  className="min-w-[162px] max-w-[162px] bg-white rounded-2xl overflow-hidden border border-[#EEF0F6] shadow-[0_2px_10px_rgba(15,23,42,0.04)] hover:shadow-md transition-shadow cursor-pointer shrink-0"
                >
                  <div className="relative h-28 bg-[#F1F5F9] overflow-hidden">
                    <img
                      src={item.images[0]}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                    <span
                      className={`absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold text-white shadow-xs ${
                        item.isUrgent ? 'bg-[#EA580C]' : 'bg-[#4338CA]'
                      }`}
                    >
                      {item.isUrgent ? (
                        <Zap className="w-2.5 h-2.5 fill-white" />
                      ) : (
                        <Clock className="w-2.5 h-2.5" />
                      )}
                      <span>{item.gapTimeTag}</span>
                    </span>
                  </div>
                  <div className="p-2.5">
                    <h3 className="text-[12.5px] font-bold text-[#111827] leading-snug line-clamp-2 min-h-[34px] mb-1">
                      {item.title}
                    </h3>
                    <p className="text-[14.5px] font-extrabold text-[#111827] tabular-nums mb-1">
                      {item.isFreeShare ? '무료나눔' : `₩${item.price.toLocaleString()}`}
                    </p>
                    <p className="flex items-center gap-1 text-[10.5px] text-[#64748B] truncate">
                      <MapPin className="w-3 h-3 text-[#4338CA] shrink-0" />
                      <span className="truncate">{item.primarySpotName}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Section 2: Real-Time Campus Listings 2-Column Grid */}
        <section className="mt-4 px-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <h2 className="text-[15.5px] font-extrabold text-[#111827]">
                실시간 캠퍼스 등록 매물
              </h2>
              {onlyGapTime && (
                <button
                  type="button"
                  onClick={() => setOnlyGapTime(false)}
                  className="px-2 py-0.5 rounded-full bg-[#EEF2FF] text-[#4338CA] text-[10.5px] font-bold cursor-pointer"
                >
                  공강필터 ×
                </button>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowSortMenu((v) => !v)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EEF2FF] text-[#4338CA] text-[11.5px] font-bold cursor-pointer"
              >
                <span>{sortLabel}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {showSortMenu && (
                <div className="absolute right-0 top-8 w-28 bg-white rounded-xl shadow-lg border border-[#E2E8F0] py-1 z-30">
                  {[
                    { id: 'latest' as const, label: '최신순' },
                    { id: 'price_asc' as const, label: '낮은가격순' },
                    { id: 'likes_desc' as const, label: '찜많은순' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setSortOption(opt.id);
                        setShowSortMenu(false);
                      }}
                      className={`w-full text-left px-3 py-1.5 text-[12px] font-semibold cursor-pointer ${
                        sortOption === opt.id
                          ? 'bg-[#EEF2FF] text-[#4338CA]'
                          : 'text-[#334155] hover:bg-[#F8FAFC]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {filteredItems.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#EEF0F6] p-8 text-center">
              <p className="text-[14px] font-bold text-[#334155] mb-1">
                조건에 맞는 캠퍼스 매물이 없습니다
              </p>
              <p className="text-[12px] text-[#94A3B8] mb-3">
                다른 카테고리를 선택하거나 검색어를 변경해보세요.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('전체');
                  setSearchQuery('');
                  setCampusZone('전체 캠퍼스');
                  setOnlyGapTime(false);
                }}
                className="px-4 py-2 rounded-xl bg-[#EEF2FF] text-[#4338CA] text-[12px] font-bold cursor-pointer"
              >
                전체 매물 보기
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {filteredItems.map((item) => {
                const isLiked = likedIds.includes(item.id);
                return (
                  <div
                    key={item.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => onSelectItem(item)}
                    onKeyDown={(e) => e.key === 'Enter' && onSelectItem(item)}
                    className="bg-white rounded-2xl overflow-hidden border border-[#EEF0F6] shadow-[0_2px_10px_rgba(15,23,42,0.04)] hover:shadow-md transition-all cursor-pointer flex flex-col"
                  >
                    <div className="relative h-36 bg-[#F1F5F9] overflow-hidden">
                      <img
                        src={item.images[0]}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                      {item.overlayTag && (
                        <span
                          className={`absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold shadow-xs ${
                            item.isFreeShare
                              ? 'bg-[#F97316] text-white'
                              : item.overlayTag === '인증 학우' || item.isMine
                                ? 'bg-[#4338CA] text-white'
                                : 'bg-white/92 text-[#334155]'
                          }`}
                        >
                          {item.overlayTag}
                        </span>
                      )}

                      <button
                        type="button"
                        aria-label={isLiked ? '찜 해제' : '찜하기'}
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleLike(item.id);
                        }}
                        className="absolute bottom-2 right-2 w-8 h-8 rounded-full bg-white/92 backdrop-blur-xs shadow-sm flex items-center justify-center active:scale-90 transition-transform cursor-pointer"
                      >
                        <Heart
                          className={`w-4 h-4 transition-colors ${
                            isLiked ? 'text-[#EF4444] fill-[#EF4444]' : 'text-[#475569]'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="p-2.5 flex-1 flex flex-col">
                      <span className="inline-block self-start px-2 py-0.5 rounded-md bg-[#EEF2FF] text-[#4338CA] text-[10px] font-bold mb-1.5">
                        {item.sellerDept} {item.sellerYear}
                      </span>

                      <h3 className="text-[12.5px] font-bold text-[#111827] leading-snug line-clamp-2 min-h-[34px] mb-1">
                        {item.title}
                      </h3>

                      <p
                        className={`text-[15px] font-extrabold tabular-nums mb-1 ${
                          item.isFreeShare ? 'text-[#EA580C]' : 'text-[#111827]'
                        }`}
                      >
                        {item.isFreeShare ? '나눔 0원' : `₩${item.price.toLocaleString()}`}
                      </p>

                      <div className="mt-auto pt-1">
                        <p className="text-[11px] text-[#64748B] truncate mb-1">
                          {item.primarySpotName}
                        </p>
                        <div className="flex items-center gap-2.5 text-[11px] text-[#64748B] tabular-nums">
                          <span className="inline-flex items-center gap-0.5">
                            <Heart className={`w-3 h-3 ${isLiked ? 'text-[#EF4444] fill-[#EF4444]' : ''}`} />
                            {item.likes}
                          </span>
                          <span className="inline-flex items-center gap-0.5">
                            <MessageSquare className="w-3 h-3" />
                            {item.chats}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Bottom Campus Safe Trade Trust Card */}
        <div className="px-4 mt-5 mb-2">
          <div className="flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-[#EEF2FF]/80 border border-[#E0E7FF]">
            <div className="w-9 h-9 rounded-full bg-white text-[#4338CA] flex items-center justify-center shrink-0 shadow-xs">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[12.5px] font-bold text-[#1E293B]">
                <span className="text-[#4338CA] font-extrabold">100%</span> 인하공전 학생 인증 캠퍼스 직거래
              </p>
              <p className="text-[11px] text-[#64748B] truncate">
                강의동 로비, 학생회관 앞 안심거래존에서 안전하게 거래하세요
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Orange + Button */}
      <button
        type="button"
        onClick={onOpenSell}
        aria-label="물품 등록하기"
        className="absolute right-4 bottom-4 w-13 h-13 rounded-full bg-[#F97316] hover:bg-[#EA580C] active:scale-95 text-white shadow-[0_8px_20px_rgba(249,115,22,0.42)] flex items-center justify-center transition-all cursor-pointer z-20"
      >
        <Plus className="w-6 h-6" strokeWidth={2.6} />
      </button>
    </div>
  );
}
