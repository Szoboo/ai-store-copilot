import React, { createContext, useContext, useState, useEffect } from 'react';
import type { 
  WeatherType, 
  SalesForecast, 
  OrderItem, 
  StaffSchedule, 
  WasteItem, 
  ReviewItem, 
  NotificationItem,
  ExtraQueueItem
} from '../types';

interface StoreCopilotContextType {
  weather: WeatherType;
  setWeather: (weather: WeatherType) => void;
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
  extraQueueItems: ExtraQueueItem[];
  triggerBatchOrder: () => void;
  singleOrder: (id: string) => void;
  triggerStaffOptimization: () => void;
  sendMarkdownToPos: (id: string) => void;
  sendReviewReply: (id: string) => void;
  markNotificationAsRead: (id: string) => void;
  clearAllNotifications: () => void;
  addQueueItem: (title: string, priority: string, effect: string) => void;
  resolveQueueItem: (id: string) => void;
}

const StoreCopilotContext = createContext<StoreCopilotContextType | undefined>(undefined);

export const StoreCopilotProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [weather, setWeatherState] = useState<WeatherType>('맑음');
  const [isOptimized, setIsOptimized] = useState(false);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [wasteItems, setWasteItems] = useState<WasteItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [staffSchedule, setStaffSchedule] = useState<StaffSchedule[]>([]);
  const [salesForecast, setSalesForecast] = useState<SalesForecast[]>([]);
  const [extraQueueItems, setExtraQueueItems] = useState<ExtraQueueItem[]>([]);
  
  // Calculate summary metrics
  const [totalSalesToday, setTotalSalesToday] = useState(1280000);
  const [totalCustomersToday, setTotalCustomersToday] = useState(380);

  const shortageItemsCount = orderItems.filter(item => 
    item.currentStock < (item.dailyAverage * 0.5) && item.status !== '발주 완료'
  ).length;

  const urgentWasteCount = wasteItems.filter(item => 
    item.expiryHoursLeft <= 12 && item.status !== 'POS 전송됨'
  ).length;

  // Generate notifications helper
  const addNotification = (title: string, content: string, type: 'info' | 'success' | 'warning' | 'error') => {
    const newNotif: NotificationItem = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
      title,
      content,
      type,
      isRead: false
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  // Run initial loading
  useEffect(() => {
    generateDataForWeather(weather, false);
    // Add default initial notifications
    setNotifications([
      {
        id: 'init-1',
        timestamp: '오전 09:15',
        title: '실시간 매출 급증 감지',
        content: '인근 학원가 종강일의 영향으로 김밥 및 샌드위치 판매 속도가 평소 대비 25% 빠릅니다.',
        type: 'info',
        isRead: false
      },
      {
        id: 'init-2',
        timestamp: '오전 08:30',
        title: '기상 특이사항 보고',
        content: '오후 3시경부터 강수 확률 80%가 예정되어 있습니다. AI 대비 모드가 자동 제안됩니다.',
        type: 'warning',
        isRead: false
      }
    ]);
  }, []);

  const setWeather = (newWeather: WeatherType) => {
    setWeatherState(newWeather);
    setIsOptimized(false); // Reset staffing optimization on weather changes
    generateDataForWeather(newWeather, true);
  };

  // Core Data Generator responsive to Weather Simulated Changes
  const generateDataForWeather = (currentWeather: WeatherType, userTriggered: boolean) => {
    // 0. Sales Forecast Generation
    const hours = ['08시', '10시', '12시', '14시', '16시', '18시', '20시', '22시', '24시'];
    let forecast: SalesForecast[] = [];
    if (currentWeather === '주말 이벤트') {
      forecast = hours.map((t, idx) => {
        const avg = [15, 20, 45, 35, 40, 75, 80, 50, 20][idx];
        const pred = [25, 35, 75, 60, 75, 130, 140, 95, 45][idx];
        return { time: t, predicted: pred, actual: null, average: avg };
      });
    } else if (currentWeather === '비/눈') {
      forecast = hours.map((t, idx) => {
        const avg = [15, 20, 45, 35, 40, 75, 80, 50, 20][idx];
        const pred = [10, 15, 35, 30, 35, 95, 110, 65, 25][idx];
        return { time: t, predicted: pred, actual: null, average: avg };
      });
    } else if (currentWeather === '한파/폭염') {
      forecast = hours.map((t, idx) => {
        const avg = [15, 20, 45, 35, 40, 75, 80, 50, 20][idx];
        const pred = [8, 12, 30, 25, 30, 60, 65, 40, 15][idx];
        return { time: t, predicted: pred, actual: null, average: avg };
      });
    } else {
      forecast = hours.map((t, idx) => {
        const avg = [15, 20, 45, 35, 40, 75, 80, 50, 20][idx];
        const pred = [16, 22, 48, 36, 42, 80, 85, 52, 22][idx];
        return { time: t, predicted: pred, actual: null, average: avg };
      });
    }
    setSalesForecast(forecast);

    // 1. Order Items Generation
    const defaultOrders: OrderItem[] = [
      { id: 'ord-1', name: '생우유 1.5L', category: '유제품', currentStock: 12, dailyAverage: 25, recommendedOrder: 30, confidence: 96, status: '추천', reason: '주간 정상 소비 추세 유지 및 안전 재고 확보' },
      { id: 'ord-2', name: '참치 마요 삼각김밥', category: '간편조리', currentStock: 4, dailyAverage: 45, recommendedOrder: 50, confidence: 98, status: '추천', reason: '근처 고등학교 급식 중단일로 학생 수요 급증 예상' },
      { id: 'ord-3', name: '제주삼다수 2.0L', category: '식음료', currentStock: 42, dailyAverage: 35, recommendedOrder: 40, confidence: 91, status: '추천', reason: '주말 야외 활동 및 단체 고객 생수 수요 대비 추가 확보' },
      { id: 'ord-4', name: '신라면 큰사발 컵라면', category: '식음료', currentStock: 6, dailyAverage: 12, recommendedOrder: 15, confidence: 85, status: '추천', reason: '재고 임계값 도달에 따른 보충' },
      { id: 'ord-5', name: '부침가루 1kg', category: '식재료', currentStock: 3, dailyAverage: 5, recommendedOrder: 8, confidence: 78, status: '추천', reason: '표준 보관 수량 미달' },
      { id: 'ord-6', name: '칠성사이다 제로 500ml', category: '식음료', currentStock: 18, dailyAverage: 40, recommendedOrder: 45, confidence: 93, status: '추천', reason: '여름철 퇴근 시간대 청량음료 및 탄산 수요 급증 반영' },
      { id: 'ord-7', name: '칸타타 아메리카노 275ml', category: '식음료', currentStock: 25, dailyAverage: 30, recommendedOrder: 35, confidence: 89, status: '추천', reason: '모닝 커피 타임 수요 대비용 상시 보충' },
      { id: 'ord-8', name: '메로나 아이스크림', category: '빙과류', currentStock: 22, dailyAverage: 20, recommendedOrder: 25, confidence: 90, status: '추천', reason: '재고 최적 수준 근접' },
    ];

    let updatedOrders = [...defaultOrders];
    let baseSales = 1280000;
    let baseCustomers = 380;

    if (currentWeather === '비/눈') {
      updatedOrders = defaultOrders.map(item => {
        if (item.name === '신라면 큰사발 컵라면') {
          return { ...item, recommendedOrder: 45, confidence: 99, reason: '🚨 오후 강우 예보로 컵라면 및 즉석식품 수요 폭발적 급증 예측 (AI 신뢰도 99%)', currentStock: 3 };
        }
        if (item.name === '부침가루 1kg') {
          return { ...item, recommendedOrder: 35, confidence: 97, reason: '🚨 비 오는 날 부침개용 식재료 동반 구매 패턴 감지', currentStock: 1 };
        }
        return item;
      });
      baseSales = 1420000;
      baseCustomers = 350;
      if (userTriggered) {
        addNotification('기상 반영 추천 발주 완료', '폭우/폭설 예보에 맞춰 컵라면 및 부침가루 AI 발주 권장량이 대폭 증량되었습니다.', 'warning');
      }
    } else if (currentWeather === '한파/폭염') {
      updatedOrders = defaultOrders.map(item => {
        if (item.name === '메로나 아이스크림') {
          return { ...item, recommendedOrder: 80, confidence: 95, reason: '☀️ 폭염 특보 발효에 따른 빙과류 판매율 180% 급증 대응', currentStock: 5 };
        }
        if (item.name === '칸타타 아메리카노 275ml') {
          return { ...item, recommendedOrder: 65, confidence: 92, reason: '☀️ 아이스 캔 음료 보관고 비치율 향상 제안', currentStock: 12 };
        }
        return item;
      });
      baseSales = 1190000;
      baseCustomers = 310;
      if (userTriggered) {
        addNotification('극한 기후 대응 가이드', '폭염/한파 특보로 실외 워크인 고객 감소가 예상되며, 음료 및 빙과류 수요 중심 발주가 재조정되었습니다.', 'info');
      }
    } else if (currentWeather === '주말 이벤트') {
      updatedOrders = defaultOrders.map(item => {
        if (item.category === '식음료') {
          return { ...item, recommendedOrder: Math.round(item.recommendedOrder * 1.8), confidence: 97, reason: '🎉 주말 대규모 인근 아파트 야외 축제 영향으로 음료 및 간편식 수요 대폭 확대' };
        }
        if (item.name === '참치 마요 삼각김밥') {
          return { ...item, recommendedOrder: 90, confidence: 98, reason: '🎉 주말 나들이용 간편식 구매 방문객 다수 예측' };
        }
        return item;
      });
      baseSales = 2240000;
      baseCustomers = 680;
      if (userTriggered) {
        addNotification('주말 대형 축제 모드 가동', '인근 축제 및 나들이 인구 유입을 반영하여 간편식/식음료 물량이 긴급 증량 추천되었습니다.', 'success');
      }
    } else {
      if (userTriggered) {
        addNotification('맑음(평시) 모드로 초기화', '일반적인 계절성 예측 및 실시간 수요 기반의 표준 운영 가이드를 적용합니다.', 'info');
      }
    }
    setOrderItems(updatedOrders);

    // 2. Staffing Recommendations Generation
    let staffing: StaffSchedule[] = [];
    
    if (currentWeather === '주말 이벤트') {
      staffing = hours.map((t, idx) => {
        const reco = [2, 2, 4, 3, 3, 5, 5, 4, 2][idx];
        const sched = [1, 2, 2, 2, 2, 3, 3, 2, 1][idx]; // Highly under-staffed
        return { time: t, recommended: reco, scheduled: sched, optimized: sched };
      });
    } else if (currentWeather === '비/눈') {
      staffing = hours.map((t, idx) => {
        const reco = [1, 1, 2, 2, 2, 3, 2, 2, 1][idx];
        const sched = [2, 2, 3, 3, 2, 3, 3, 2, 2][idx]; // Over-staffed due to rain drop
        return { time: t, recommended: reco, scheduled: sched, optimized: sched };
      });
    } else {
      staffing = hours.map((t, idx) => {
        const reco = [1, 2, 3, 2, 2, 4, 3, 2, 1][idx];
        const sched = [1, 1, 3, 3, 2, 3, 2, 2, 1][idx];
        return { time: t, recommended: reco, scheduled: sched, optimized: sched };
      });
    }
    setStaffSchedule(staffing);

    // 3. Waste Items Generation
    const baseWaste: WasteItem[] = [
      { id: 'w-1', name: '아침에 신선한 생우유 900ml', expiryHoursLeft: 6, currentStock: 4, riskScore: 'CRITICAL', price: 2950, lossValue: 11800, recommendation: '소비기한 만료 6시간 전! 가치 절하 40% 적용 및 즉각적인 POS 반영 처리', status: '대기' },
      { id: 'w-2', name: '요리조리 소불고기 도시락', expiryHoursLeft: 9, currentStock: 3, riskScore: 'HIGH', price: 5200, lossValue: 15600, recommendation: '저녁 피크 시간 종료 임박. 미판매 수량 가치 절하 30% 적용 및 POS 즉시 반영', status: '대기' },
      { id: 'w-3', name: '베이컨 크림 샌드위치', expiryHoursLeft: 14, currentStock: 5, riskScore: 'MEDIUM', price: 3200, lossValue: 16000, recommendation: '유통기한 여유 있으나 당일 판매 저조. 매대 정면 이동 배치 및 유동적 가격 책정 반영', status: '대기' },
      { id: 'w-4', name: '수제 등심 돈까스 삼각김밥', expiryHoursLeft: 11, currentStock: 8, riskScore: 'HIGH', price: 1400, lossValue: 11200, recommendation: '오후 학생 고객 밀집 시간대 타임 세일 25% POS 연동 즉시 적용', status: '대기' }
    ];
    
    let updatedWaste = [...baseWaste];
    if (currentWeather === '비/눈') {
      updatedWaste = baseWaste.map(item => {
        if (item.name.includes('샌드위치')) {
          return { ...item, expiryHoursLeft: 8, riskScore: 'CRITICAL', lossValue: 19200, currentStock: 6, recommendation: '🚨 강수로 배달 외 내점 방문객 감소 영향. 50% 가치 절하 및 POS 반영 긴급 조치' };
        }
        return item;
      });
    } else if (currentWeather === '주말 이벤트') {
      // Very low waste risk because of rush, except overstocked items
      updatedWaste = baseWaste.map(item => {
        if (item.id === 'w-1') return { ...item, expiryHoursLeft: 5, riskScore: 'HIGH' };
        return { ...item, riskScore: 'MEDIUM' };
      });
    }
    setWasteItems(updatedWaste);

    // 4. VOC Analysis Generation
    const baseReviews: ReviewItem[] = [
      { 
        id: 'rev-1', 
        customerName: '김지현 (단골)', 
        rating: 5, 
        content: '저녁 7시쯤 갔는데 삼각김밥이나 밀키트 재고 넉넉해서 너무 좋았어요! 최근 들어 AI가 자동 발주한다고 들었는데 항상 품절이 안 나서 퇴근길에 들리기 좋습니다.',
        sentiment: 'POSITIVE',
        summary: '저녁 피크 시간대 간편조리 제품의 우수한 재고 보존에 대한 칭찬',
        aiSuggestedReply: '안녕하세요, 김지현 고객님! 퇴근길에 항상 기분 좋게 들르실 수 있도록 AI 예측 기반 최적 수량 배치를 유지하고 있습니다. 앞으로도 신선하고 다양한 먹거리를 품절 없이 공급할 수 있도록 최선을 다하겠습니다. 감사합니다!',
        status: '대기'
      },
      { 
        id: 'rev-2', 
        customerName: '이민우 (오피스)', 
        rating: 2, 
        content: '점심시간 12시 15분쯤 결제 대기가 너무 길어요. 키오스크 1대뿐인데 손님은 몰리고 직원은 창고 정리하고 있더라고요. 사람 좀 늘려야 할 것 같습니다.',
        sentiment: 'NEGATIVE',
        summary: '점심 피크 혼잡 시간대 근무 인력 배치 미흡 및 긴 대기시간 불만',
        aiSuggestedReply: '안녕하세요 고객님, 이용에 불편을 드려 대단히 죄송합니다. 점심시간 대기 정체 현상을 방지하기 위해 AI 근무자 추천 시스템 스케줄을 재점검하고, 결제 병목이 가장 심한 12시~13시 구간에 인력을 유연하게 보완 배치하도록 조치하였습니다. 신속한 결제가 이루어질 수 있도록 최선을 다하겠습니다.',
        status: '대기'
      },
      { 
        id: 'rev-3', 
        customerName: '박서연 (인근 거주)', 
        rating: 4, 
        content: '우유 유통기한 임박한 거 30% 마감 세일하길래 냉큼 집어왔어요 ㅎㅎ 편의점 앱이나 매장에서 직접 타임 세일 띄워주니까 환경 보호도 하고 알뜰 소비해서 좋네요.',
        sentiment: 'POSITIVE',
        summary: '식자재 마감 타임 세일에 따른 높은 만족도 및 친환경 소비 호응',
        aiSuggestedReply: '안녕하세요 고객님! 소중한 리뷰 감사합니다. 환경 보호를 돕는 AI 마감 세일 프로그램을 칭찬해 주셔서 정말 뿌듯합니다. 매일 오전/오후 신선 식품에 대한 알뜰 할인을 동적으로 적용 중이오니 앞으로도 자주 애용해 주세요!',
        status: '대기'
      },
      { 
        id: 'rev-4', 
        customerName: '최진우', 
        rating: 3, 
        content: '탄산음료 종류가 많아져서 고르긴 좋은데, 수입 음료 행사 코너 라벨링이 꼬여서 계산할 때 원래 생각한 가격보다 비싸게 찍혔어요. 직원분께서 바로 처리해 주시긴 했습니다.',
        sentiment: 'NEUTRAL',
        summary: '수입 음료 할인 라벨 배치 혼동에 대한 컴플레인 및 근무자 즉각 처리',
        aiSuggestedReply: '안녕하세요 최진우 고객님. 음료 가격 표시 불일치로 쇼핑에 혼선을 드려 죄송합니다. 현장 직원의 즉각 조치 외에도 AI 매장 점검 시스템에 해당 매대를 즉각 등록하여 정기 라벨 오표기를 자동 검수할 수 있도록 조치하였습니다. 편안한 쇼핑 환경을 지원하겠습니다.',
        status: '대기'
      }
    ];
    setReviews(baseReviews);

    // Set counts
    setTotalSalesToday(baseSales);
    setTotalCustomersToday(baseCustomers);
  };

  // Actions
  const triggerBatchOrder = () => {
    setOrderItems(prev => prev.map(item => ({ ...item, status: '발주 완료' })));
    addNotification(
      'AI 추천 물량 일괄 발주 완료', 
      `AI가 제안한 ${orderItems.filter(i => i.status !== '발주 완료').length}종의 품목이 연동 POS 및 물류 유통 네트워크로 전송 완료되었습니다.`, 
      'success'
    );
  };

  const singleOrder = (id: string) => {
    let itemName = '';
    setOrderItems(prev => prev.map(item => {
      if (item.id === id) {
        itemName = item.name;
        return { ...item, status: '발주 완료' };
      }
      return item;
    }));
    addNotification('개별 발주 전송', `[${itemName}] 품목의 AI 추천량 발주가 승인되었습니다.`, 'success');
  };

  const triggerStaffOptimization = () => {
    setIsOptimized(true);
    setStaffSchedule(prev => prev.map(item => ({ ...item, optimized: item.recommended })));
    
    // Calculate simulated cost savings
    const currentCost = staffSchedule.reduce((acc, curr) => acc + (curr.scheduled * 10500 * 2), 0);
    const optimizedCost = staffSchedule.reduce((acc, curr) => acc + (curr.recommended * 10500 * 2), 0);
    const savings = Math.max(0, currentCost - optimizedCost);

    addNotification(
      'AI 근무자 최적화 스케줄 반영',
      `최적화 완료! 불필요한 과근무 방지 및 병목시간 인력 충원을 적용하였습니다. (예상 일일 인건비 약 ${savings.toLocaleString()}원 절감)`,
      'success'
    );
  };

  const sendMarkdownToPos = (id: string) => {
    let itemName = '';
    setWasteItems(prev => prev.map(item => {
      if (item.id === id) {
        itemName = item.name;
        return { ...item, status: 'POS 전송됨', riskScore: 'MEDIUM' };
      }
      return item;
    }));
    addNotification('POS 운영 정책 반영 완료', `[${itemName}]의 폐기 위험 조치 사항이 온/오프라인 POS 기기 및 매장 내 재고 관리 시스템에 연동되어 폐기 손실 방지 및 재고 회전율 개선 처리가 완료되었습니다.`, 'success');
  };

  const sendReviewReply = (id: string) => {
    let customerName = '';
    setReviews(prev => prev.map(item => {
      if (item.id === id) {
        customerName = item.customerName;
        return { ...item, status: '답변 완료' };
      }
      return item;
    }));
    addNotification('AI 자동 답변 전송 완료', `${customerName} 고객님의 VOC 리뷰에 대해 AI 추천 정중 답변이 등록되었습니다.`, 'info');
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications(prev => prev.map(notif => notif.id === id ? { ...notif, isRead: true } : notif));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  const addQueueItem = (title: string, priority: string, effect: string) => {
    const priorityEmoji = priority === '높음' ? '🟠 높음' : priority === '긴급' ? '🔴 긴급' : '🟡 보통';
    const newItem: ExtraQueueItem = {
      id: `eq-${Math.random().toString(36).substr(2, 9)}`,
      priority: priorityEmoji,
      title,
      effect,
      isResolved: false
    };
    setExtraQueueItems(prev => [...prev, newItem]);
    addNotification('AI 운영 상담 지시사항 반영', `실행 큐에 새로운 업무 [${title}] 항목이 추가되었습니다.`, 'info');
  };

  const resolveQueueItem = (id: string) => {
    setExtraQueueItems(prev => prev.map(item => item.id === id ? { ...item, isResolved: true } : item));
    addNotification('업무 조치 완료', 'AI 상담 지시 사항 실행이 완료되었습니다.', 'success');
  };

  return (
    <StoreCopilotContext.Provider value={{
      weather,
      setWeather,
      salesForecast,
      orderItems,
      staffSchedule,
      wasteItems,
      reviews,
      notifications,
      isOptimized,
      totalSalesToday,
      totalCustomersToday,
      shortageItemsCount,
      urgentWasteCount,
      extraQueueItems,
      triggerBatchOrder,
      singleOrder,
      triggerStaffOptimization,
      sendMarkdownToPos,
      sendReviewReply,
      markNotificationAsRead,
      clearAllNotifications,
      addQueueItem,
      resolveQueueItem
    }}>
      {children}
    </StoreCopilotContext.Provider>
  );
};

export const useStoreCopilot = () => {
  const context = useContext(StoreCopilotContext);
  if (!context) {
    throw new Error('useStoreCopilot must be used within a StoreCopilotProvider');
  }
  return context;
};
