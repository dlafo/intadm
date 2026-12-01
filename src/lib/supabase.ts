import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { ChatMessage, MarketItem } from '../types';

export const SUPABASE_URL = 'https://epeahxrguuukgbkrmfky.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_oA5oVyIRoPS8jli_RskR-Q_nZsnnXEm';

const isPlaceholderConfig =
  !SUPABASE_URL ||
  !SUPABASE_ANON_KEY ||
  SUPABASE_URL.includes('YOUR_SUPABASE_URL') ||
  SUPABASE_ANON_KEY.includes('YOUR_SUPABASE_ANON_KEY') ||
  !SUPABASE_URL.startsWith('http');

export const supabase: SupabaseClient | null = !isPlaceholderConfig
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

export const isSupabaseActive = (): boolean => Boolean(supabase);

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('이미지를 읽을 수 없습니다.'));
      }
    };
    reader.onerror = () => reject(new Error('이미지 변환 중 오류가 발생했습니다.'));
    reader.readAsDataURL(file);
  });
}

export async function uploadItemImageHybrid(file: File): Promise<{ url: string; source: 'supabase' | 'local' }> {
  if (supabase) {
    try {
      const ext = file.name.split('.').pop() || 'jpg';
      const safeName = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const filePath = `listings/${safeName}`;

      const { error: uploadError } = await supabase.storage
        .from('item-images')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (!uploadError) {
        const { data } = supabase.storage.from('item-images').getPublicUrl(filePath);
        if (data?.publicUrl) {
          return { url: data.publicUrl, source: 'supabase' };
        }
      }
    } catch {
      // Fallback gracefully to local Base64 Data URL
    }
  }

  const dataUrl = await fileToDataUrl(file);
  return { url: dataUrl, source: 'local' };
}

export async function syncCreateItemRemote(item: MarketItem): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase.from('items').insert([
      {
        id: item.id,
        title: item.title,
        category: item.category,
        price: item.price,
        is_free_share: item.isFreeShare,
        condition: item.condition,
        description: item.description,
        images: item.images,
        seller_id: item.sellerId,
        seller_name: item.sellerName,
        seller_dept: item.sellerDept,
        spots: item.spots,
        primary_spot_name: item.primarySpotName,
        status: item.status,
        created_at: new Date(item.createdTimestamp).toISOString(),
      },
    ]);
    return !error;
  } catch {
    return false;
  }
}

export async function fetchItemsRemote(): Promise<MarketItem[] | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(30);

    if (error || !data || data.length === 0) return null;

    return data.map((row: Record<string, unknown>) => ({
      id: String(row.id),
      title: String(row.title || ''),
      category: (row.category as MarketItem['category']) || '전공서적',
      price: Number(row.price ?? 0),
      isFreeShare: Boolean(row.is_free_share),
      condition: (row.condition as MarketItem['condition']) || '필기/사용감 거의 없음',
      description: String(row.description || ''),
      images: Array.isArray(row.images) ? (row.images as string[]) : [],
      sellerId: String(row.seller_id || '20234508'),
      sellerName: String(row.seller_name || '김인하'),
      sellerDept: String(row.seller_dept || '조선해양과'),
      sellerYear: '23학번',
      sellerManner: 4.38,
      sellerNoAccidentCount: 28,
      sellerAvatar: '',
      spots: Array.isArray(row.spots) ? (row.spots as MarketItem['spots']) : ['library'],
      primarySpotName: String(row.primary_spot_name || '도서관 1층 로비'),
      likes: Number(row.likes ?? 0),
      chats: Number(row.chats ?? 0),
      viewersNow: 3,
      closeProbability: 85,
      createdAt: '방금 전',
      createdTimestamp: row.created_at ? new Date(String(row.created_at)).getTime() : Date.now(),
      status: (row.status as MarketItem['status']) || 'selling',
    }));
  } catch {
    return null;
  }
}

export async function syncChatMessageRemote(roomId: string, msg: ChatMessage): Promise<void> {
  if (!supabase) return;
  try {
    await supabase.from('messages').insert([
      {
        id: msg.id,
        room_id: roomId,
        sender: msg.sender,
        text: msg.text || '',
        created_at: new Date().toISOString(),
      },
    ]);
  } catch {
    // Silent fallback to local state + localStorage
  }
}

export async function syncToggleLikeRemote(itemId: string, userId: string, liked: boolean): Promise<void> {
  if (!supabase) return;
  try {
    if (liked) {
      await supabase.from('likes').upsert([{ item_id: itemId, user_id: userId }]);
    } else {
      await supabase.from('likes').delete().match({ item_id: itemId, user_id: userId });
    }
  } catch {
    // Silent fallback
  }
}
