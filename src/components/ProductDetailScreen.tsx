import { useRef, useState } from 'react';
import {
  BadgeCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Heart,
  MapPin,
  Share2,
  Shield,
  ShieldCheck,
  Star,
  Store,
  Trees,
  Bus,
  Building2,
} from 'lucide-react';
import { SAFE_SPOTS } from '../data/mockData';
import type { MarketItem, SafeSpotId } from '../types';

interface ProductDetailScreenProps {
  item: MarketItem;
  isLiked: boolean;
  onBack: () => void;
  onToggleLike: () => void;
  onStartChat: (item: MarketItem, spotId: SafeSpotId, mode: 'meetup' | 'escrow') => void;
  onShowToast: (msg: string) => void;
}

export function ProductDetailScreen({
  item,
  isLiked,
  onBack,
  onToggleLike,
  onStartChat,
  onShowToast,
}: ProductDetailScreenProps) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [selectedSpot, setSelectedSpot] = useState<SafeSpotId>(item.spots[0] || 'library');
  const [showSellerModal, setShowSellerModal] = useState(false);

  const touchStartX = useRef<number | null>(null);
  const images = item.images.length > 0 ? item.images : [];
  const totalSlides = Math.max(images.length, 1);

  const discountPercent =
    item.originalPrice && item.originalPrice > item.price && !item.isFreeShare
      ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
      : 0;

  const selectedSpotInfo = SAFE_SPOTS.find((s) => s.id === selectedSpot) || SAFE_SPOTS[0];

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (diff > 40 && slideIdx < totalSlides - 1) {
      setSlideIdx((prev) => prev + 1);
    } else if (diff < -40 && slideIdx > 0) {
      setSlideIdx((prev) => prev - 1);
    }
    touchStartX.current = null;
  };

  const renderSpotIcon = (id: SafeSpotId, active: boolean) => {
    const colorClass = active ? 'text-[#4338CA]' : 'text-[#64748B]';
    if (id === 'library') return <Building2 className={`w-4 h-4 ${colorClass}`} />;
    if (id === 'building7') return <Store className={`w-4 h-4 ${colorClass}`} />;
    if (id === 'student_hall') return <Trees className={`w-4 h-4 ${colorClass}`} />;
    return <Bus className={`w-4 h-4 ${colorClass}`} />;
  };

  return (
    <div className="relative h-full flex flex-col bg-[#F5F6FA]">
      {/* Sticky Top Navigation */}
      <header className="shrink-0 bg-white px-3.5 py-2.5 flex items-center justify-between border-b border-[#F1F5F9] z-20">
        <button
          type="button"
          onClick={onBack}
          aria-label="뒤로 가기"
          className="w-9 h-9 rounded-full hover:bg-[#F1F5F9] flex items-center justify-center text-[#111827] cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <span className="text-[14.5px] font-bold text-[#111827] truncate px-2">상품 상세</span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="공유하기"
            onClick={() => onShowToast('상품 링크가 클립보드에 복사되었습니다!')}
            className="w-9 h-9 rounded-full hover:bg-[#F1F5F9] flex items-center justify-center text-[#334155] cursor-pointer"
          >
            <Share2 className="w-[18px] h-[18px]" />
          </button>
          <div className="w-8 h-8 rounded-full overflow-hidden border border-[#E0E7FF]">
            <img src={item.sellerAvatar} alt={item.sellerName} className="w-full h-full object-cover" />
          </div>
        </div>
      </header>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto no-scrollbar pb-24">
        {/* Multi-image Slider */}
        <div
          className="relative h-[290px] bg-[#E2E8F0] select-none overflow-hidden"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <img
            src={images[slideIdx]}
            alt={`${item.title} 이미지 ${slideIdx + 1}`}
            className="w-full h-full object-cover transition-opacity duration-200"
          />

          {/* Slide Counter Pill */}
          <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-xs text-white text-[11px] font-bold tabular-nums">
            {slideIdx + 1} / {totalSlides}
          </div>

          {/* Left/Right Navigation Arrows */}
          {totalSlides > 1 && (
            <>
              <button
                type="button"
                aria-label="이전 사진"
                onClick={() => setSlideIdx((prev) => (prev > 0 ? prev - 1 : totalSlides - 1))}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/35 hover:bg-black/55 text-white flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="다음 사진"
                onClick={() => setSlideIdx((prev) => (prev < totalSlides - 1 ? prev + 1 : 0))}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/35 hover:bg-black/55 text-white flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}

          {/* Condition Overlay Badge */}
          <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-xs text-white text-[11px] font-semibold">
            <BadgeCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>{item.conditionBadge || item.condition}</span>
          </div>

          {/* Indicator Dots */}
          {totalSlides > 1 && (
            <div className="absolute bottom-3.5 right-3 flex items-center gap-1.5">
              {images.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`${idx + 1}번째 이미지 보기`}
                  onClick={() => setSlideIdx(idx)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === slideIdx ? 'w-4 bg-white' : 'w-1.5 bg-white/55'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        <div className="px-4 pt-3 space-y-3">
          {/* Seller Card */}
          <div className="bg-white rounded-2xl p-3.5 border border-[#EEF0F6] shadow-[0_2px_10px_rgba(15,23,42,0.03)] flex items-center gap-3">
            <div className="relative shrink-0">
              <img
                src={item.sellerAvatar}
                alt={item.sellerName}
                className="w-11 h-11 rounded-full object-cover border border-[#E0E7FF]"
              />
              <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#4338CA] text-white flex items-center justify-center ring-2 ring-white">
                <CheckCircle2 className="w-3 h-3" />
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 mb-1">
                <span className="text-[14px] font-extrabold text-[#111827]">
                  {item.sellerDept} {item.sellerYear}
                </span>
                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#EDE9FE] text-[#4338CA] text-[10px] font-bold">
                  인증완료 🛡️
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11.5px]">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#EEF2FF] text-[#4338CA] font-bold tabular-nums">
                  <Star className="w-3 h-3 fill-[#4338CA]" />
                  매너학점 {item.sellerManner.toFixed(2)} / 4.5
                </span>
                <span className="text-[#64748B] font-medium tabular-nums">
                  무사고 {item.sellerNoAccidentCount}회
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowSellerModal(true)}
              className="px-2.5 py-1.5 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF2FF] text-[#4338CA] text-[11.5px] font-bold flex items-center gap-0.5 shrink-0 cursor-pointer"
            >
              <span>프로필</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Behavioral Social Proof Strip */}
          <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-[#FFF1F2] border border-[#FFE4E6]">
            <div className="w-7 h-7 rounded-full bg-[#F97316] text-white flex items-center justify-center shrink-0">
              <Flame className="w-4 h-4 fill-white" />
            </div>
            <div className="text-[11.5px] leading-snug">
              <p className="font-bold text-[#9F1239]">
                지금 같은 과 학우 <span className="tabular-nums">{item.viewersNow}</span>명이 이 물품을 함께 보고 있어요!
              </p>
              <p className="font-semibold text-[#EA580C] tabular-nums">
                오늘 중 거래 마감 확률 {item.closeProbability}%
              </p>
            </div>
          </div>

          {/* Item Main Content Card */}
          <div className="bg-white rounded-2xl p-4 border border-[#EEF0F6] shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
            <div className="flex items-center justify-between mb-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[#EEF2FF] text-[#4338CA] text-[11px] font-bold">
                {item.overlayTag || item.category}
              </span>
              <span className="text-[11.5px] text-[#94A3B8] font-medium">{item.createdAt}</span>
            </div>

            <h1 className="text-[17.5px] font-extrabold text-[#111827] leading-snug mb-2">
              {item.title}
            </h1>

            <div className="flex items-baseline gap-2 mb-3">
              <span
                className={`text-[24px] font-black tabular-nums ${
                  item.isFreeShare ? 'text-[#EA580C]' : 'text-[#111827]'
                }`}
              >
                {item.isFreeShare ? '나눔 0원' : `₩${item.price.toLocaleString()}`}
              </span>
              {item.originalPrice && !item.isFreeShare && (
                <span className="text-[14px] text-[#94A3B8] line-through tabular-nums">
                  ₩{item.originalPrice.toLocaleString()}
                </span>
              )}
              {discountPercent > 0 && (
                <span className="px-2 py-0.5 rounded-md bg-[#FFF1F2] text-[#E11D48] text-[11px] font-extrabold tabular-nums">
                  {discountPercent}% 절약
                </span>
              )}
            </div>

            {item.noteHighlight && (
              <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[#4338CA] bg-[#F5F7FF] px-3 py-2 rounded-xl mb-3">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{item.noteHighlight}</span>
              </div>
            )}

            <p className="text-[13px] text-[#475569] leading-[1.6] whitespace-pre-line">
              {item.description}
            </p>
          </div>

          {/* Safe Direct Trade Spots Card */}
          <div className="bg-white rounded-2xl p-4 border border-[#EEF0F6] shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#4338CA]" />
                <h2 className="text-[14.5px] font-extrabold text-[#111827]">
                  인하공전 안심 직거래 스팟
                </h2>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-[#EEF2FF] text-[#4338CA] text-[10px] font-bold">
                CCTV 24H 상시녹화
              </span>
            </div>

            {/* Interactive Campus Map Visualization */}
            <div className="relative h-28 rounded-2xl bg-[#EEF2FF]/65 border border-[#E0E7FF] overflow-hidden mb-3">
              <div
                className="absolute inset-0 opacity-45"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, #CBD5E1 1px, transparent 1px), linear-gradient(to bottom, #CBD5E1 1px, transparent 1px)',
                  backgroundSize: '26px 26px',
                }}
              />
              {/* Campus Building Labels */}
              <span className="absolute top-3 left-[36%] px-2 py-0.5 rounded-md bg-white/80 text-[9.5px] font-semibold text-[#64748B]">
                도서관
              </span>
              <span className="absolute bottom-4 left-5 px-2 py-0.5 rounded-md bg-white/80 text-[9.5px] font-semibold text-[#64748B]">
                7호관 종합관
              </span>
              <span className="absolute bottom-4 right-[24%] px-2 py-0.5 rounded-md bg-white/80 text-[9.5px] font-semibold text-[#64748B]">
                학생회관
              </span>
              <span className="absolute top-5 right-3 px-2 py-0.5 rounded-md bg-white/80 text-[9.5px] font-semibold text-[#64748B]">
                정문 광장
              </span>

              {/* Active Spot Pin */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white shadow-md border border-[#C7D2FE]">
                  <MapPin className="w-3.5 h-3.5 text-[#4338CA] fill-[#4338CA]/20" />
                  <span className="text-[11.5px] font-extrabold text-[#1E293B]">
                    선택 구역: {selectedSpotInfo.shortName}
                  </span>
                </div>
              </div>
            </div>

            {/* 4 Radio Options */}
            <div className="space-y-2">
              {SAFE_SPOTS.map((spot) => {
                const isSelected = selectedSpot === spot.id;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => setSelectedSpot(spot.id)}
                    className={`w-full text-left p-3 rounded-2xl border transition-all flex items-center gap-3 cursor-pointer ${
                      isSelected
                        ? 'bg-[#EEF2FF]/65 border-[#4338CA]'
                        : 'bg-[#F8FAFC] border-[#EEF0F6] hover:bg-[#F1F5F9]'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                        isSelected ? 'bg-[#E0E7FF]' : 'bg-white border border-[#E2E8F0]'
                      }`}
                    >
                      {renderSpotIcon(spot.id, isSelected)}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[12.5px] font-extrabold text-[#111827]">
                          {spot.name}
                        </span>
                        {spot.isCctvFocused && (
                          <span className="px-1.5 py-0.5 rounded-full bg-[#4338CA] text-white text-[9.5px] font-bold">
                            CCTV 집중 구역
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#64748B] truncate mt-0.5">{spot.subText}</p>
                    </div>

                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        isSelected ? 'border-[#4338CA] bg-[#4338CA]' : 'border-[#CBD5E1] bg-white'
                      }`}
                    >
                      {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Action Bar */}
      <div className="shrink-0 bg-white border-t border-[#E5E7EB] px-4 py-2.5 flex items-center gap-2 z-20">
        <button
          type="button"
          onClick={onToggleLike}
          aria-label={isLiked ? '찜 취소' : '찜하기'}
          className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
            isLiked
              ? 'bg-[#FFF1F2] border-[#FECDD3] text-[#EF4444]'
              : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B] hover:text-[#EF4444]'
          }`}
        >
          <Heart className={`w-5 h-5 ${isLiked ? 'fill-[#EF4444]' : ''}`} />
        </button>

        <button
          type="button"
          onClick={() => onStartChat(item, selectedSpot, 'meetup')}
          className="flex-1 h-11 rounded-xl bg-[#E0E7FF] hover:bg-[#C7D2FE] text-[#3730A3] text-[12.5px] font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap px-2"
        >
          <Clock className="w-4 h-4 shrink-0" />
          <span>공강 직거래 약속</span>
        </button>

        <button
          type="button"
          onClick={() => onStartChat(item, selectedSpot, 'escrow')}
          className="flex-1 h-11 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-[12.5px] font-extrabold flex items-center justify-center gap-1.5 shadow-[0_6px_16px_rgba(249,115,22,0.28)] transition-colors cursor-pointer whitespace-nowrap px-2"
        >
          <Shield className="w-4 h-4 shrink-0" />
          <span>인하 안심에스크로</span>
        </button>
      </div>

      {/* Seller Profile Mini Sheet */}
      {showSellerModal && (
        <div className="absolute inset-0 bg-black/45 backdrop-blur-xs z-40 flex items-end">
          <div className="w-full bg-white rounded-t-3xl p-5 animate-fade-slide-up">
            <div className="w-10 h-1 bg-[#E2E8F0] rounded-full mx-auto mb-4" />
            <div className="flex items-center gap-3 mb-4">
              <img
                src={item.sellerAvatar}
                alt={item.sellerName}
                className="w-14 h-14 rounded-full object-cover border border-[#E0E7FF]"
              />
              <div>
                <p className="text-[16px] font-extrabold text-[#111827]">
                  {item.sellerName} ({item.sellerDept} {item.sellerYear})
                </p>
                <p className="text-[12px] text-[#4338CA] font-bold">
                  ✓ @itc.ac.kr 재학생 인증 · 매너학점 {item.sellerManner.toFixed(2)} / 4.50
                </p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 mb-4">
              <div className="bg-[#F8FAFC] rounded-xl p-2.5 text-center">
                <p className="text-[10.5px] text-[#64748B]">무사고 거래</p>
                <p className="text-[14px] font-extrabold text-[#111827] tabular-nums">
                  {item.sellerNoAccidentCount}회
                </p>
              </div>
              <div className="bg-[#F8FAFC] rounded-xl p-2.5 text-center">
                <p className="text-[10.5px] text-[#64748B]">약속 준수율</p>
                <p className="text-[14px] font-extrabold text-[#4338CA] tabular-nums">100%</p>
              </div>
              <div className="bg-[#F8FAFC] rounded-xl p-2.5 text-center">
                <p className="text-[10.5px] text-[#64748B]">응답 속도</p>
                <p className="text-[14px] font-extrabold text-[#111827]">5분 이내</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowSellerModal(false)}
              className="w-full py-3 rounded-xl bg-[#4338CA] text-white text-[13.5px] font-bold cursor-pointer"
            >
              닫기
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
