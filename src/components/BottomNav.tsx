import { MessageSquare, PlusCircle, Search, Store, User } from 'lucide-react';
import type { ScreenName } from '../types';

interface BottomNavProps {
  activeScreen: ScreenName;
  searchFocused: boolean;
  unreadChatCount: number;
  onNavigate: (screen: ScreenName, options?: { focusSearch?: boolean }) => void;
}

export function BottomNav({
  activeScreen,
  searchFocused,
  unreadChatCount,
  onNavigate,
}: BottomNavProps) {
  const isHomeActive = activeScreen === 'home' && !searchFocused;
  const isSearchActive = activeScreen === 'home' && searchFocused;
  const isSellActive = activeScreen === 'sell';
  const isChatActive = activeScreen === 'chat';
  const isMyActive = activeScreen === 'my';

  return (
    <nav
      aria-label="하단 메인 네비게이션"
      className="shrink-0 bg-white/95 backdrop-blur-md border-t border-[#E5E7EB] px-1 pt-1.5 pb-2 grid grid-cols-5 items-center z-30"
    >
      <button
        type="button"
        onClick={() => onNavigate('home', { focusSearch: false })}
        className={`min-h-[46px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
          isHomeActive ? 'text-[#4338CA]' : 'text-[#64748B] hover:text-[#334155]'
        }`}
      >
        <Store className="w-[21px] h-[21px]" strokeWidth={isHomeActive ? 2.3 : 1.8} />
        <span className={`text-[10.5px] leading-tight whitespace-nowrap ${isHomeActive ? 'font-bold' : 'font-medium'}`}>
          홈 피드
        </span>
      </button>

      <button
        type="button"
        onClick={() => onNavigate('home', { focusSearch: true })}
        className={`min-h-[46px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
          isSearchActive ? 'text-[#4338CA]' : 'text-[#64748B] hover:text-[#334155]'
        }`}
      >
        <Search className="w-[21px] h-[21px]" strokeWidth={isSearchActive ? 2.4 : 1.8} />
        <span className={`text-[10.5px] leading-tight whitespace-nowrap ${isSearchActive ? 'font-bold' : 'font-medium'}`}>
          검색
        </span>
      </button>

      <button
        type="button"
        onClick={() => onNavigate('sell')}
        className={`min-h-[46px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
          isSellActive ? 'text-[#4338CA]' : 'text-[#64748B] hover:text-[#334155]'
        }`}
      >
        <PlusCircle className="w-[21px] h-[21px]" strokeWidth={isSellActive ? 2.3 : 1.8} />
        <span className={`text-[10.5px] leading-tight whitespace-nowrap ${isSellActive ? 'font-bold' : 'font-medium'}`}>
          물품등록
        </span>
      </button>

      <button
        type="button"
        onClick={() => onNavigate('chat')}
        className={`relative min-h-[46px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
          isChatActive ? 'text-[#4338CA]' : 'text-[#64748B] hover:text-[#334155]'
        }`}
      >
        <div className="relative">
          <MessageSquare className="w-[21px] h-[21px]" strokeWidth={isChatActive ? 2.3 : 1.8} />
          {unreadChatCount > 0 && (
            <span className="absolute -top-1 -right-1.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[#F97316] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
              {unreadChatCount}
            </span>
          )}
        </div>
        <span className={`text-[10.5px] leading-tight whitespace-nowrap ${isChatActive ? 'font-bold' : 'font-medium'}`}>
          거래채팅
        </span>
      </button>

      <button
        type="button"
        onClick={() => onNavigate('my')}
        className={`min-h-[46px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
          isMyActive ? 'text-[#4338CA]' : 'text-[#64748B] hover:text-[#334155]'
        }`}
      >
        <User className="w-[21px] h-[21px]" strokeWidth={isMyActive ? 2.3 : 1.8} />
        <span className={`text-[10.5px] leading-tight whitespace-nowrap ${isMyActive ? 'font-bold' : 'font-medium'}`}>
          마이
        </span>
      </button>
    </nav>
  );
}
