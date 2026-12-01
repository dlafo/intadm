import { useRef, useState } from 'react';
import {
  ArrowRight,
  Barcode,
  Bookmark,
  Building2,
  Bus,
  Calendar,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  Clock,
  GraduationCap,
  MoreVertical,
  Plus,
  ShieldCheck,
  Store,
  Trees,
  X,
} from 'lucide-react';
import { BARCODE_BOOK_PRESETS, SAFE_SPOTS } from '../data/mockData';
import { uploadItemImageHybrid } from '../lib/supabase';
import type {
  BarcodeBookPreset,
  Category,
  ItemCondition,
  MarketItem,
  SafeSpotId,
  StudentUser,
} from '../types';

interface SellItemScreenProps {
  currentUser: StudentUser;
  onBack: () => void;
  onPublishItem: (newItem: MarketItem) => void;
  onShowToast: (msg: string) => void;
}

const SELL_CATEGORIES: Array<{ value: Exclude<Category, '전체'>; label: string }> = [
  { value: '전공서적', label: '컴퓨터정보과 / 소프트웨어 전공도서 · 전공서적' },
  { value: '실습기자재', label: '실습기자재 · 공학용 계산기 · 제도용품' },
  { value: '과잠·제복', label: '과잠 · 실습복 · 학과 제복' },
  { value: '자취·원룸', label: '자취 · 원룸 생활용품' },
  { value: '무료나눔', label: '학우 무료나눔' },
];

const CONDITION_OPTIONS: ItemCondition[] = [
  '미개봉 새상품',
  '필기/사용감 거의 없음',
  '필기 있음',
  '실습 동작 완벽',
];

export function SellItemScreen({
  currentUser,
  onBack,
  onPublishItem,
  onShowToast,
}: SellItemScreenProps) {
  const [images, setImages] = useState<string[]>([]);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Exclude<Category, '전체'>>('전공서적');
  const [priceText, setPriceText] = useState('');
  const [isFreeShare, setIsFreeShare] = useState(false);
  const [condition, setCondition] = useState<ItemCondition>('필기/사용감 거의 없음');
  const [selectedSpots, setSelectedSpots] = useState<SafeSpotId[]>(['library', 'building7']);
  const [autoGapTime, setAutoGapTime] = useState(true);
  const [description, setDescription] = useState('');
  const [showBarcodeModal, setShowBarcodeModal] = useState(false);
  const [errorText, setErrorText] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const remaining = 10 - images.length;
    if (remaining <= 0) {
      onShowToast('사진은 최대 10장까지 등록할 수 있습니다.');
      return;
    }

    const targets = files.slice(0, remaining);
    setUploadingPhoto(true);
    try {
      const results = await Promise.all(targets.map((f) => uploadItemImageHybrid(f)));
      const newUrls = results.map((r) => r.url);
      setImages((prev) => [...prev, ...newUrls]);
      const usedSupabase = results.some((r) => r.source === 'supabase');
      onShowToast(
        usedSupabase
          ? `${newUrls.length}장의 사진이 Supabase Storage에 업로드되었습니다.`
          : `${newUrls.length}장의 사진이 미리보기에 추가되었습니다.`
      );
    } catch {
      onShowToast('사진을 불러오는 중 오류가 발생했습니다.');
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleApplyBarcode = (preset: BarcodeBookPreset) => {
    setTitle(preset.title);
    setCategory(preset.category);
    setIsFreeShare(false);
    setPriceText(String(preset.price));
    setCondition(preset.condition);
    setDescription(preset.description);
    setShowBarcodeModal(false);
    setErrorText('');
    onShowToast(`바코드 인식 완료: ${preset.title}`);
  };

  const handleToggleFreeShare = () => {
    const next = !isFreeShare;
    setIsFreeShare(next);
    if (next) {
      setPriceText('0');
      setCategory('무료나눔');
    } else if (priceText === '0') {
      setPriceText('');
      setCategory('전공서적');
    }
  };

  const handleToggleSpot = (spotId: SafeSpotId) => {
    setSelectedSpots((prev) =>
      prev.includes(spotId) ? prev.filter((id) => id !== spotId) : [...prev, spotId]
    );
  };

  const handleInsertTip = () => {
    const template =
      '[구매 학우 참고사항]\n- 수강 과목명: \n- 교수님 족보/필기노트 포함 여부: 포함\n- 24학번 신입생/같은 과 학우 에누리 가능해요!';
    setDescription((prev) => (prev ? `${prev}\n\n${template}` : template));
  };

  const handleResetForm = () => {
    setImages([]);
    setTitle('');
    setPriceText('');
    setIsFreeShare(false);
    setDescription('');
    setErrorText('');
    onShowToast('입력 내용이 초기화되었습니다.');
  };

  const handleSubmit = () => {
    if (!title.trim()) {
      setErrorText('글 제목을 입력해주세요.');
      return;
    }
    const numericPrice = isFreeShare ? 0 : Number(priceText.replace(/\D/g, ''));
    if (!isFreeShare && (!priceText.trim() || Number.isNaN(numericPrice) || numericPrice <= 0)) {
      setErrorText('판매 가격을 입력해주세요. (무료 나눔은 오른쪽 토글을 켜주세요)');
      return;
    }
    if (selectedSpots.length === 0) {
      setErrorText('안심 직거래 장소를 최소 1곳 이상 선택해주세요.');
      return;
    }

    const fallbackImage = BARCODE_BOOK_PRESETS[0].isbn
      ? `data:image/svg+xml;utf8,${encodeURIComponent(
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320"><rect width="400" height="320" fill="#EEF2FF"/><rect x="85" y="45" width="230" height="230" rx="20" fill="#4338CA"/><text x="200" y="152" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="800" fill="#FFFFFF">${category}</text><text x="200" y="185" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#C7D2FE">인하공전 인증 매물</text></svg>`
        )}`
      : '';

    const primarySpotObj = SAFE_SPOTS.find((s) => s.id === selectedSpots[0]) || SAFE_SPOTS[0];

    const newItem: MarketItem = {
      id: `item-user-${Date.now()}`,
      title: title.trim(),
      category,
      price: numericPrice,
      isFreeShare,
      condition,
      conditionBadge: condition,
      description:
        description.trim() ||
        `${currentUser.department} ${currentUser.admissionYear} 학우가 등록한 안전한 캠퍼스 직거래 물품입니다.`,
      images: images.length > 0 ? images : [fallbackImage],
      sellerId: currentUser.studentId,
      sellerName: currentUser.name,
      sellerDept: currentUser.department,
      sellerYear: currentUser.admissionYear,
      sellerManner: currentUser.mannerScore,
      sellerNoAccidentCount: currentUser.tradeCount,
      sellerAvatar: currentUser.avatarUrl,
      spots: selectedSpots,
      primarySpotName: primarySpotObj.shortName,
      gapTimeTag: autoGapTime ? '13:00 공강 거래' : undefined,
      gapTimeShort: autoGapTime ? '13:00 공강' : undefined,
      overlayTag: isFreeShare ? '무료나눔' : '방금 등록',
      likes: 0,
      chats: 0,
      viewersNow: 2,
      closeProbability: 89,
      createdAt: '방금 전 등록',
      createdTimestamp: Date.now(),
      status: 'selling',
      isMine: true,
    };

    onPublishItem(newItem);
  };

  const renderSpotIcon = (id: SafeSpotId, checked: boolean) => {
    const cls = `w-4 h-4 ${checked ? 'text-[#4338CA]' : 'text-[#94A3B8]'}`;
    if (id === 'library') return <Building2 className={cls} />;
    if (id === 'building7') return <Store className={cls} />;
    if (id === 'student_hall') return <Trees className={cls} />;
    return <Bus className={cls} />;
  };

  return (
    <div className="relative h-full flex flex-col bg-[#F5F6FA]">
      {/* Header */}
      <header className="shrink-0 bg-white px-3.5 py-2.5 border-b border-[#EEF0F6] flex items-center justify-between z-20">
        <button
          type="button"
          onClick={onBack}
          aria-label="뒤로 가기"
          className="w-9 h-9 rounded-full hover:bg-[#F1F5F9] flex items-center justify-center text-[#111827] cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <h1 className="text-[15.5px] font-extrabold text-[#111827]">물품 등록하기</h1>

        <button
          type="button"
          onClick={handleResetForm}
          aria-label="작성 내용 초기화"
          className="w-9 h-9 rounded-full hover:bg-[#F1F5F9] flex items-center justify-center text-[#475569] cursor-pointer"
        >
          <MoreVertical className="w-4 h-4" />
        </button>
      </header>

      {/* Form Body */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-4 pb-24 space-y-5">
        {/* Photo Upload Section */}
        <section>
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-[14px] font-extrabold text-[#111827]">사진 등록</h2>
            <span className="text-[11px] font-medium text-[#64748B]">최대 10장까지 등록 가능</span>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            multiple
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
            {/* Camera Trigger Slot */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingPhoto}
              className="w-[74px] h-[74px] rounded-2xl bg-[#EEF2FF]/75 border border-dashed border-[#A5B4FC] flex flex-col items-center justify-center gap-1 shrink-0 hover:bg-[#E0E7FF] transition-colors cursor-pointer"
            >
              <Camera className="w-5 h-5 text-[#4338CA]" />
              <span className="text-[11px] font-extrabold text-[#4338CA] tabular-nums">
                {uploadingPhoto ? '업로드...' : `${images.length} / 10`}
              </span>
            </button>

            {/* Uploaded Preview Thumbnails */}
            {images.map((imgUrl, idx) => (
              <div
                key={`${idx}-${imgUrl.slice(0, 24)}`}
                className="relative w-[74px] h-[74px] rounded-2xl overflow-hidden border border-[#E2E8F0] shrink-0 bg-white"
              >
                <img src={imgUrl} alt={`업로드 사진 ${idx + 1}`} className="w-full h-full object-cover" />
                {idx === 0 && (
                  <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded-md bg-black/70 text-white text-[9.5px] font-bold">
                    대표
                  </span>
                )}
                <button
                  type="button"
                  aria-label={`사진 ${idx + 1} 삭제`}
                  onClick={() => handleRemoveImage(idx)}
                  className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}

            {/* Extra Add Slot */}
            {images.length < 10 && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-[74px] h-[74px] rounded-2xl bg-white border border-[#E2E8F0] flex flex-col items-center justify-center gap-1 shrink-0 text-[#94A3B8] hover:text-[#4338CA] hover:border-[#C7D2FE] transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span className="text-[10.5px] font-semibold">추가 슬롯</span>
              </button>
            )}
          </div>

          {/* Barcode Scan Box */}
          <div className="mt-3 flex items-center gap-3 px-3.5 py-3 rounded-2xl bg-[#EEF2FF]/65 border border-[#E0E7FF]">
            <div className="w-9 h-9 rounded-xl bg-white text-[#4338CA] flex items-center justify-center shrink-0 shadow-xs">
              <Barcode className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[12.5px] font-extrabold text-[#111827]">전공서적 바코드 스캔</p>
              <p className="text-[11px] text-[#64748B] truncate">
                도서명, 정가, 출판정보가 자동 채워집니다
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowBarcodeModal(true)}
              className="px-3 py-1.5 rounded-xl bg-white border border-[#C7D2FE] text-[#4338CA] text-[11.5px] font-extrabold hover:bg-[#EEF2FF] shrink-0 cursor-pointer"
            >
              스캔하기
            </button>
          </div>
        </section>

        {/* Title */}
        <section>
          <label htmlFor="sell-title" className="block text-[13.5px] font-extrabold text-[#111827] mb-1.5">
            글 제목 <span className="text-[#EF4444]">*</span>
          </label>
          <input
            id="sell-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setErrorText('');
            }}
            placeholder="[소프트웨어과] C++ 객체지향 프로그래밍 전공도서"
            className="w-full px-3.5 py-3 rounded-2xl bg-white border border-[#E2E8F0] focus:border-[#4338CA] text-[13.5px] text-[#111827] placeholder:text-[#94A3B8] outline-none"
          />
        </section>

        {/* Category */}
        <section>
          <label htmlFor="sell-category" className="block text-[13.5px] font-extrabold text-[#111827] mb-1.5">
            카테고리 <span className="text-[#EF4444]">*</span>
          </label>
          <div className="relative flex items-center bg-white rounded-2xl border border-[#E2E8F0] focus-within:border-[#4338CA] px-3.5">
            <span className="w-2 h-2 rounded-full bg-[#4338CA] shrink-0 mr-2.5" />
            <select
              id="sell-category"
              value={category}
              onChange={(e) => {
                const val = e.target.value as Exclude<Category, '전체'>;
                setCategory(val);
                if (val === '무료나눔') {
                  setIsFreeShare(true);
                  setPriceText('0');
                }
              }}
              className="w-full py-3 bg-transparent text-[13.5px] font-semibold text-[#111827] appearance-none outline-none cursor-pointer pr-6"
            >
              {SELL_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-[#64748B] pointer-events-none absolute right-3.5" />
          </div>
        </section>

        {/* Price + Free Share Toggle */}
        <section>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="sell-price" className="text-[13.5px] font-extrabold text-[#111827]">
              판매 가격 <span className="text-[#EF4444]">*</span>
            </label>

            <button
              type="button"
              onClick={handleToggleFreeShare}
              className="flex items-center gap-2 cursor-pointer"
            >
              <span className="text-[12px] font-semibold text-[#64748B]">학우를 위한 나눔</span>
              <span
                className={`w-10 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                  isFreeShare ? 'bg-[#F97316] justify-end' : 'bg-[#CBD5E1] justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white shadow-xs" />
              </span>
            </button>
          </div>

          <div
            className={`flex items-center gap-2 px-3.5 py-3 rounded-2xl border transition-colors ${
              isFreeShare
                ? 'bg-[#FFF7ED] border-[#FDBA74]'
                : 'bg-white border-[#E2E8F0] focus-within:border-[#4338CA]'
            }`}
          >
            <span className={`text-[15px] font-extrabold ${isFreeShare ? 'text-[#EA580C]' : 'text-[#111827]'}`}>
              ₩
            </span>
            <input
              id="sell-price"
              type="text"
              inputMode="numeric"
              disabled={isFreeShare}
              value={isFreeShare ? '0 (무료나눔)' : priceText}
              onChange={(e) => {
                setPriceText(e.target.value.replace(/\D/g, ''));
                setErrorText('');
              }}
              placeholder="18000"
              className={`flex-1 bg-transparent text-[15px] font-extrabold tabular-nums outline-none ${
                isFreeShare ? 'text-[#EA580C]' : 'text-[#111827]'
              }`}
            />
            <span className="text-[13px] font-semibold text-[#64748B]">원</span>
          </div>
        </section>

        {/* Condition Chips */}
        <section>
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-[13.5px] font-extrabold text-[#111827]">상품 상태</h2>
            <span className="text-[11px] font-semibold text-[#4338CA]">
              실제와 다르면 분쟁 사유가 됩니다
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {CONDITION_OPTIONS.map((opt) => {
              const active = condition === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setCondition(opt)}
                  className={`px-3.5 py-2 rounded-full text-[12px] font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                    active
                      ? 'bg-[#4338CA] text-white shadow-xs'
                      : 'bg-white border border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC]'
                  }`}
                >
                  {active && <Check className="w-3.5 h-3.5" />}
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Safe Direct Trade Places */}
        <section>
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-[13.5px] font-extrabold text-[#111827]">인하공전 안심 직거래 장소</h2>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EEF2FF] text-[#4338CA] text-[10.5px] font-bold">
              <ShieldCheck className="w-3 h-3" />
              CCTV 구역 우선
            </span>
          </div>

          <div className="bg-white rounded-2xl border border-[#EEF0F6] p-2.5 space-y-2">
            {SAFE_SPOTS.map((spot) => {
              const checked = selectedSpots.includes(spot.id);
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => handleToggleSpot(spot.id)}
                  className={`w-full text-left p-2.5 rounded-xl flex items-center gap-3 transition-colors cursor-pointer ${
                    checked ? 'bg-[#F5F7FF]' : 'hover:bg-[#F8FAFC]'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      checked ? 'bg-[#EEF2FF]' : 'bg-[#F8FAFC]'
                    }`}
                  >
                    {renderSpotIcon(spot.id, checked)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[12.5px] font-bold text-[#111827]">{spot.name}</p>
                    <p className="text-[11px] text-[#64748B] truncate">{spot.detailDesc}</p>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      checked
                        ? 'bg-[#4338CA] border-[#4338CA] text-white'
                        : 'bg-white border-[#CBD5E1]'
                    }`}
                  >
                    {checked && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Auto Load Gap-Time Card */}
        <section className="bg-white rounded-2xl border border-[#EEF0F6] p-3.5">
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-[#EEF2FF] text-[#4338CA] flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
              <span className="text-[13px] font-extrabold text-[#111827]">
                내 공강 시간 자동 불러오기
              </span>
            </div>

            <button
              type="button"
              aria-label="내 공강 시간 자동 불러오기 토글"
              onClick={() => setAutoGapTime((v) => !v)}
              className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center cursor-pointer ${
                autoGapTime ? 'bg-[#4338CA] justify-end' : 'bg-[#CBD5E1] justify-start'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white shadow-xs" />
            </button>
          </div>

          {autoGapTime && (
            <div className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-[#F5F7FF] border border-[#E0E7FF]">
              <div className="flex items-start gap-2 min-w-0">
                <Calendar className="w-4 h-4 text-[#4338CA] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-[12px] font-bold text-[#111827] truncate">
                    {currentUser.freeTimeSlot}
                  </p>
                  <p className="text-[10.5px] text-[#64748B] truncate">
                    구매자와 채팅창에 거래 가능시간으로 표기
                  </p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold whitespace-nowrap shrink-0">
                ● 에타 연동됨
              </span>
            </div>
          )}
        </section>

        {/* Detailed Description */}
        <section>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="sell-desc" className="text-[13.5px] font-extrabold text-[#111827]">
              자세한 설명
            </label>
            <span className="text-[11px] font-medium text-[#94A3B8]">사기 피해 예방 수칙 준수</span>
          </div>

          <div className="bg-white rounded-2xl border border-[#E2E8F0] focus-within:border-[#4338CA] p-3.5">
            <textarea
              id="sell-desc"
              rows={4}
              maxLength={1000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="학과 학우들에게 물품 상태, 수업명, 교수님 족보/필기노트 포함 여부 등을 상세히 적어주세요. 친절한 설명은 더 빠른 쿨거래로 이어집니다 :)"
              className="w-full bg-transparent text-[13px] text-[#111827] placeholder:text-[#94A3B8] leading-[1.55] resize-none outline-none"
            />
            <div className="flex items-center justify-between pt-2 border-t border-[#F1F5F9]">
              <button
                type="button"
                onClick={handleInsertTip}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#4338CA] hover:underline cursor-pointer"
              >
                <GraduationCap className="w-3.5 h-3.5" />
                <span>24학번 신입생 우대 작성 팁</span>
              </button>
              <span className="text-[11px] text-[#94A3B8] tabular-nums">
                {description.length} / 1000자
              </span>
            </div>
          </div>
        </section>

        {errorText && (
          <p className="text-[12px] font-bold text-[#E11D48] bg-[#FFF1F2] px-3.5 py-2.5 rounded-xl">
            {errorText}
          </p>
        )}
      </div>

      {/* Sticky Bottom Publish Bar */}
      <div className="shrink-0 bg-white border-t border-[#E5E7EB] px-4 py-2.5 flex items-center gap-2.5 z-20">
        <button
          type="button"
          onClick={() => onShowToast('작성 중인 글이 임시 저장되었습니다.')}
          aria-label="임시 저장"
          className="w-12 h-12 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] text-[#475569] hover:text-[#4338CA] flex items-center justify-center shrink-0 cursor-pointer"
        >
          <Bookmark className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={handleSubmit}
          className="flex-1 h-12 rounded-2xl bg-[#4338CA] hover:bg-[#3730A3] active:scale-[0.99] text-white text-[14.5px] font-extrabold flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(67,56,202,0.28)] transition-all cursor-pointer"
        >
          <span>인하공전 마켓에 등록하기</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Barcode Scan Modal */}
      {showBarcodeModal && (
        <div className="absolute inset-0 bg-black/50 backdrop-blur-xs z-40 flex items-end">
          <div className="w-full bg-white rounded-t-3xl p-5 animate-fade-slide-up">
            <div className="w-10 h-1 bg-[#E2E8F0] rounded-full mx-auto mb-3" />
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-[15.5px] font-extrabold text-[#111827]">
                  전공서적 ISBN 바코드 스캐너
                </h3>
                <p className="text-[11.5px] text-[#64748B]">
                  인식할 교재를 선택하면 도서명과 시세가 자동 입력됩니다
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowBarcodeModal(false)}
                className="w-8 h-8 rounded-full bg-[#F1F5F9] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4 text-[#475569]" />
              </button>
            </div>

            {/* Simulated Laser Scan Frame */}
            <div className="relative h-24 rounded-2xl bg-[#0F172A] mb-3.5 overflow-hidden flex flex-col items-center justify-center">
              <div className="absolute inset-x-6 top-0 h-0.5 bg-[#EF4444] shadow-[0_0_10px_#EF4444] animate-scan-line" />
              <Barcode className="w-12 h-12 text-white/80" />
              <span className="text-[10.5px] text-white/75 font-medium mt-1">
                교재 뒷면 바코드를 프레임 안에 맞추거나 아래에서 선택하세요
              </span>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto no-scrollbar">
              {BARCODE_BOOK_PRESETS.map((preset) => (
                <button
                  key={preset.isbn}
                  type="button"
                  onClick={() => handleApplyBarcode(preset)}
                  className="w-full text-left p-3 rounded-2xl bg-[#F8FAFC] hover:bg-[#EEF2FF] border border-[#E2E8F0] hover:border-[#C7D2FE] transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[10.5px] font-bold text-[#4338CA] tabular-nums">
                      ISBN {preset.isbn}
                    </span>
                    <span className="text-[12px] font-extrabold text-[#111827] tabular-nums">
                      추천가 ₩{preset.price.toLocaleString()}
                    </span>
                  </div>
                  <p className="text-[13px] font-bold text-[#111827] truncate">{preset.title}</p>
                  <p className="text-[11px] text-[#64748B]">{preset.publisherInfo}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
