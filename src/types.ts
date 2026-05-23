export type WeatherType = '맑음' | '비/눈' | '한파/폭염' | '주말 이벤트';

export interface SalesForecast {
  time: string;
  predicted: number;
  actual: number | null;
  average: number;
}

export interface OrderItem {
  id: string;
  name: string;
  category: string;
  currentStock: number;
  dailyAverage: number;
  recommendedOrder: number;
  confidence: number; // Percentage (e.g., 95)
  status: '추천' | '발주 대기' | '발주 완료';
  reason: string;
}

export interface StaffSchedule {
  time: string;
  recommended: number;
  scheduled: number;
  optimized: number;
}

export interface WasteItem {
  id: string;
  name: string;
  expiryHoursLeft: number;
  currentStock: number;
  riskScore: 'CRITICAL' | 'HIGH' | 'MEDIUM'; // CRITICAL (Red), HIGH (Orange), MEDIUM (Yellow)
  price: number;
  lossValue: number;
  recommendation: string;
  status: '대기' | 'POS 전송됨';
}

export interface ReviewItem {
  id: string;
  customerName: string;
  rating: number; // 1-5
  content: string;
  sentiment: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE';
  summary: string;
  aiSuggestedReply: string;
  status: '대기' | '답변 완료';
}

export interface NotificationItem {
  id: string;
  timestamp: string;
  title: string;
  content: string;
  type: 'info' | 'success' | 'warning' | 'error';
  isRead: boolean;
}

export interface StoreCopilotState {
  weather: WeatherType;
  salesForecast: SalesForecast[];
  orderItems: OrderItem[];
  staffSchedule: StaffSchedule[];
  wasteItems: WasteItem[];
  reviews: ReviewItem[];
  notifications: NotificationItem[];
  isOptimized: boolean;
  totalSalesToday: number;
  totalCustomersToday: number;
  shortageItemsCount: number;
  urgentWasteCount: number;
}

export interface ExtraQueueItem {
  id: string;
  priority: string;
  title: string;
  effect: string;
  isResolved: boolean;
}
