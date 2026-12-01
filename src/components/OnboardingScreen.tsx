import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Camera,
  CheckCircle2,
  GraduationCap,
  HelpCircle,
  Lock,
  Mail,
  MapPin,
  Network,
  RefreshCw,
  ShieldCheck,
  Timer,
} from 'lucide-react';
import { DEFAULT_USER, inferDepartmentFromStudentId } from '../data/mockData';
import type { StudentUser } from '../types';

interface OnboardingScreenProps {
  onCompleteAuth: (user: StudentUser, isSkip?: boolean) => void;
  onShowToast: (msg: string) => void;
}

export function OnboardingScreen({ onCompleteAuth, onShowToast }: OnboardingScreenProps) {
  const [authTab, setAuthTab] = useState<'webmail' | 'ocr'>('webmail');
  const [studentId, setStudentId] = useState('20234508');
  const [otpDigits, setOtpDigits] = useState<string[]>(['4', '8', '2', '9', '', '']);
  const [secondsLeft, setSecondsLeft] = useState(179); // 02:59
  const [showPortalTip, setShowPortalTip] = useState(false);
  const [ocrScanning, setOcrScanning] = useState(false);
  const [ocrVerified, setOcrVerified] = useState(false);
  const [ocrPreviewUrl, setOcrPreviewUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);
  const ocrInputRef = useRef<HTMLInputElement | null>(null);

  const deptMatch = inferDepartmentFromStudentId(studentId);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleOtpChange = (index: number, raw: string) => {
    setErrorMsg('');
    const digit = raw.replace(/\D/g, '').slice(-1);
    const next = [...otpDigits];
    next[index] = digit;
    setOtpDigits(next);
    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleResend = () => {
    setSecondsLeft(179);
    setOtpDigits(['4', '8', '2', '9', '1', '5']);
    setErrorMsg('');
    onShowToast('웹메일로 인증번호 6자리(482915)가 발송되었습니다.');
  };

  const handleSkip = () => {
    onCompleteAuth(DEFAULT_USER, true);
  };

  const handleTriggerOcrScan = (preview?: string) => {
    setOcrScanning(true);
    setErrorMsg('');
    if (preview) setOcrPreviewUrl(preview);
    setTimeout(() => {
      setOcrScanning(false);
      setOcrVerified(true);
      onShowToast('모바일 학생증 OCR 인식 완료! (조선해양과 김인하)');
    }, 1100);
  };

  const handleOcrFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      handleTriggerOcrScan(typeof reader.result === 'string' ? reader.result : undefined);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = () => {
    if (authTab === 'webmail') {
      if (!studentId.trim() || studentId.trim().length < 6) {
        setErrorMsg('인하공전 학번(포털 ID)을 정확히 입력해주세요.');
        return;
      }
      const code = otpDigits.join('');
      if (code.length < 6) {
        setErrorMsg('6자리 인증번호를 모두 입력해주세요. (재발송 버튼으로 자동 입력 가능)');
        const firstEmpty = otpDigits.findIndex((d) => !d);
        otpRefs.current[firstEmpty >= 0 ? firstEmpty : 4]?.focus();
        return;
      }
      const cleanId = studentId.trim();
      const matchedUser: StudentUser = {
        ...DEFAULT_USER,
        id: cleanId,
        studentId: cleanId,
        email: `${cleanId}@itc.ac.kr`,
        department: deptMatch.matched ? deptMatch.dept : DEFAULT_USER.department,
        admissionYear: deptMatch.year || DEFAULT_USER.admissionYear,
      };
      onCompleteAuth(matchedUser, false);
    } else {
      if (!ocrVerified) {
        setErrorMsg('모바일 학생증 이미지를 업로드하거나 샘플 스캔을 완료해주세요.');
        return;
      }
      onCompleteAuth(DEFAULT_USER, false);
    }
  };

  return (
    <div className="h-full flex flex-col bg-[#F5F6FA] overflow-y-auto no-scrollbar">
      {/* Top Bar with Skip */}
      <div className="flex items-center justify-between px-5 pt-3.5 pb-1 shrink-0">
        <div className="flex items-center gap-1.5 text-[12px] font-bold text-[#0F172A] tabular-nums">
          <span>09:41</span>
        </div>
        <button
          type="button"
          onClick={handleSkip}
          className="px-2.5 py-1 rounded-full text-[12px] font-semibold text-[#4338CA] bg-[#EEF2FF] hover:bg-[#E0E7FF] transition-colors cursor-pointer"
        >
          건너뛰기 (Skip)
        </button>
      </div>

      <div className="px-5 pt-2 pb-7 flex-1 flex flex-col">
        {/* Rosette Badge Icon */}
        <div className="w-11 h-11 rounded-2xl bg-[#EEF2FF] border border-[#E0E7FF] flex items-center justify-center mb-3 shadow-xs">
          <BadgeCheck className="w-6 h-6 text-[#4338CA]" />
        </div>

        {/* Official Service Pill */}
        <div className="inline-flex items-center gap-1.5 self-start px-2.5 py-1 rounded-full bg-[#EEF2FF] text-[#4338CA] text-[11px] font-semibold mb-2.5">
          <GraduationCap className="w-3.5 h-3.5" />
          <span>인하공전 공식 인증 서비스</span>
        </div>

        {/* Hero Headline */}
        <h1 className="text-[23px] font-extrabold text-[#111827] leading-[1.32] tracking-tight mb-1.5">
          오직 인하공전 학우만을 위한
          <br />
          안전한 캠퍼스 중고거래
        </h1>
        <p className="text-[12.5px] text-[#64748B] font-medium mb-4">
          외부인 100% 차단! @itc.ac.kr 인증으로 안전하게 시작하세요
        </p>

        {/* Zero Fraud Banner */}
        <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#EDE9FE]/80 border border-[#DDD6FE] mb-4">
          <div className="w-9 h-9 rounded-full bg-[#4338CA] text-white flex items-center justify-center shrink-0 shadow-xs">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[13px] font-bold text-[#3730A3] leading-snug">사기 이력 0건 보장!</p>
            <p className="text-[11.5px] text-[#4B5563] leading-snug">
              6,000명의 인하공전 학우가 인증 완료했습니다
            </p>
          </div>
        </div>

        {/* Main Auth Card */}
        <div className="bg-white rounded-3xl p-4 shadow-[0_6px_24px_rgba(15,23,42,0.06)] border border-[#EEF0F6] mb-4">
          {/* Segmented Tab */}
          <div className="grid grid-cols-2 p-1 rounded-xl bg-[#EEF2FF]/75 mb-4">
            <button
              type="button"
              onClick={() => {
                setAuthTab('webmail');
                setErrorMsg('');
              }}
              className={`py-2 px-2 rounded-lg text-[12px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                authTab === 'webmail'
                  ? 'bg-white text-[#4338CA] shadow-xs'
                  : 'text-[#64748B] hover:text-[#334155]'
              }`}
            >
              웹메일 인증 (@itc.ac.kr)
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthTab('ocr');
                setErrorMsg('');
              }}
              className={`py-2 px-2 rounded-lg text-[12px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                authTab === 'ocr'
                  ? 'bg-white text-[#4338CA] shadow-xs'
                  : 'text-[#64748B] hover:text-[#334155]'
              }`}
            >
              모바일 학생증 OCR
            </button>
          </div>

          {authTab === 'webmail' ? (
            <div>
              {/* Webmail Input */}
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="student-id-input" className="text-[12px] font-bold text-[#1E293B]">
                  인하공전 웹메일
                </label>
                <button
                  type="button"
                  onClick={() => setShowPortalTip((v) => !v)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4338CA] cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>포털 ID와 동일</span>
                </button>
              </div>

              {showPortalTip && (
                <div className="mb-2 px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[11px] text-[#475569]">
                  인하공업전문대학 종합정보시스템 로그인 학번(8자리)을 입력해 주세요.
                </div>
              )}

              <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] focus-within:border-[#4338CA] focus-within:bg-white transition-colors mb-4">
                <Mail className="w-4 h-4 text-[#94A3B8] shrink-0" />
                <input
                  id="student-id-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={10}
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value.replace(/[^a-zA-Z0-9]/g, ''))}
                  placeholder="20234508"
                  className="w-[82px] text-[13.5px] font-bold text-[#0F172A] bg-transparent outline-none tabular-nums"
                />
                <span className="text-[13px] font-semibold text-[#334155] mr-auto">@itc.ac.kr</span>
                <button
                  type="button"
                  onClick={handleResend}
                  className="px-2.5 py-1 rounded-lg bg-[#EDE9FE] hover:bg-[#DDD6FE] text-[#4338CA] text-[11px] font-bold transition-colors cursor-pointer shrink-0"
                >
                  재발송
                </button>
              </div>

              {/* 6-digit OTP */}
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-[12px] font-bold text-[#1E293B]">인증번호 6자리</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F97316]" aria-hidden="true" />
                </div>
                <div className="flex items-center gap-1 text-[12px] font-bold text-[#EA580C] tabular-nums">
                  <Timer className="w-3.5 h-3.5" />
                  <span>{formatTimer(secondsLeft)}</span>
                </div>
              </div>

              <div className="grid grid-cols-6 gap-2 mb-2">
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      otpRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    aria-label={`인증번호 ${idx + 1}번째 자리`}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    placeholder="-"
                    className={`h-11 rounded-xl text-center text-[17px] font-extrabold tabular-nums outline-none transition-all ${
                      digit
                        ? 'bg-[#F8FAFC] border border-[#E2E8F0] text-[#3730A3]'
                        : idx === otpDigits.findIndex((d) => !d)
                          ? 'bg-[#EEF2FF] border-2 border-[#4338CA] text-[#4338CA]'
                          : 'bg-[#F8FAFC] border border-[#E2E8F0] text-[#94A3B8]'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center justify-between mb-3.5">
                <p className="text-[11px] text-[#64748B]">
                  이메일 수신함으로 전송된 6자리 번호를 입력해주세요.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setOtpDigits(['4', '8', '2', '9', '1', '5']);
                    setErrorMsg('');
                  }}
                  className="text-[11px] font-semibold text-[#4338CA] underline underline-offset-2 shrink-0 ml-1 cursor-pointer"
                >
                  자동입력
                </button>
              </div>

              {/* Department Auto-Lookup */}
              <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-2xl bg-[#F8FAFC] border border-[#EEF0F6]">
                <div className="w-8 h-8 rounded-xl bg-[#EEF2FF] text-[#4338CA] flex items-center justify-center shrink-0">
                  <Network className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10.5px] font-medium text-[#94A3B8]">학번 연동 자동 조회</p>
                  <p className="text-[12px] font-bold text-[#1E293B] truncate">
                    {deptMatch.matched
                      ? `${deptMatch.dept} ${deptMatch.year} · 학과 자동 매칭`
                      : deptMatch.dept}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onShowToast(
                      deptMatch.matched
                        ? `학번 조회 완료: ${deptMatch.dept} ${deptMatch.year}`
                        : '학번 8자리를 입력해주세요.'
                    )
                  }
                  aria-label="학번 연동 새로고침"
                  className="p-1.5 text-[#64748B] hover:text-[#4338CA] cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="relative rounded-2xl bg-gradient-to-br from-[#EEF2FF] to-[#E0E7FF] border border-[#C7D2FE] p-4 overflow-hidden">
                {ocrScanning && (
                  <div className="absolute inset-x-0 top-0 h-1 bg-[#4338CA] shadow-[0_0_12px_#4338CA] animate-scan-line z-10" />
                )}
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-bold text-[#4338CA]">인하공업전문대학 모바일 학생증</span>
                  <span className="px-2 py-0.5 rounded-full bg-white/80 text-[10px] font-bold text-[#3730A3]">
                    {ocrVerified ? '인식 완료' : '스캔 대기'}
                  </span>
                </div>

                {ocrPreviewUrl ? (
                  <img
                    src={ocrPreviewUrl}
                    alt="업로드된 학생증 미리보기"
                    className="w-full h-28 object-cover rounded-xl mb-2 border border-white"
                  />
                ) : (
                  <div className="flex items-center gap-3 bg-white/85 rounded-xl p-3 border border-white">
                    <div className="w-11 h-12 rounded-lg bg-[#E2E8F0] flex items-center justify-center text-[#64748B] text-[11px] font-bold shrink-0">
                      사진
                    </div>
                    <div className="text-[12px] leading-relaxed">
                      <p className="font-extrabold text-[#0F172A]">김인하 (재학생)</p>
                      <p className="text-[#475569] tabular-nums">학번: 20234508</p>
                      <p className="text-[#4338CA] font-semibold">조선해양과 23학번</p>
                    </div>
                    {ocrVerified && <CheckCircle2 className="w-5 h-5 text-emerald-600 ml-auto shrink-0" />}
                  </div>
                )}
              </div>

              <input
                ref={ocrInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleOcrFileChange}
                className="hidden"
              />

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => ocrInputRef.current?.click()}
                  className="py-2.5 px-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[#334155] text-[12px] font-bold flex items-center justify-center gap-1.5 hover:bg-[#F1F5F9] cursor-pointer"
                >
                  <Camera className="w-4 h-4 text-[#4338CA]" />
                  <span>학생증 촬영/업로드</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleTriggerOcrScan()}
                  disabled={ocrScanning}
                  className="py-2.5 px-3 rounded-xl bg-[#EEF2FF] text-[#4338CA] text-[12px] font-bold flex items-center justify-center gap-1.5 hover:bg-[#E0E7FF] cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${ocrScanning ? 'animate-spin' : ''}`} />
                  <span>{ocrScanning ? 'OCR 판독 중...' : '샘플 자동 스캔'}</span>
                </button>
              </div>
            </div>
          )}

          {errorMsg && (
            <p className="mt-3 text-[11.5px] font-semibold text-[#E11D48] bg-[#FFF1F2] px-3 py-2 rounded-xl">
              {errorMsg}
            </p>
          )}
        </div>

        {/* Main CTA */}
        <button
          type="button"
          onClick={handleSubmit}
          className="w-full py-3.5 px-5 rounded-2xl bg-[#4338CA] hover:bg-[#3730A3] active:scale-[0.99] text-white text-[14.5px] font-bold flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(67,56,202,0.28)] transition-all cursor-pointer"
        >
          <span>인하공전 학우 인증 완료하기</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        {/* Security & Campus Footer */}
        <div className="mt-4 space-y-1.5 text-center px-2">
          <p className="inline-flex items-center justify-center gap-1 text-[10.5px] text-[#94A3B8] leading-snug">
            <Lock className="w-3 h-3 shrink-0" />
            <span>인하공업전문대학 포털 계정 정보는 안전하게 암호화되어 보관됩니다.</span>
          </p>
          <p className="flex items-center justify-center gap-1 text-[10.5px] font-medium text-[#94A3B8]">
            <MapPin className="w-3 h-3 text-[#4338CA] shrink-0" />
            <span>인천광역시 미추홀구 인하로 100 인하공업전문대학</span>
          </p>
        </div>
      </div>
    </div>
  );
}
