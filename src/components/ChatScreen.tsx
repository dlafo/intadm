import { useEffect, useRef, useState } from 'react';
import {
  Award,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  Clock,
  Flag,
  Handshake,
  MapPin,
  MoreVertical,
  Plus,
  Send,
  Shield,
  Smile,
  Star,
  Zap,
} from 'lucide-react';
import type { ChatMessage, ChatRoom } from '../types';

interface ChatScreenProps {
  rooms: ChatRoom[];
  activeRoomId: string;
  onSelectRoom: (roomId: string) => void;
  onBack: () => void;
  onSendMessage: (roomId: string, text: string) => void;
  onConfirmAppointment: (roomId: string) => void;
  onConfirmEscrow: (roomId: string) => void;
  onToggleCalendar: (roomId: string, msgId: string) => void;
  onSubmitMannerReview: (roomId: string, msgId: string, rating: number, praise: string) => void;
  onShowToast: (msg: string) => void;
}

const QUICK_CHIPS = [
  '🏃 지금 출발했어요!',
  '📍 1층 카페 앞 도착했습니다',
  '네, 천천히 오셔도 됩니다 :)',
  '직거래 장소 확인했습니다!',
];

const EMOJI_PRESETS = ['😊', '👍', '📚', '☕', '🙏', '🙌'];

export function ChatScreen({
  rooms,
  activeRoomId,
  onSelectRoom,
  onBack,
  onSendMessage,
  onConfirmAppointment,
  onConfirmEscrow,
  onToggleCalendar,
  onSubmitMannerReview,
  onShowToast,
}: ChatScreenProps) {
  const activeRoom = rooms.find((r) => r.id === activeRoomId) || rooms[0];
  const [inputText, setInputText] = useState('');
  const [showRoomSwitcher, setShowRoomSwitcher] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showEscrowModal, setShowEscrowModal] = useState(false);
  const [reviewModalMsgId, setReviewModalMsgId] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [selectedPraise, setSelectedPraise] = useState('공강 시간 칼약속');

  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeRoom?.messages.length, activeRoomId]);

  if (!activeRoom) return null;

  const hasConfirmedAppointment = activeRoom.messages.some((m) => m.sender === 'appointment');

  const handleSend = () => {
    const trimmed = inputText.trim();
    if (!trimmed) return;
    onSendMessage(activeRoom.id, trimmed);
    setInputText('');
    setShowEmojiPicker(false);
  };

  return (
    <div className="relative h-full flex flex-col bg-[#F5F6FA]">
      {/* Top Header */}
      <header className="shrink-0 bg-white px-3.5 py-2.5 border-b border-[#EEF0F6] flex items-center justify-between z-20">
        <button
          type="button"
          onClick={onBack}
          aria-label="뒤로 가기"
          className="w-9 h-9 rounded-full hover:bg-[#F1F5F9] flex items-center justify-center text-[#111827] cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="relative flex-1 min-w-0 flex justify-center">
          <button
            type="button"
            onClick={() => setShowRoomSwitcher((v) => !v)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl hover:bg-[#F8FAFC] text-[14.5px] font-extrabold text-[#111827] truncate cursor-pointer"
          >
            <span className="truncate">1:1 채팅 · {activeRoom.peerDeptYear}</span>
            {rooms.length > 1 && <ChevronDown className="w-4 h-4 text-[#64748B] shrink-0" />}
          </button>

          {showRoomSwitcher && rooms.length > 1 && (
            <div className="absolute top-10 w-64 bg-white rounded-2xl shadow-xl border border-[#E2E8F0] py-1.5 z-40">
              {rooms.map((room) => (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => {
                    onSelectRoom(room.id);
                    setShowRoomSwitcher(false);
                  }}
                  className={`w-full text-left px-3.5 py-2 flex items-center gap-2.5 cursor-pointer ${
                    room.id === activeRoom.id ? 'bg-[#EEF2FF]' : 'hover:bg-[#F8FAFC]'
                  }`}
                >
                  <img
                    src={room.itemImage}
                    alt={room.itemTitle}
                    className="w-8 h-8 rounded-lg object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] font-bold text-[#111827] truncate">{room.itemTitle}</p>
                    <p className="text-[10.5px] text-[#64748B] truncate">{room.peerDeptYear}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          aria-label="채팅 메뉴"
          onClick={() => onShowToast('인하공전 안심 채팅방 · 신고 및 차단 기능 활성화됨')}
          className="w-9 h-9 rounded-full hover:bg-[#F1F5F9] flex items-center justify-center text-[#334155] cursor-pointer"
        >
          <MoreVertical className="w-4 h-4" />
        </button>
      </header>

      {/* Top Product Summary Bar */}
      <div className="shrink-0 px-3.5 pt-2.5 pb-2 bg-[#F5F6FA]">
        <div className="bg-white rounded-2xl p-2.5 border border-[#EEF0F6] shadow-[0_2px_8px_rgba(15,23,42,0.03)] flex items-center gap-2.5">
          <img
            src={activeRoom.itemImage}
            alt={activeRoom.itemTitle}
            className="w-11 h-11 rounded-xl object-cover shrink-0 border border-[#F1F5F9]"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 mb-0.5">
              <span
                className={`px-1.5 py-0.5 rounded-md text-[9.5px] font-bold shrink-0 ${
                  activeRoom.statusLabel === '에스크로 보호중'
                    ? 'bg-[#FFF7ED] text-[#EA580C]'
                    : 'bg-[#EDE9FE] text-[#4338CA]'
                }`}
              >
                {activeRoom.statusLabel}
              </span>
              <span className="text-[12.5px] font-bold text-[#111827] truncate">
                {activeRoom.itemTitle}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[12px]">
              <span className="font-extrabold text-[#111827] tabular-nums">
                {activeRoom.itemPrice === 0 ? '무료나눔' : `₩${activeRoom.itemPrice.toLocaleString()}`}
              </span>
              <span className="text-[#94A3B8]">·</span>
              <span className="inline-flex items-center gap-0.5 text-[11px] text-[#64748B] truncate">
                <MapPin className="w-3 h-3 text-[#4338CA] shrink-0" />
                {activeRoom.itemLocationLabel}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowEscrowModal(true)}
            className={`px-3 py-2 rounded-full text-[11.5px] font-bold shrink-0 transition-colors cursor-pointer ${
              activeRoom.statusLabel === '에스크로 보호중'
                ? 'bg-[#FFF7ED] text-[#EA580C] border border-[#FDBA74]'
                : 'bg-[#4338CA] hover:bg-[#3730A3] text-white shadow-xs'
            }`}
          >
            {activeRoom.statusLabel === '에스크로 보호중' ? '결제 완료' : '결제 확인'}
          </button>
        </div>
      </div>

      {/* Scrollable Chat Stream */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-3.5 pb-4 space-y-3">
        {/* Inha Gap-Time Matching Radar Card */}
        <div className="bg-white rounded-2xl p-3.5 border border-[#E0E7FF] shadow-[0_2px_12px_rgba(67,56,202,0.06)]">
          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#EEF2FF] text-[#4338CA] flex items-center justify-center shrink-0 mt-0.5">
              <Zap className="w-4 h-4 fill-[#4338CA]" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 mb-1">
                <h2 className="text-[13.5px] font-extrabold text-[#111827]">
                  인하 공강 매칭 레이더
                </h2>
                <span className="w-1.5 h-1.5 rounded-full bg-[#F97316]" aria-hidden="true" />
              </div>
              <p className="text-[12px] text-[#475569] leading-[1.5] mb-2.5">
                두 분의 공통 공강 시간은{' '}
                <span className="font-bold text-[#4338CA]">{activeRoom.commonGapTime}</span>
                입니다! 다음 수업 전에 거래를 끝낼 수 있어요.
              </p>

              <button
                type="button"
                onClick={() => {
                  if (hasConfirmedAppointment) {
                    onShowToast('이미 직거래 약속이 확정되어 채팅방에 등록되었습니다!');
                    return;
                  }
                  onConfirmAppointment(activeRoom.id);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11.5px] font-bold transition-all cursor-pointer ${
                  hasConfirmedAppointment
                    ? 'bg-[#EEF2FF] border-[#C7D2FE] text-[#4338CA]'
                    : 'bg-[#FFF7ED] hover:bg-[#FFEDD5] border-[#FDBA74] text-[#C2410C]'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                <span>
                  {hasConfirmedAppointment
                    ? `${activeRoom.suggestedMeetTime} ${activeRoom.suggestedSpotName} 약속 확정됨 ✓`
                    : `${activeRoom.suggestedMeetTime} ${activeRoom.suggestedSpotName} 약속 제안 →`}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Date Divider */}
        <div className="flex justify-center pt-1">
          <span className="px-3 py-1 rounded-full bg-[#E2E8F0]/75 text-[11px] font-semibold text-[#64748B]">
            2026년 12월 1일 화요일
          </span>
        </div>

        {/* Campus CCTV Notice */}
        <div className="bg-white rounded-2xl px-3.5 py-2.5 border border-[#EEF0F6] flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full bg-[#EEF2FF] text-[#4338CA] flex items-center justify-center shrink-0">
            <Shield className="w-3.5 h-3.5" />
          </div>
          <p className="text-[11px] text-[#475569] leading-snug">
            안전한 거래를 위해 교내 CCTV가 집중 설치된{' '}
            <strong className="text-[#111827] font-bold">도서관 1층 안심거래 스팟</strong>을 이용하세요.
          </p>
        </div>

        {/* Messages */}
        {activeRoom.messages.map((msg: ChatMessage) => {
          if (msg.sender === 'system') {
            return (
              <div key={msg.id} className="flex justify-center">
                <span className="px-3 py-1 rounded-full bg-[#EEF2FF] text-[#4338CA] text-[11px] font-semibold">
                  {msg.text}
                </span>
              </div>
            );
          }

          if (msg.sender === 'appointment' && msg.appointmentData) {
            const appt = msg.appointmentData;
            return (
              <div
                key={msg.id}
                className="bg-white rounded-3xl p-4 border border-[#E2E8F0] shadow-[0_4px_16px_rgba(15,23,42,0.05)] animate-fade-slide-up"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-[#FFF1EE] text-[#EA580C] flex items-center justify-center shrink-0">
                      <Handshake className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-[14px] font-extrabold text-[#111827]">
                        직거래 약속이 확정되었습니다
                      </h3>
                      <p className="text-[11px] text-[#64748B]">인하공전 캠퍼스 안심 동선 보장</p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-[#EEF2FF] text-[#4338CA] text-[10px] font-extrabold">
                    D-DAY
                  </span>
                </div>

                <div className="rounded-2xl bg-[#EEF2FF]/65 p-3 space-y-2 mb-3">
                  <div className="flex items-center gap-2 text-[12px]">
                    <Clock className="w-4 h-4 text-[#4338CA] shrink-0" />
                    <span className="font-extrabold text-[#111827]">{appt.dateLabel}</span>
                    <span className="text-[#64748B]">{appt.timeSlot}</span>
                  </div>
                  <div className="flex items-start gap-2 text-[12px]">
                    <MapPin className="w-4 h-4 text-[#EF4444] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-extrabold text-[#111827]">{appt.spotTitle}</p>
                      <p className="text-[11px] text-[#64748B]">{appt.spotDetail}</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleCalendar(activeRoom.id, msg.id)}
                    className={`py-2.5 px-2.5 rounded-xl text-[11.5px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      appt.isCalendarAdded
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-[#EEF2FF] hover:bg-[#E0E7FF] text-[#3730A3]'
                    }`}
                  >
                    {appt.isCalendarAdded ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Calendar className="w-3.5 h-3.5" />
                    )}
                    <span>{appt.isCalendarAdded ? '캘린더 등록 완료' : '학사 캘린더 등록'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (appt.isReviewed) {
                        onShowToast('이미 매너학점 평가를 완료하셨습니다!');
                        return;
                      }
                      setReviewModalMsgId(msg.id);
                    }}
                    className={`py-2.5 px-2.5 rounded-xl text-[11.5px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      appt.isReviewed
                        ? 'bg-[#F8FAFC] text-[#64748B] border border-[#E2E8F0]'
                        : 'bg-[#4338CA] hover:bg-[#3730A3] text-white'
                    }`}
                  >
                    <Award className="w-3.5 h-3.5" />
                    <span>{appt.isReviewed ? '매너학점 평가 완료' : '매너학점 평가하기'}</span>
                  </button>
                </div>
              </div>
            );
          }

          if (msg.sender === 'peer') {
            return (
              <div key={msg.id} className="flex items-start gap-2 animate-fade-slide-up">
                <div className="relative shrink-0 mt-0.5">
                  <img
                    src={activeRoom.peerAvatar}
                    alt={activeRoom.peerName}
                    className="w-9 h-9 rounded-full object-cover border border-[#E0E7FF]"
                  />
                  <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#4338CA] text-white flex items-center justify-center ring-2 ring-white">
                    <CheckCircle2 className="w-2.5 h-2.5" />
                  </span>
                </div>
                <div className="max-w-[74%]">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-[11.5px] font-bold text-[#334155]">
                      {activeRoom.peerDeptYear}
                    </span>
                    <span className="px-1.5 py-0.5 rounded-md bg-[#E2E8F0]/80 text-[10px] font-bold text-[#475569] tabular-nums">
                      매너 {activeRoom.peerManner.toFixed(1)}
                    </span>
                  </div>
                  <div className="bg-white px-3.5 py-2.5 rounded-2xl rounded-tl-sm border border-[#EEF0F6] shadow-xs text-[13px] text-[#1E293B] leading-[1.5]">
                    {msg.text}
                  </div>
                  <span className="block mt-1 text-[10px] text-[#94A3B8] tabular-nums">{msg.time}</span>
                </div>
              </div>
            );
          }

          return (
            <div key={msg.id} className="flex flex-col items-end animate-fade-slide-up">
              <div className="max-w-[78%] bg-[#4338CA] text-white px-3.5 py-2.5 rounded-2xl rounded-tr-sm shadow-xs text-[13px] leading-[1.5]">
                {msg.text}
              </div>
              <div className="flex items-center gap-1 mt-1 text-[10px]">
                {msg.isRead && <span className="font-bold text-[#4338CA]">읽음</span>}
                <span className="text-[#94A3B8] tabular-nums">{msg.time}</span>
              </div>
            </div>
          );
        })}

        <div ref={scrollEndRef} />
      </div>

      {/* Quick Chips + Input Bar */}
      <div className="shrink-0 bg-white border-t border-[#E5E7EB] pt-2 pb-2.5 px-3 z-20">
        {/* Quick Phrases */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2">
          {QUICK_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => onSendMessage(activeRoom.id, chip)}
              className="px-3 py-1.5 rounded-full bg-[#F1F5F9] hover:bg-[#EEF2FF] text-[#334155] hover:text-[#4338CA] text-[11.5px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Emoji Bar */}
        {showEmojiPicker && (
          <div className="flex items-center gap-2 pb-2 px-1">
            {EMOJI_PRESETS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => setInputText((prev) => `${prev}${em}`)}
                className="w-8 h-8 rounded-full bg-[#F8FAFC] hover:bg-[#EEF2FF] flex items-center justify-center text-[16px] cursor-pointer"
              >
                {em}
              </button>
            ))}
          </div>
        )}

        {/* Text Input Row */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="약속 카드 빠른 전송"
            onClick={() => {
              if (!hasConfirmedAppointment) {
                onConfirmAppointment(activeRoom.id);
              } else {
                onShowToast('직거래 약속 카드가 이미 전송되었습니다.');
              }
            }}
            className="w-9 h-9 rounded-full bg-[#EEF2FF] text-[#4338CA] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>

          <div className="flex-1 flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#F1F5F9] border border-[#E2E8F0] focus-within:border-[#4338CA] focus-within:bg-white transition-colors">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="메시지 보내기..."
              className="flex-1 bg-transparent text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] outline-none min-w-0"
            />
            <button
              type="button"
              aria-label="이모지 열기"
              onClick={() => setShowEmojiPicker((v) => !v)}
              className="text-[#64748B] hover:text-[#4338CA] cursor-pointer shrink-0"
            >
              <Smile className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleSend}
            aria-label="메시지 전송"
            className="w-9 h-9 rounded-full bg-[#4338CA] hover:bg-[#3730A3] active:scale-95 text-white flex items-center justify-center shrink-0 transition-all cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Escrow Modal */}
      {showEscrowModal && (
        <div className="absolute inset-0 bg-black/45 backdrop-blur-xs z-40 flex items-end">
          <div className="w-full bg-white rounded-t-3xl p-5 animate-fade-slide-up">
            <div className="w-10 h-1 bg-[#E2E8F0] rounded-full mx-auto mb-4" />
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-10 h-10 rounded-full bg-[#FFF7ED] text-[#F97316] flex items-center justify-center">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-[15.5px] font-extrabold text-[#111827]">
                  인하 안심에스크로 안전결제
                </h3>
                <p className="text-[11.5px] text-[#64748B]">
                  직거래 물품 확인 후 구매확정 시 판매자에게 정산됩니다
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 mb-4 space-y-1.5 text-[12.5px]">
              <div className="flex justify-between">
                <span className="text-[#64748B]">거래 물품</span>
                <span className="font-bold text-[#111827] truncate max-w-[190px]">
                  {activeRoom.itemTitle}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">결제 금액 (수수료 0원)</span>
                <span className="font-extrabold text-[#4338CA] tabular-nums">
                  {activeRoom.itemPrice === 0 ? '0원' : `₩${activeRoom.itemPrice.toLocaleString()}`}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setShowEscrowModal(false)}
                className="py-3 rounded-xl bg-[#F1F5F9] text-[#475569] text-[13px] font-bold cursor-pointer"
              >
                닫기
              </button>
              <button
                type="button"
                onClick={() => {
                  onConfirmEscrow(activeRoom.id);
                  setShowEscrowModal(false);
                }}
                className="py-3 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-[13px] font-bold cursor-pointer"
              >
                {activeRoom.statusLabel === '에스크로 보호중' ? '보호 상태 확인' : '안심결제 예치하기'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Manner Score Rating Modal */}
      {reviewModalMsgId && (
        <div className="absolute inset-0 bg-black/45 backdrop-blur-xs z-40 flex items-end">
          <div className="w-full bg-white rounded-t-3xl p-5 animate-fade-slide-up">
            <div className="w-10 h-1 bg-[#E2E8F0] rounded-full mx-auto mb-4" />
            <h3 className="text-[16px] font-extrabold text-[#111827] mb-1">
              {activeRoom.peerDeptYear} 학우와의 거래는 어떠셨나요?
            </h3>
            <p className="text-[12px] text-[#64748B] mb-4">
              남겨주신 매너 평가는 캠퍼스 매너학점에 즉시 반영됩니다.
            </p>

            <div className="flex items-center justify-center gap-2 mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  className="p-1 cursor-pointer"
                >
                  <Star
                    className={`w-8 h-8 ${
                      star <= reviewRating ? 'text-[#F59E0B] fill-[#F59E0B]' : 'text-[#CBD5E1]'
                    }`}
                  />
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5 mb-4">
              {['공강 시간 칼약속', '물품 상태가 설명과 같아요', '친절하고 빠른 답장'].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setSelectedPraise(p)}
                  className={`px-3 py-1.5 rounded-full text-[11.5px] font-bold cursor-pointer ${
                    selectedPraise === p
                      ? 'bg-[#4338CA] text-white'
                      : 'bg-[#F1F5F9] text-[#475569]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setReviewModalMsgId(null)}
                className="py-3 rounded-xl bg-[#F1F5F9] text-[#475569] text-[13px] font-bold cursor-pointer"
              >
                취소
              </button>
              <button
                type="button"
                onClick={() => {
                  onSubmitMannerReview(activeRoom.id, reviewModalMsgId, reviewRating, selectedPraise);
                  setReviewModalMsgId(null);
                }}
                className="py-3 rounded-xl bg-[#4338CA] text-white text-[13px] font-bold cursor-pointer"
              >
                매너학점 보내기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
