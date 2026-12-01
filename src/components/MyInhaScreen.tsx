import { useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronRight,
  Edit3,
  GraduationCap,
  Heart,
  HelpCircle,
  MapPin,
  RotateCcw,
  Settings,
  Share2,
  Star,
  X,
} from 'lucide-react';
import { PRAISE_BADGES } from '../data/mockData';
import { isSupabaseActive } from '../lib/supabase';
import type { MarketItem, ReviewItem, StudentUser } from '../types';

interface MyInhaScreenProps {
  currentUser: StudentUser;
  items: MarketItem[];
  likedIds: string[];
  reviews: ReviewItem[];
  onSelectItem: (item: MarketItem) => void;
  onMarkItemCompleted: (itemId: string) => void;
  onToggleLike: (itemId: string) => void;
  onUpdateProfile: (name: string, department: string) => void;
  onResetDemo: () => void;
  onLogoutToOnboarding: () => void;
  onShowToast: (msg: string) => void;
}

type MyTab = 'selling' | 'completed' | 'reviews' | 'liked';

export function MyInhaScreen({
  currentUser,
  items,
  likedIds,
  reviews,
  onSelectItem,
  onMarkItemCompleted,
  onToggleLike,
  onUpdateProfile,
  onResetDemo,
  onLogoutToOnboarding,
  onShowToast,
}: MyInhaScreenProps) {
  const [activeTab, setActiveTab] = useState<MyTab>('completed');
  const [showEditModal, setShowEditModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [editName, setEditName] = useState(currentUser.name);
  const [editDept, setEditDept] = useState(currentUser.department);

  const mySellingItems = items.filter((i) => i.isMine && i.status !== 'completed');
  const myCompletedItems = items.filter((i) => i.isMine && i.status === 'completed');
  const likedItems = items.filter((i) => likedIds.includes(i.id));

  const totalCompletedCount = 26 + myCompletedItems.length;
  const scorePercent = Math.min(100, Math.max(10, ((currentUser.mannerScore - 3.0) / 1.5) * 100));

  return (
    <div className="relative h-full flex flex-col bg-[#F5F6FA]">
      {/* Top Header */}
      <header className="shrink-0 bg-white px-4 pt-3 pb-2.5 border-b border-[#EEF0F6] flex items-center justify-between z-20">
        <div>
          <span className="block text-[10px] font-extrabold text-[#4338CA] tracking-wider">INHATTC</span>
          <h1 className="text-[17px] font-extrabold text-[#111827] leading-tight">마이 인하 프로필</h1>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="설정"
            onClick={() => setShowSettingsModal(true)}
            className="w-9 h-9 rounded-full hover:bg-[#F1F5F9] flex items-center justify-center text-[#334155] cursor-pointer"
          >
            <Settings className="w-[19px] h-[19px]" />
          </button>
          <button
            type="button"
            aria-label="프로필 공유"
            onClick={() => onShowToast('내 매너학점 프로필 카드 링크가 복사되었습니다!')}
            className="w-9 h-9 rounded-full hover:bg-[#F1F5F9] flex items-center justify-center text-[#334155] cursor-pointer"
          >
            <Share2 className="w-[19px] h-[19px]" />
          </button>
        </div>
      </header>

      {/* Scrollable Profile Body */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-3 pb-6 space-y-3">
        {/* Student Profile Card */}
        <section className="bg-white rounded-3xl p-4 border border-[#EEF0F6] shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
          <div className="flex items-start gap-3 mb-2.5">
            <div className="relative shrink-0">
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.name}
                className="w-14 h-14 rounded-full object-cover border-2 border-[#E0E7FF]"
              />
              <span className="absolute bottom-0 right-0 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2 mb-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-[17px] font-extrabold text-[#111827]">
                    {currentUser.name}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#EEF2FF] text-[#4338CA] text-[10.5px] font-bold">
                    재학생
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditName(currentUser.name);
                    setEditDept(currentUser.department);
                    setShowEditModal(true);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EEF2FF] hover:bg-[#E0E7FF] text-[#4338CA] text-[11px] font-bold shrink-0 cursor-pointer"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>프로필 수정</span>
                </button>
              </div>

              <p className="text-[12px] text-[#475569] font-medium">
                {currentUser.department} {currentUser.admissionYear} ·{' '}
                <span className="text-[#4338CA] font-bold">✓ itc.ac.kr 인증됨</span>
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EEF2FF]/75 text-[#4338CA] text-[11.5px] font-bold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>2026년 2학기 재학 인증 완료</span>
          </div>
        </section>

        {/* Campus Manner Score Card */}
        <section className="bg-white rounded-3xl p-4 border border-[#EEF0F6] shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-[#4338CA]" />
              <h2 className="text-[14px] font-extrabold text-[#111827]">캠퍼스 매너학점</h2>
              <HelpCircle className="w-3.5 h-3.5 text-[#94A3B8]" />
            </div>
            <button
              type="button"
              onClick={() => onShowToast('공강 약속 준수율, 응답 속도, 거래 후기를 합산하여 4.50 만점으로 산출됩니다.')}
              className="inline-flex items-center text-[11.5px] font-bold text-[#4338CA] cursor-pointer"
            >
              <span>산출 기준</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-baseline gap-1.5">
              <span className="text-[32px] font-black text-[#4338CA] leading-none tabular-nums">
                {currentUser.mannerScore.toFixed(2)}
              </span>
              <span className="text-[12.5px] font-semibold text-[#64748B] tabular-nums">
                / 4.50 만점
              </span>
            </div>

            <div className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-2xl bg-[#EDE9FE] text-[#4338CA] text-[10.5px] font-extrabold leading-tight">
              <Award className="w-3.5 h-3.5 shrink-0" />
              <span>우수 장학생 레벨 (상위 3%)</span>
            </div>
          </div>

          {/* Gradient Progress Gauge */}
          <div className="h-2.5 w-full rounded-full bg-[#EEF2FF] overflow-hidden mb-1.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#4338CA] via-[#7C3AED] to-[#F97316] transition-all duration-300"
              style={{ width: `${scorePercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[10.5px] mb-3.5 tabular-nums">
            <span className="text-[#94A3B8]">기본 3.0</span>
            <span className="font-bold text-[#4338CA]">
              학사경고 없음 ({currentUser.mannerScore.toFixed(2)} 학점)
            </span>
            <span className="text-[#94A3B8]">수석 4.5</span>
          </div>

          {/* 3 KPI Boxes */}
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-2xl bg-[#F5F7FF] p-2.5 text-center">
              <p className="text-[10.5px] font-medium text-[#64748B] mb-0.5">총 거래 횟수</p>
              <p className="text-[15px] font-extrabold text-[#111827] tabular-nums">
                {currentUser.tradeCount}회
              </p>
            </div>
            <div className="rounded-2xl bg-[#F5F7FF] p-2.5 text-center">
              <p className="text-[10.5px] font-medium text-[#64748B] mb-0.5">약속 준수율</p>
              <p className="text-[15px] font-extrabold text-[#4338CA] tabular-nums">
                {currentUser.promiseRate}%
              </p>
            </div>
            <div className="rounded-2xl bg-[#F5F7FF] p-2.5 text-center">
              <p className="text-[10.5px] font-medium text-[#64748B] mb-0.5">응답 속도</p>
              <p className="text-[15px] font-extrabold text-[#111827]">{currentUser.responseSpeed}</p>
            </div>
          </div>
        </section>

        {/* Compliment Badges */}
        <section className="bg-white rounded-3xl p-4 border border-[#EEF0F6] shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-1.5">
              <h2 className="text-[14px] font-extrabold text-[#111827]">학우들이 남긴 거래 칭찬</h2>
              <span className="w-1.5 h-1.5 rounded-full bg-[#F97316]" aria-hidden="true" />
            </div>
            <span className="text-[11.5px] font-semibold text-[#64748B] tabular-nums">총 76개 칭찬</span>
          </div>

          <div className="flex flex-col items-start gap-2">
            {PRAISE_BADGES.map((badge) => (
              <div
                key={badge.label}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F5F7FF] border border-[#E0E7FF]/70 text-[12px]"
              >
                <span>{badge.emoji}</span>
                <span className="font-semibold text-[#1E293B]">{badge.label}</span>
                <span className="font-extrabold text-[#4338CA] tabular-nums">{badge.count}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Synced 4-Tab Bar */}
        <div className="bg-white rounded-2xl p-1 border border-[#EEF0F6] grid grid-cols-4 gap-1">
          {[
            { id: 'selling' as const, label: '판매중', count: mySellingItems.length },
            { id: 'completed' as const, label: '거래완료', count: totalCompletedCount },
            { id: 'reviews' as const, label: '받은 후기', count: reviews.length + 26 },
            { id: 'liked' as const, label: '찜 목록', count: likedItems.length },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-1 rounded-xl text-[11.5px] font-bold transition-all cursor-pointer whitespace-nowrap tabular-nums ${
                  active
                    ? 'bg-[#EEF2FF] text-[#4338CA] shadow-2xs'
                    : 'text-[#64748B] hover:text-[#111827]'
                }`}
              >
                {tab.label} {tab.count}
              </button>
            );
          })}
        </div>

        {/* Tab Contents */}
        {activeTab === 'selling' && (
          <div className="space-y-2.5">
            {mySellingItems.length === 0 ? (
              <div className="bg-white rounded-2xl p-6 text-center border border-[#EEF0F6]">
                <p className="text-[13px] font-bold text-[#334155]">현재 판매중인 내 물품이 없습니다.</p>
                <p className="text-[11.5px] text-[#94A3B8] mt-1">
                  하단 물품등록 탭에서 전공서적이나 기자재를 올려보세요!
                </p>
              </div>
            ) : (
              mySellingItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl p-3 border border-[#EEF0F6] flex items-center gap-3"
                >
                  <img
                    src={item.images[0]}
                    alt={item.title}
                    onClick={() => onSelectItem(item)}
                    className="w-16 h-16 rounded-xl object-cover shrink-0 cursor-pointer"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="px-1.5 py-0.5 rounded-md bg-[#EEF2FF] text-[#4338CA] text-[10px] font-bold">
                        {item.status === 'reserved' ? '예약중' : '판매중'}
                      </span>
                      <span className="text-[11px] text-[#64748B] truncate">{item.primarySpotName}</span>
                    </div>
                    <p
                      onClick={() => onSelectItem(item)}
                      className="text-[13px] font-bold text-[#111827] truncate cursor-pointer"
                    >
                      {item.title}
                    </p>
                    <p className="text-[14px] font-extrabold text-[#111827] tabular-nums">
                      {item.isFreeShare ? '나눔 0원' : `${item.price.toLocaleString()}원`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onMarkItemCompleted(item.id)}
                    className="px-2.5 py-1.5 rounded-xl bg-[#EEF2FF] hover:bg-[#4338CA] text-[#4338CA] hover:text-white text-[11px] font-bold transition-colors shrink-0 cursor-pointer"
                  >
                    거래완료
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {(activeTab === 'completed' || activeTab === 'reviews') && (
          <div className="space-y-3">
            {/* Newly completed user items */}
            {activeTab === 'completed' &&
              myCompletedItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl p-3.5 border border-[#EEF0F6] flex items-center gap-3"
                >
                  <div className="relative shrink-0">
                    <img
                      src={item.images[0]}
                      alt={item.title}
                      className="w-16 h-16 rounded-xl object-cover"
                    />
                    <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded-md bg-black/70 text-white text-[9.5px] font-bold">
                      완료
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="px-1.5 py-0.5 rounded-md bg-[#EEF2FF] text-[#4338CA] text-[10px] font-bold">
                        {item.sellerDept}
                      </span>
                      <span className="text-[11px] text-[#64748B]">{item.primarySpotName}</span>
                    </div>
                    <p className="text-[13.5px] font-bold text-[#111827] truncate">{item.title}</p>
                    <p className="text-[14px] font-extrabold text-[#111827] tabular-nums">
                      {item.isFreeShare ? '무료나눔' : `${item.price.toLocaleString()}원`}
                    </p>
                  </div>
                </div>
              ))}

            {/* Default Reviews & Completed Trades */}
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-white rounded-2xl p-3.5 border border-[#EEF0F6] shadow-[0_2px_8px_rgba(15,23,42,0.03)]"
              >
                {activeTab === 'completed' && (
                  <div className="flex items-center gap-3 mb-3">
                    <div className="relative shrink-0">
                      <img
                        src={rev.itemImage}
                        alt={rev.itemTitle}
                        className="w-16 h-16 rounded-xl object-cover border border-[#F1F5F9]"
                      />
                      <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded-md bg-black/70 text-white text-[9.5px] font-bold">
                        완료
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-[11px] mb-0.5">
                        <span className="px-1.5 py-0.5 rounded-md bg-[#EEF2FF] text-[#4338CA] font-bold">
                          {rev.itemDeptTag}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-[#64748B]">
                          <MapPin className="w-3 h-3" />
                          {rev.itemSpot}
                        </span>
                      </div>
                      <h3 className="text-[13.5px] font-bold text-[#111827] truncate mb-0.5">
                        {rev.itemTitle}
                      </h3>
                      <div className="flex items-center justify-between">
                        <span className="text-[14px] font-extrabold text-[#111827] tabular-nums">
                          {rev.itemPrice.toLocaleString()}원
                        </span>
                        <span className="text-[11px] text-[#94A3B8]">{rev.dateLabel}</span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="rounded-xl bg-[#F8FAFC] p-3">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-5 h-5 rounded-full flex items-center justify-center text-[10.5px] font-extrabold text-[#4338CA]"
                        style={{ backgroundColor: rev.buyerBadgeColor }}
                      >
                        {rev.buyerInitial}
                      </span>
                      <span className="text-[11.5px] font-bold text-[#1E293B]">{rev.buyerDept}</span>
                    </div>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3 h-3 text-[#F59E0B] fill-[#F59E0B]" />
                      ))}
                    </div>
                  </div>
                  <p className="text-[12px] text-[#475569] leading-[1.5]">"{rev.comment}"</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'liked' && (
          <div className="space-y-2.5">
            {likedItems.length === 0 ? (
              <div className="bg-white rounded-2xl p-6 text-center border border-[#EEF0F6]">
                <p className="text-[13px] font-bold text-[#334155]">찜한 캠퍼스 매물이 없습니다.</p>
                <p className="text-[11.5px] text-[#94A3B8] mt-1">
                  홈 피드에서 마음에 드는 물품의 하트를 눌러보세요!
                </p>
              </div>
            ) : (
              likedItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => onSelectItem(item)}
                  className="bg-white rounded-2xl p-3 border border-[#EEF0F6] flex items-center gap-3 cursor-pointer hover:border-[#C7D2FE] transition-colors"
                >
                  <img
                    src={item.images[0]}
                    alt={item.title}
                    className="w-16 h-16 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="inline-block px-1.5 py-0.5 rounded-md bg-[#EEF2FF] text-[#4338CA] text-[10px] font-bold mb-0.5">
                      {item.sellerDept} {item.sellerYear}
                    </span>
                    <p className="text-[13px] font-bold text-[#111827] truncate">{item.title}</p>
                    <p className="text-[14px] font-extrabold text-[#111827] tabular-nums">
                      {item.isFreeShare ? '나눔 0원' : `₩${item.price.toLocaleString()}`}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="찜 해제"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleLike(item.id);
                    }}
                    className="w-9 h-9 rounded-full bg-[#FFF1F2] text-[#EF4444] flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <Heart className="w-4 h-4 fill-[#EF4444]" />
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Edit Profile Modal */}
      {showEditModal && (
        <div className="absolute inset-0 bg-black/45 backdrop-blur-xs z-40 flex items-end">
          <div className="w-full bg-white rounded-t-3xl p-5 animate-fade-slide-up">
            <div className="w-10 h-1 bg-[#E2E8F0] rounded-full mx-auto mb-3" />
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[15.5px] font-extrabold text-[#111827]">학우 프로필 수정</h3>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="w-8 h-8 rounded-full bg-[#F1F5F9] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 mb-4">
              <div>
                <label className="block text-[12px] font-bold text-[#334155] mb-1">이름 / 닉네임</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[13.5px] font-semibold outline-none focus:border-[#4338CA]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-bold text-[#334155] mb-1">소속 학과</label>
                <input
                  type="text"
                  value={editDept}
                  onChange={(e) => setEditDept(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[13.5px] font-semibold outline-none focus:border-[#4338CA]"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onUpdateProfile(editName.trim() || currentUser.name, editDept.trim() || currentUser.department);
                setShowEditModal(false);
              }}
              className="w-full py-3 rounded-xl bg-[#4338CA] text-white text-[13.5px] font-bold cursor-pointer"
            >
              저장하기
            </button>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettingsModal && (
        <div className="absolute inset-0 bg-black/45 backdrop-blur-xs z-40 flex items-end">
          <div className="w-full bg-white rounded-t-3xl p-5 animate-fade-slide-up">
            <div className="w-10 h-1 bg-[#E2E8F0] rounded-full mx-auto mb-3" />
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[15.5px] font-extrabold text-[#111827]">계정 및 데이터 설정</h3>
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                className="w-8 h-8 rounded-full bg-[#F1F5F9] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] mb-3 text-[12px]">
              <p className="font-bold text-[#111827] mb-0.5">데이터 저장 모드</p>
              <p className="text-[#64748B]">
                {isSupabaseActive()
                  ? 'Supabase 실시간 연동 + 로컬 하이브리드 백업 활성화'
                  : '로컬 스토리지(Mock + localStorage) 모드 동작 중'}
              </p>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  onResetDemo();
                  setShowSettingsModal(false);
                }}
                className="w-full py-3 px-4 rounded-xl bg-[#EEF2FF] text-[#4338CA] text-[13px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>초기 목업 데이터로 복원</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowSettingsModal(false);
                  onLogoutToOnboarding();
                }}
                className="w-full py-3 px-4 rounded-xl bg-[#FFF1F2] text-[#E11D48] text-[13px] font-bold cursor-pointer"
              >
                온보딩 인증 화면으로 돌아가기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
