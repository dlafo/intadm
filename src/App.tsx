import { useCallback, useEffect, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { ChatScreen } from './components/ChatScreen';
import { HomeMarketScreen } from './components/HomeMarketScreen';
import { MyInhaScreen } from './components/MyInhaScreen';
import { OnboardingScreen } from './components/OnboardingScreen';
import { ProductDetailScreen } from './components/ProductDetailScreen';
import { SellItemScreen } from './components/SellItemScreen';
import {
  DEFAULT_USER,
  INITIAL_CHAT_ROOMS,
  INITIAL_ITEMS,
  INITIAL_REVIEWS,
  SAFE_SPOTS,
} from './data/mockData';
import {
  fetchItemsRemote,
  syncChatMessageRemote,
  syncCreateItemRemote,
  syncToggleLikeRemote,
} from './lib/supabase';
import type {
  ChatMessage,
  ChatRoom,
  MarketItem,
  ReviewItem,
  SafeSpotId,
  ScreenName,
  StudentUser,
} from './types';

const STORAGE_KEYS = {
  ITEMS: 'inhatc_market_items_v1',
  LIKES: 'inhatc_market_likes_v1',
  ROOMS: 'inhatc_market_rooms_v1',
  USER: 'inhatc_market_user_v1',
  REVIEWS: 'inhatc_market_reviews_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function getCurrentTimeKr(): string {
  const now = new Date();
  const h = now.getHours();
  const m = String(now.getMinutes()).padStart(2, '0');
  const period = h < 12 ? '오전' : '오후';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${period} ${hour12}:${m}`;
}

function generateAutoReply(userMessage: string, spotName: string): string {
  if (userMessage.includes('출발')) {
    return `저도 지금 강의실 나와서 ${spotName} 쪽으로 이동 중입니다! 3분 안에 도착할게요 :)`;
  }
  if (userMessage.includes('도착') || userMessage.includes('카페')) {
    return '오! 거의 다 왔어요. 흰색 에코백 메고 입구 쪽으로 걸어가고 있습니다!';
  }
  if (userMessage.includes('네고') || userMessage.includes('할인') || userMessage.includes('가격')) {
    return '같은 인하공전 학우분이시니 공강 시간에 딱 맞춰 오시면 천원 더 깎아드릴게요!';
  }
  if (userMessage.includes('상태') || userMessage.includes('필기') || userMessage.includes('사진')) {
    return '네, 사진에 올린 그대로 깨끗하고 직거래 때 직접 확인해보시고 결정하셔도 됩니다!';
  }
  return `네 확인했습니다! 오늘 12:35 ${spotName} 안심거래 존에서 뵈면 딱 좋을 것 같아요 :)`;
}

export default function App() {
  const [activeScreen, setActiveScreen] = useState<ScreenName>('onboarding');
  const [prevScreen, setPrevScreen] = useState<ScreenName>('home');

  const [currentUser, setCurrentUser] = useState<StudentUser>(() =>
    readStorage(STORAGE_KEYS.USER, DEFAULT_USER)
  );
  const [items, setItems] = useState<MarketItem[]>(() =>
    readStorage(STORAGE_KEYS.ITEMS, INITIAL_ITEMS)
  );
  const [likedIds, setLikedIds] = useState<string[]>(() =>
    readStorage(STORAGE_KEYS.LIKES, ['item-aero-01', 'item-calc-06'])
  );
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>(() =>
    readStorage(STORAGE_KEYS.ROOMS, INITIAL_CHAT_ROOMS)
  );
  const [reviews, setReviews] = useState<ReviewItem[]>(() =>
    readStorage(STORAGE_KEYS.REVIEWS, INITIAL_REVIEWS)
  );

  const [selectedItemId, setSelectedItemId] = useState<string>(INITIAL_ITEMS[0].id);
  const [activeRoomId, setActiveRoomId] = useState<string>(INITIAL_CHAT_ROOMS[0].id);
  const [searchBarOpen, setSearchBarOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 2600);
    return () => clearTimeout(t);
  }, [toastMsg]);

  // Persist locally
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(items));
    } catch {
      // Ignore quota exceeded on large images
    }
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.LIKES, JSON.stringify(likedIds));
    } catch {
      // Ignore
    }
  }, [likedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ROOMS, JSON.stringify(chatRooms));
    } catch {
      // Ignore
    }
  }, [chatRooms]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(currentUser));
    } catch {
      // Ignore
    }
  }, [currentUser]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(reviews));
    } catch {
      // Ignore
    }
  }, [reviews]);

  // Attempt optional remote Supabase sync on boot without crashing
  useEffect(() => {
    let active = true;
    fetchItemsRemote().then((remoteItems) => {
      if (!active || !remoteItems || remoteItems.length === 0) return;
      setItems((prev) => {
        const existingIds = new Set(prev.map((p) => p.id));
        const newOnes = remoteItems.filter((r) => !existingIds.has(r.id));
        return newOnes.length > 0 ? [...newOnes, ...prev] : prev;
      });
    });
    return () => {
      active = false;
    };
  }, []);

  const handleCompleteAuth = (user: StudentUser, isSkip?: boolean) => {
    setCurrentUser(user);
    setActiveScreen('home');
    setSearchBarOpen(false);
    showToast(
      isSkip
        ? `${user.name} (${user.department} ${user.admissionYear}) 테스트 계정으로 로그인되었습니다.`
        : `${user.email} 학우 인증이 완료되었습니다!`
    );
  };

  const handleBottomNavigate = (screen: ScreenName, options?: { focusSearch?: boolean }) => {
    if (screen === 'home') {
      setSearchBarOpen(Boolean(options?.focusSearch));
    } else {
      setSearchBarOpen(false);
    }
    if (screen === 'chat') {
      setChatRooms((prev) =>
        prev.map((r) => (r.id === activeRoomId ? { ...r, unreadCount: 0 } : r))
      );
    }
    setPrevScreen(activeScreen);
    setActiveScreen(screen);
  };

  const handleSelectItem = (item: MarketItem) => {
    setSelectedItemId(item.id);
    setPrevScreen(activeScreen);
    setActiveScreen('detail');
  };

  const handleToggleLike = (itemId: string) => {
    const currentlyLiked = likedIds.includes(itemId);
    const nextLiked = !currentlyLiked;

    setLikedIds((prev) =>
      nextLiked ? [...prev, itemId] : prev.filter((id) => id !== itemId)
    );

    setItems((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? { ...item, likes: Math.max(0, item.likes + (nextLiked ? 1 : -1)) }
          : item
      )
    );

    syncToggleLikeRemote(itemId, currentUser.studentId, nextLiked);
    showToast(nextLiked ? '찜 목록에 추가되었습니다.' : '찜 목록에서 해제되었습니다.');
  };

  const handleStartChat = (item: MarketItem, spotId: SafeSpotId, mode: 'meetup' | 'escrow') => {
    const spotObj = SAFE_SPOTS.find((s) => s.id === spotId) || SAFE_SPOTS[0];
    const existingRoom = chatRooms.find((r) => r.itemId === item.id);

    if (existingRoom) {
      if (mode === 'escrow' && existingRoom.statusLabel !== '에스크로 보호중') {
        const sysMsg: ChatMessage = {
          id: `sys-${Date.now()}`,
          sender: 'system',
          text: `인하 안심에스크로 안전결제가 신청되었습니다 (${spotObj.shortName})`,
          time: getCurrentTimeKr(),
        };
        setChatRooms((prev) =>
          prev.map((r) =>
            r.id === existingRoom.id
              ? {
                  ...r,
                  statusLabel: '에스크로 보호중',
                  suggestedSpotName: spotObj.shortName,
                  itemLocationLabel: spotObj.shortName,
                  unreadCount: 0,
                  messages: [...r.messages, sysMsg],
                }
              : r
          )
        );
      } else {
        setChatRooms((prev) =>
          prev.map((r) =>
            r.id === existingRoom.id
              ? {
                  ...r,
                  suggestedSpotName: spotObj.shortName,
                  itemLocationLabel: spotObj.shortName,
                  unreadCount: 0,
                }
              : r
          )
        );
      }
      setActiveRoomId(existingRoom.id);
      setPrevScreen('detail');
      setActiveScreen('chat');
      return;
    }

    const newRoomId = `room-${item.id}-${Date.now()}`;
    const initialMessages: ChatMessage[] = [
      {
        id: `m-init-1-${Date.now()}`,
        sender: 'peer',
        text: `안녕하세요! '${item.title}' 관심 가져주셔서 감사합니다. 선택하신 ${spotObj.shortName}에서 오늘 공강 시간에 직거래 가능해요!`,
        time: getCurrentTimeKr(),
      },
    ];

    if (mode === 'escrow') {
      initialMessages.push({
        id: `m-escrow-${Date.now()}`,
        sender: 'system',
        text: `인하 안심에스크로 보호 거래가 시작되었습니다 (${spotObj.shortName})`,
        time: getCurrentTimeKr(),
      });
    }

    const newRoom: ChatRoom = {
      id: newRoomId,
      itemId: item.id,
      itemTitle: item.title,
      itemPrice: item.price,
      itemImage: item.images[0],
      itemLocationLabel: spotObj.shortName,
      statusLabel: mode === 'escrow' ? '에스크로 보호중' : '예약 대기중',
      peerDeptYear: `${item.sellerDept} ${item.sellerYear}`,
      peerName: item.sellerName,
      peerManner: item.sellerManner,
      peerAvatar: item.sellerAvatar,
      commonGapTime: '오늘 12:30 ~ 13:30 (점심시간)',
      suggestedMeetTime: '오늘 12:35',
      suggestedSpotName: spotObj.shortName,
      unreadCount: 0,
      messages: initialMessages,
    };

    setChatRooms((prev) => [newRoom, ...prev]);
    setActiveRoomId(newRoomId);
    setPrevScreen('detail');
    setActiveScreen('chat');
    showToast(
      mode === 'escrow'
        ? '안심에스크로 안전결제 채팅방으로 이동했습니다.'
        : `${spotObj.shortName} 직거래 채팅방이 열렸습니다.`
    );
  };

  const handleSendMessage = (roomId: string, text: string) => {
    const userMsg: ChatMessage = {
      id: `me-${Date.now()}`,
      sender: 'me',
      text,
      time: getCurrentTimeKr(),
      isRead: false,
    };

    const targetRoom = chatRooms.find((r) => r.id === roomId);
    const spotLabel = targetRoom?.suggestedSpotName || '도서관 앞';

    setChatRooms((prev) =>
      prev.map((r) => (r.id === roomId ? { ...r, messages: [...r.messages, userMsg] } : r))
    );
    syncChatMessageRemote(roomId, userMsg);

    // 1 second later: mark read + realistic peer auto-reply
    setTimeout(() => {
      const replyMsg: ChatMessage = {
        id: `peer-${Date.now()}`,
        sender: 'peer',
        text: generateAutoReply(text, spotLabel),
        time: getCurrentTimeKr(),
      };
      setChatRooms((prev) =>
        prev.map((r) =>
          r.id === roomId
            ? {
                ...r,
                messages: [
                  ...r.messages.map((m) => (m.id === userMsg.id ? { ...m, isRead: true } : m)),
                  replyMsg,
                ],
              }
            : r
        )
      );
      syncChatMessageRemote(roomId, replyMsg);
    }, 1000);
  };

  const handleConfirmAppointment = (roomId: string) => {
    const targetRoom = chatRooms.find((r) => r.id === roomId);
    if (!targetRoom) return;

    const spotInfo =
      SAFE_SPOTS.find((s) => targetRoom.suggestedSpotName.includes(s.shortName.slice(0, 3))) ||
      SAFE_SPOTS[0];

    const appointmentMsg: ChatMessage = {
      id: `appt-${Date.now()}`,
      sender: 'appointment',
      time: getCurrentTimeKr(),
      appointmentData: {
        dateLabel: '오늘 (화) 12:35 PM',
        timeSlot: '(3교시 직후 공강)',
        spotTitle: `인하공전 ${spotInfo.name} 안심구역`,
        spotDetail: `${spotInfo.detailDesc} (CCTV 실시간 녹화 구역)`,
        isCalendarAdded: false,
        isReviewed: false,
      },
    };

    setChatRooms((prev) =>
      prev.map((r) =>
        r.id === roomId ? { ...r, messages: [...r.messages, appointmentMsg] } : r
      )
    );
    showToast('직거래 약속이 확정되어 채팅방에 전송되었습니다!');
  };

  const handleConfirmEscrow = (roomId: string) => {
    const sysMsg: ChatMessage = {
      id: `escrow-${Date.now()}`,
      sender: 'system',
      text: '인하 안심에스크로 안전결제가 예치 완료되었습니다.',
      time: getCurrentTimeKr(),
    };
    setChatRooms((prev) =>
      prev.map((r) =>
        r.id === roomId
          ? { ...r, statusLabel: '에스크로 보호중', messages: [...r.messages, sysMsg] }
          : r
      )
    );
    showToast('인하 안심에스크로 예치가 완료되었습니다!');
  };

  const handleToggleCalendar = (roomId: string, msgId: string) => {
    setChatRooms((prev) =>
      prev.map((r) =>
        r.id === roomId
          ? {
              ...r,
              messages: r.messages.map((m) =>
                m.id === msgId && m.appointmentData
                  ? {
                      ...m,
                      appointmentData: {
                        ...m.appointmentData,
                        isCalendarAdded: !m.appointmentData.isCalendarAdded,
                      },
                    }
                  : m
              ),
            }
          : r
      )
    );
    showToast('인하 학사 캘린더에 공강 직거래 일정이 등록되었습니다!');
  };

  const handleSubmitMannerReview = (
    roomId: string,
    msgId: string,
    rating: number,
    praise: string
  ) => {
    setChatRooms((prev) =>
      prev.map((r) =>
        r.id === roomId
          ? {
              ...r,
              statusLabel: '거래 완료',
              messages: r.messages.map((m) =>
                m.id === msgId && m.appointmentData
                  ? { ...m, appointmentData: { ...m.appointmentData, isReviewed: true } }
                  : m
              ),
            }
          : r
      )
    );
    setCurrentUser((prev) => ({
      ...prev,
      tradeCount: prev.tradeCount + 1,
      mannerScore: Math.min(4.5, Number((prev.mannerScore + 0.02).toFixed(2))),
    }));
    showToast(`매너학점 ${rating}점('${praise}') 평가가 반영되었습니다!`);
  };

  const handlePublishItem = (newItem: MarketItem) => {
    setItems((prev) => [newItem, ...prev]);
    syncCreateItemRemote(newItem);
    setActiveScreen('home');
    setSearchBarOpen(false);
    showToast('인하공전 마켓 홈 피드 최상단에 물품이 등록되었습니다!');
  };

  const handleMarkItemCompleted = (itemId: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, status: 'completed' } : item))
    );
    showToast('거래완료 처리되었습니다. 마이 인하에서 확인하세요!');
  };

  const handleResetDemo = () => {
    localStorage.removeItem(STORAGE_KEYS.ITEMS);
    localStorage.removeItem(STORAGE_KEYS.LIKES);
    localStorage.removeItem(STORAGE_KEYS.ROOMS);
    localStorage.removeItem(STORAGE_KEYS.USER);
    localStorage.removeItem(STORAGE_KEYS.REVIEWS);
    setItems(INITIAL_ITEMS);
    setLikedIds(['item-aero-01', 'item-calc-06']);
    setChatRooms(INITIAL_CHAT_ROOMS);
    setCurrentUser(DEFAULT_USER);
    setReviews(INITIAL_REVIEWS);
    showToast('초기 인하공전 마켓 목업 데이터로 복원되었습니다.');
  };

  const selectedItem = items.find((i) => i.id === selectedItemId) || items[0];
  const unreadChatCount = chatRooms.reduce((acc, r) => acc + r.unreadCount, 0);
  const showBottomNav = activeScreen === 'home' || activeScreen === 'my';

  return (
    <div className="min-h-screen w-full bg-[#ECEFF5] flex items-center justify-center sm:py-5 sm:px-4">
      {/* 390px Responsive Smartphone Frame */}
      <div className="relative w-full max-w-[390px] h-[100dvh] sm:h-[844px] sm:max-h-[92vh] bg-white sm:rounded-[38px] sm:border-[6px] sm:border-[#1E293B] shadow-[0_24px_60px_rgba(15,23,42,0.18)] overflow-hidden flex flex-col">
        {/* Main Active Screen */}
        <main className="flex-1 min-h-0 overflow-hidden relative">
          {activeScreen === 'onboarding' && (
            <OnboardingScreen
              onCompleteAuth={handleCompleteAuth}
              onShowToast={showToast}
            />
          )}

          {activeScreen === 'home' && (
            <HomeMarketScreen
              items={items}
              likedIds={likedIds}
              currentUser={currentUser}
              searchBarOpen={searchBarOpen}
              onSetSearchBarOpen={setSearchBarOpen}
              onSelectItem={handleSelectItem}
              onToggleLike={handleToggleLike}
              onOpenSell={() => {
                setPrevScreen('home');
                setActiveScreen('sell');
              }}
              onOpenMy={() => handleBottomNavigate('my')}
            />
          )}

          {activeScreen === 'detail' && selectedItem && (
            <ProductDetailScreen
              item={selectedItem}
              isLiked={likedIds.includes(selectedItem.id)}
              onBack={() => setActiveScreen(prevScreen === 'my' ? 'my' : 'home')}
              onToggleLike={() => handleToggleLike(selectedItem.id)}
              onStartChat={handleStartChat}
              onShowToast={showToast}
            />
          )}

          {activeScreen === 'chat' && (
            <ChatScreen
              rooms={chatRooms}
              activeRoomId={activeRoomId}
              onSelectRoom={setActiveRoomId}
              onBack={() => setActiveScreen(prevScreen === 'detail' ? 'detail' : 'home')}
              onSendMessage={handleSendMessage}
              onConfirmAppointment={handleConfirmAppointment}
              onConfirmEscrow={handleConfirmEscrow}
              onToggleCalendar={handleToggleCalendar}
              onSubmitMannerReview={handleSubmitMannerReview}
              onShowToast={showToast}
            />
          )}

          {activeScreen === 'sell' && (
            <SellItemScreen
              currentUser={currentUser}
              onBack={() => setActiveScreen('home')}
              onPublishItem={handlePublishItem}
              onShowToast={showToast}
            />
          )}

          {activeScreen === 'my' && (
            <MyInhaScreen
              currentUser={currentUser}
              items={items}
              likedIds={likedIds}
              reviews={reviews}
              onSelectItem={handleSelectItem}
              onMarkItemCompleted={handleMarkItemCompleted}
              onToggleLike={handleToggleLike}
              onUpdateProfile={(name, dept) => {
                setCurrentUser((prev) => ({ ...prev, name, department: dept }));
                showToast('프로필 정보가 수정되었습니다.');
              }}
              onResetDemo={handleResetDemo}
              onLogoutToOnboarding={() => setActiveScreen('onboarding')}
              onShowToast={showToast}
            />
          )}
        </main>

        {/* Shared 5-Tab Bottom Navigation on Home & My */}
        {showBottomNav && (
          <BottomNav
            activeScreen={activeScreen}
            searchFocused={searchBarOpen}
            unreadChatCount={unreadChatCount}
            onNavigate={handleBottomNavigate}
          />
        )}

        {/* Toast Notification Overlay */}
        {toastMsg && (
          <div className="pointer-events-none absolute top-14 left-4 right-4 z-50 flex justify-center animate-fade-slide-up">
            <div className="px-4 py-2.5 rounded-2xl bg-[#1E293B]/92 backdrop-blur-md text-white text-[12px] font-semibold shadow-lg text-center max-w-[340px]">
              {toastMsg}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
