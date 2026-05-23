import React, { useState, useEffect } from 'react';
import { useStoreCopilot } from '../context/StoreCopilotContext';
import { 
  Sparkles, 
  CircleDollarSign, 
  Users, 
  ShoppingBag, 
  AlertTriangle, 
  ChevronRight,
  TrendingUp,
  PackageCheck,
  CheckCircle,
  Play,
  ArrowRight,
  Clock,
  Bot
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const useCountUp = (target: number, duration: number = 800) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const end = target;
    if (start === end) {
      setCount(end);
      return;
    }
    const totalMiliseconds = duration;
    const incrementTime = 20;
    const totalSteps = Math.round(totalMiliseconds / incrementTime);
    let step = 0;
    const timer = setInterval(() => {
      step++;
      const progress = step / totalSteps;
      // Ease-out expo
      const current = Math.round(end * (1 - Math.pow(2, -10 * progress)));
      setCount(current);
      if (step >= totalSteps) {
        clearInterval(timer);
        setCount(end);
      }
    }, incrementTime);
    return () => clearInterval(timer);
  }, [target, duration]);
  return count;
};

interface DashboardProps {
  setActiveTab: (tab: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ setActiveTab }) => {
  const { 
    weather,
    setWeather,
    salesForecast,
    totalSalesToday, 
    totalCustomersToday, 
    shortageItemsCount, 
    urgentWasteCount,
    triggerStaffOptimization,
    wasteItems,
    orderItems,
    reviews,
    sendMarkdownToPos,
    isOptimized,
    extraQueueItems,
    resolveQueueItem
  } = useStoreCopilot();

  // Find the highest risk waste item (CRITICAL first, then HIGH, then any status '대기')
  const highestRiskWasteItem = wasteItems.find(i => i.status === '대기' && (i.riskScore === 'CRITICAL' || i.riskScore === 'HIGH')) 
    || wasteItems.find(i => i.status === '대기' && i.riskScore === 'HIGH')
    || wasteItems.find(i => i.status === '대기');


  // AI 예상 효과 지표 (날씨 및 조치 상태에 따른 실시간 시뮬레이션 수치)
  const rawSavedLoss = weather === '비/눈' ? 19200 : weather === '주말 이벤트' ? 11800 : 38600;
  const savedLossCount = useCountUp(rawSavedLoss + (urgentWasteCount === 0 ? 28400 : 0));
  const preventSalesLoss = useCountUp(weather === '주말 이벤트' ? 385000 : weather === '비/눈' ? 145000 : 185000);
  const waitTimeReduction = useCountUp(isOptimized ? 74 : 15);
  const vocTimeReduction = useCountUp(85);
  const totalBenefit = useCountUp(
    (rawSavedLoss + (urgentWasteCount === 0 ? 28400 : 0)) + 
    (weather === '주말 이벤트' ? 385000 : weather === '비/눈' ? 145000 : 185000)
  );

  // 오늘의 실행 큐 목록 생성
  const queueItems = [];
  
  // 1. 폐기 조치
  const pendingCriticalWaste = wasteItems.find(i => i.status === '대기' && (i.riskScore === 'CRITICAL' || i.riskScore === 'HIGH'));
  if (pendingCriticalWaste) {
    queueItems.push({
      id: 'q-waste',
      priority: '🔴 긴급',
      title: `폐기 위험 품목 [${pendingCriticalWaste.name}] POS 반영`,
      effect: `예상 유실 가치 ${pendingCriticalWaste.lossValue.toLocaleString()}원 예방`,
      actionLabel: 'POS 즉시 반영',
      action: () => sendMarkdownToPos(pendingCriticalWaste.id),
      badgeColor: 'badge-danger'
    });
  }
  
  // 2. 발주 승인
  const pendingOrdersCount = orderItems.filter(i => i.status !== '발주 완료').length;
  if (pendingOrdersCount > 0) {
    queueItems.push({
      id: 'q-order',
      priority: '🟠 높음',
      title: `AI 추천 품목 (${pendingOrdersCount}건) 일괄 발주 승인`,
      effect: '기회 손실 방지 및 안전 재고 확보',
      actionLabel: '발주 페이지 이동',
      action: () => setActiveTab('orders'),
      badgeColor: 'badge-warning'
    });
  }
  
  // 3. 근무자 배치
  if (!isOptimized) {
    queueItems.push({
      id: 'q-staff',
      priority: '🟡 보통',
      title: '피크타임 혼잡 근무자 추가 배치 승인',
      effect: '고객 대기시간 감소 및 피크 병목 해소',
      actionLabel: 'AI 스케줄 즉시 반영',
      action: triggerStaffOptimization,
      badgeColor: 'badge-info'
    });
  }
  
  // 4. VOC 답변 등록
  const pendingReview = reviews.find(r => r.status === '대기');
  if (pendingReview) {
    queueItems.push({
      id: 'q-voc',
      priority: '🟢 보통',
      title: `고객 [${pendingReview.customerName}] 피드백 AI 답변 등록`,
      effect: '고객 신뢰도 회복 및 자동 응대 조치',
      actionLabel: 'VOC 분석 페이지 이동',
      action: () => setActiveTab('voc'),
      badgeColor: 'badge-success'
    });
  }

  // 5. AI 운영 상담을 통해 들어온 실행 항목들 동적 병합
  extraQueueItems.filter(eq => !eq.isResolved).forEach(eq => {
    queueItems.push({
      id: eq.id,
      priority: eq.priority,
      title: eq.title,
      effect: eq.effect,
      actionLabel: '즉시 완료',
      action: () => resolveQueueItem(eq.id),
      badgeColor: eq.priority.includes('긴급') ? 'badge-danger' : eq.priority.includes('높음') ? 'badge-warning' : 'badge-info'
    });
  });

  // Simulated target
  const salesTarget = weather === '주말 이벤트' ? 3000000 : 2000000;
  const progressPercent = Math.min(100, Math.round((totalSalesToday / salesTarget) * 100));

  // Find active recommendations
  const activeRecommendations = [
    {
      id: 'rec-weather',
      title: weather === '비/눈' 
        ? '🌧️ 강우 분석에 따른 즉각 추천' 
        : weather === '한파/폭염' 
        ? '☀️ 폭염 대비 냉방 가동 및 아이스 보충'
        : weather === '주말 이벤트'
        ? '🎉 주말 아파트 축제 특수 대응'
        : '✨ 평시 매출 상승 요인 분석',
      desc: weather === '비/눈'
        ? '즉석식품 및 컵라면 재고 부족이 우려됩니다. AI 분석 결과 기존 발주 대비 3배 추가 발주를 권장합니다.'
        : weather === '한파/폭염'
        ? '빙과류 재고 보충(80개 권장) 및 매장 내 온도를 22도로 최적화 조절하여 쾌적한 내점을 유도하세요.'
        : weather === '주말 이벤트'
        ? '식음료 및 간편식 소비가 대폭 급증합니다. AI 추천 일괄 발주 수량을 반영하세요.'
        : '정상 주중 운행 중입니다. 오후 학원가 학업 종료 후 참치마요 삼각김밥 발주량이 임계치에 도달했습니다.',
      buttonLabel: '발주 추천 페이지 이동',
      action: () => setActiveTab('orders'),
      badge: '수요 분석',
      badgeColor: 'badge-purple' as const,
      isResolved: shortageItemsCount === 0
    },
    {
      id: 'rec-staff',
      title: '👥 최적 혼잡도 인력 매칭 수립',
      desc: isOptimized 
        ? '근무 스케줄러가 피크 시간 병목 최소화 상태로 완벽히 최적화 조정되어 운영 중입니다.'
        : weather === '주말 이벤트'
        ? '오후 6시 이후 고객 밀집지수가 200% 증가합니다. 근무 시간 재조정 및 긴급 서포터 파견을 확정하세요.'
        : '점심 피크 혼잡 시간대(12시~13시) 대기 시간 감소를 위한 인력 1인 추가 배치(최적화)가 제안되었습니다.',
      buttonLabel: isOptimized ? '스케줄 적용 완료' : 'AI 스케줄 즉시 반영',
      action: isOptimized ? undefined : triggerStaffOptimization,
      badge: '근무 최적화',
      badgeColor: 'badge-info' as const,
      isResolved: isOptimized
    },
    {
      id: 'rec-waste',
      title: '🚨 신선식품 폐기 최소화 조치 권장',
      desc: urgentWasteCount > 0 
        ? `[${highestRiskWasteItem?.name || '생우유'}] 등 소모기한이 6시간 미만으로 남은 품목 ${urgentWasteCount}종의 유실 가능성이 포착되었습니다.` 
        : '현재 긴급 폐기 위기 대상 식자재가 완벽히 통제되고 있습니다.',
      buttonLabel: urgentWasteCount > 0 ? 'POS 운영 정책 반영' : '폐기 품목 확인',
      action: urgentWasteCount > 0 && highestRiskWasteItem ? () => sendMarkdownToPos(highestRiskWasteItem.id) : () => setActiveTab('waste'),
      badge: '폐기 리스크',
      badgeColor: 'badge-danger' as const,
      isResolved: urgentWasteCount === 0
    }
  ];

  const countSales = useCountUp(totalSalesToday);
  const countCustomers = useCountUp(totalCustomersToday);

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* 0. 심사위원 시연 프리셋 가이드 */}
      <div 
        className="glass-panel" 
        style={{ 
          padding: '16px 20px', 
          background: 'linear-gradient(90deg, rgba(139, 92, 246, 0.15) 0%, rgba(99, 102, 241, 0.15) 100%)',
          border: '1px solid rgba(139, 92, 246, 0.3)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          borderRadius: '12px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ background: '#7c3aed', color: 'white', padding: '6px', borderRadius: '8px', display: 'flex' }}>
            <Play size={14} />
          </div>
          <div>
            <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              🏆 심사위원 시연용 원클릭 시나리오 가동 가이드
            </h4>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              각 버튼을 눌러 날씨 변화 및 주변 축제 요인이 AI 대시보드에 유기적으로 상호작용하는 흐름을 연출하세요.
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button 
            onClick={() => setWeather('비/눈')}
            className="btn-primary"
            style={{ padding: '6px 14px', fontSize: '0.75rem', borderRadius: '6px', background: '#7c3aed', boxShadow: 'none' }}
          >
            🌧️ 비/눈 시나리오 가동
          </button>
          <button 
            onClick={() => setWeather('주말 이벤트')}
            className="btn-primary"
            style={{ padding: '6px 14px', fontSize: '0.75rem', borderRadius: '6px', background: '#c084fc', border: 'none', color: '#111827', boxShadow: 'none' }}
          >
            🎉 주말 축제 시나리오 가동
          </button>
          <button 
            onClick={() => setWeather('맑음')}
            className="btn-secondary"
            style={{ padding: '6px 14px', fontSize: '0.75rem', borderRadius: '6px' }}
          >
            ☀️ 맑음(평시) 리셋
          </button>
        </div>
      </div>

      {/* 0.1 프로젝트 설명 및 아키텍처 */}
      <div 
        style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', 
          gap: '20px' 
        }}
      >
        {/* 프로젝트 개요 */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={18} color="#a78bfa" />
            <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>🏪 차세대 AI Copilot 프로젝트 개요</h4>
          </div>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            기존 POS는 매출 기록, 주문 접수, 수동 재고 기록 등 과거 이력 관리에 치우친 <strong>기록용 도구</strong>였습니다. 
            본 AI 매장 운영 Copilot 서비스는 수집된 데이터를 통합 가공하여 <strong>AI 수요 예측, 기상 연동 발주 추천, 근무 스케줄 최적 인원 추천, 소비기한 기준 폐기 위험 선제 경고, VOC 실시간 답변 수립 및 채팅형 운영 컨설팅</strong>까지 매장의 모든 수익 극대화 의사결정을 자동 안내하는 지능형 Copilot 서비스입니다.
          </p>
        </div>

        {/* AI 적용 구조 */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Bot size={18} color="#60a5fa" />
            <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>⚙️ 복합 데이터 매핑 & AI 적용 파이프라인</h4>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            <div style={{ display: 'flex', gap: '8px' }}>
              <span style={{ fontWeight: 600, color: '#fbbf24', minWidth: '70px' }}>[수집 데이터]</span>
              <span>POS 매출 + 실시간 재고/소비기한 + 날씨/지역 이벤트 + 고객 리뷰(VOC) + 점주 질의</span>
            </div>
            <div style={{ display: 'flex', gap: '8px', borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: '6px' }}>
              <span style={{ fontWeight: 600, color: '#a78bfa', minWidth: '70px' }}>[AI 연산 모듈]</span>
              <span>예측 가중치 알고리즘 + Gemini 2.5 Flash LLM 운영 지침 매핑 엔진</span>
            </div>
            <div style={{ display: 'flex', gap: '8px', borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: '6px' }}>
              <span style={{ fontWeight: 600, color: '#34d399', minWidth: '70px' }}>[도출 가치]</span>
              <span>최적 수요 예측 / 품절 제로화 발주 / 인건비 절감 근무제 / 폐기 리스크 안전 방어 / 자동 대화 컨설팅</span>
            </div>
          </div>
        </div>
      </div>

      {/* 1. Today's Summary Metrics Row */}
      <div 
        style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))', 
          gap: '20px' 
        }}
      >
        {/* Sales Target Card */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div style={{ background: 'var(--color-primary-glow)', padding: '12px', borderRadius: '12px', color: '#c084fc', flexShrink: 0 }}>
            <CircleDollarSign size={24} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 500, whiteSpace: 'nowrap' }}>오늘의 매출 현황</span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', margin: '4px 0', whiteSpace: 'nowrap' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{countSales.toLocaleString()}</h3>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>원</span>
            </div>
            {/* Target Progress Bar */}
            <div style={{ marginTop: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', marginBottom: '4px', gap: '8px' }}>
                <span style={{ color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>목표 {progressPercent}% 달성</span>
                <span style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>목표 {salesTarget.toLocaleString()}원</span>
              </div>
              <div style={{ width: '100%', height: '5px', background: 'rgba(255,255,255,0.06)', borderRadius: '10px', overflow: 'hidden' }}>
                <div style={{ width: `${progressPercent}%`, height: '100%', background: 'linear-gradient(90deg, #7c3aed, #a78bfa)', borderRadius: '10px', transition: 'width 0.4s ease' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Total Traffic Card */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div style={{ background: 'var(--color-info-glow)', padding: '12px', borderRadius: '12px', color: '#60a5fa', flexShrink: 0 }}>
            <Users size={24} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 500, whiteSpace: 'nowrap' }}>예상 일일 방문객</span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', margin: '4px 0', whiteSpace: 'nowrap' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{countCustomers}</h3>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>명</span>
            </div>
            <span style={{ fontSize: '0.65rem', color: '#60a5fa', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '2px', marginTop: '6px', whiteSpace: 'nowrap' }}>
              <TrendingUp size={12} />
              전주 대비 {weather === '주말 이벤트' ? '+45%' : '+8%'} 상승 흐름
            </span>
          </div>
        </div>

        {/* Shortage Warnings Card */}
        <div 
          className="glass-panel" 
          onClick={() => setActiveTab('orders')}
          style={{ padding: '20px', display: 'flex', gap: '16px', alignItems: 'center', cursor: 'pointer' }}
          onMouseEnter={(e) => e.currentTarget.style.borderColor = shortageItemsCount > 0 ? 'var(--color-warning)' : 'var(--border-color)'}
          onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border-color)'}
        >
          <div style={{ 
            background: shortageItemsCount > 0 ? 'var(--color-warning-glow)' : 'var(--color-success-glow)', 
            padding: '12px', 
            borderRadius: '12px', 
            color: shortageItemsCount > 0 ? '#fbbf24' : '#34d399',
            flexShrink: 0
          }}>
            {shortageItemsCount > 0 ? <ShoppingBag size={24} /> : <PackageCheck size={24} />}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 500, whiteSpace: 'nowrap' }}>AI 발주 권장 필요</span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', margin: '4px 0', whiteSpace: 'nowrap' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: shortageItemsCount > 0 ? '#fbbf24' : '#34d399' }}>
                {shortageItemsCount}
              </h3>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>건</span>
            </div>
            <span style={{ fontSize: '0.65rem', color: shortageItemsCount > 0 ? '#fbbf24' : '#34d399', fontWeight: 600, marginTop: '6px', display: 'block', whiteSpace: 'nowrap' }}>
              {shortageItemsCount > 0 ? '🚨 재고 바닥 임계 품목 즉시 조치 요망' : '✨ 모든 발주가 완료되어 재고 안전'}
            </span>
          </div>
        </div>

        {/* Waste Risk Card */}
        <div 
          className="glass-panel"
          onClick={() => setActiveTab('waste')}
          style={{ padding: '20px', display: 'flex', gap: '16px', alignItems: 'center', cursor: 'pointer' }}
          onMouseEnter={(e) => e.currentTarget.style.borderColor = urgentWasteCount > 0 ? 'var(--color-danger)' : 'var(--border-color)'}
          onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border-color)'}
        >
          <div style={{ 
            background: urgentWasteCount > 0 ? 'var(--color-danger-glow)' : 'var(--color-success-glow)', 
            padding: '12px', 
            borderRadius: '12px', 
            color: urgentWasteCount > 0 ? '#f87171' : '#34d399',
            flexShrink: 0
          }}>
            <AlertTriangle size={24} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 500, whiteSpace: 'nowrap' }}>폐기 임박 고위험 품목</span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', margin: '4px 0', whiteSpace: 'nowrap' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: urgentWasteCount > 0 ? '#f87171' : '#34d399' }}>
                {urgentWasteCount}
              </h3>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>건</span>
            </div>
            <span style={{ fontSize: '0.65rem', color: urgentWasteCount > 0 ? '#f87171' : '#34d399', fontWeight: 600, marginTop: '6px', display: 'block', whiteSpace: 'nowrap' }}>
              {urgentWasteCount > 0 ? '⚠️ 미판매 시 예상 유실가액 증가' : '✨ 완벽 통제 중'}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Main Dashboard Content Grid */}
      <div className="dashboard-grid">
        
        {/* Left Side: Real-time Recommendation Cards & Execution Queue */}
        <div style={{ gridColumn: 'span 7', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* AI 실시간 추천 가이드 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={18} color="#a78bfa" />
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>AI 실시간 매장 운영 추천 가이드</h3>
              <span className="badge badge-purple" style={{ fontSize: '0.65rem', padding: '2px 6px' }}>자동 실시간 업데이트</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {activeRecommendations.map((rec) => (
                <div 
                  key={rec.id}
                  className="glass-panel"
                  style={{
                    padding: '20px',
                    borderLeft: rec.isResolved ? '4px solid var(--color-success)' : '4px solid var(--color-primary)',
                    position: 'relative',
                    opacity: rec.isResolved ? 0.75 : 1,
                    background: rec.isResolved ? 'rgba(16, 22, 42, 0.4)' : 'var(--bg-card)',
                    boxShadow: rec.isResolved ? 'none' : '0 4px 15px rgba(124, 58, 237, 0.05)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span className={`badge ${rec.badgeColor}`}>{rec.badge}</span>
                    {rec.isResolved && (
                      <span className="badge badge-success">조치 완료</span>
                    )}
                  </div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '6px' }}>{rec.title}</h4>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '14px' }}>
                    {rec.desc}
                  </p>

                  {rec.buttonLabel && (
                    <button
                      onClick={rec.action}
                      disabled={rec.isResolved}
                      className={rec.isResolved ? "btn-secondary" : "btn-primary"}
                      style={{
                        fontSize: '0.78rem',
                        padding: '8px 16px',
                        borderRadius: '8px',
                      }}
                    >
                      {rec.isResolved ? (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <PackageCheck size={14} />
                          적용 완료됨
                        </span>
                      ) : (
                        rec.buttonLabel
                      )}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 오늘의 실행 큐 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={18} color="#a78bfa" />
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>오늘의 실행 큐 (우선순위 지향)</h3>
              <span className="badge badge-purple" style={{ fontSize: '0.65rem', padding: '2px 6px' }}>실시간 스케줄</span>
            </div>

            <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {queueItems.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text-muted)' }}>
                  <CheckCircle size={32} color="var(--color-success)" style={{ margin: '0 auto 12px auto', display: 'block' }} />
                  <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>오늘의 모든 지능형 의사결정이 완료되었습니다!</p>
                  <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '4px' }}>매장이 최적의 리스크 방지 모드로 운행 중입니다.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    AI가 분석한 우선순위 순 업무 리스트입니다. 조치가 시급한 업무부터 신속히 처리하세요.
                  </p>
                  {queueItems.map((item) => (
                    <div 
                      key={item.id} 
                      style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center', 
                        background: 'rgba(255,255,255,0.02)', 
                        padding: '12px 16px', 
                        borderRadius: '8px',
                        border: '1px solid var(--border-color)'
                      }}
                    >
                      <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                        <span className={`badge ${item.badgeColor}`} style={{ fontSize: '0.68rem', padding: '3px 8px', minWidth: '55px', textAlign: 'center' }}>
                          {item.priority}
                        </span>
                        <div>
                          <h5 style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)' }}>{item.title}</h5>
                          <span style={{ fontSize: '0.7rem', color: '#c084fc', fontWeight: 500 }}>🎯 {item.effect}</span>
                        </div>
                      </div>
                      <button
                        onClick={item.action}
                        className="btn-primary"
                        style={{ padding: '6px 12px', fontSize: '0.72rem', borderRadius: '6px', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '4px', boxShadow: 'none' }}
                      >
                        {item.actionLabel}
                        <ArrowRight size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Right Side: Hourly Traffic Mini-Chart & Expected Impact Card & POS Upgrade */}
        <div style={{ gridColumn: 'span 5', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Mini Chart */}
          <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 700 }}>실시간 내점 고객 흐름 예측 (오늘)</h3>
              <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                시간대별 평균 고객 분포 vs AI 예측 분포
              </p>
            </div>
            
            <div style={{ width: '100%', height: '170px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salesForecast.slice(0, 9)} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.0}/>
                    </linearGradient>
                    <linearGradient id="colorAverage" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4b5563" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#4b5563" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={10} tickLine={false} />
                  <YAxis stroke="var(--text-muted)" fontSize={10} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#0c1020', 
                      borderColor: 'rgba(255, 255, 255, 0.1)', 
                      borderRadius: '8px', 
                      color: 'var(--text-primary)',
                      fontSize: '0.75rem'
                    }} 
                  />
                  <Area type="monotone" dataKey="predicted" name="AI 예측" stroke="#a78bfa" fillOpacity={1} fill="url(#colorPredicted)" strokeWidth={2} />
                  <Area type="monotone" dataKey="average" name="평균 내점" stroke="#6b7280" fillOpacity={1} fill="url(#colorAverage)" strokeWidth={1} strokeDasharray="4 4" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <button 
              onClick={() => setActiveTab('forecast')}
              className="btn-secondary"
              style={{
                fontSize: '0.78rem',
                justifyContent: 'center',
                padding: '8px 16px',
                borderRadius: '8px',
                width: '100%'
              }}
            >
              상세 수요 분석 & 리포트 보기
              <ChevronRight size={14} />
            </button>
          </div>

          {/* AI 적용 예상 효과 카드 */}
          <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Sparkles size={16} color="var(--color-primary)" />
                AI 적용 예상 효과
              </h3>
              <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                기상·이벤트 변수 및 AI 조치를 통해 절감한 영업 가치
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '8px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>📉 폐기 손실 절감액</span>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--color-success)' }}>+{savedLossCount.toLocaleString()}원</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '8px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>🛒 품절 방지 예상 매출</span>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#60a5fa' }}>+{preventSalesLoss.toLocaleString()}원</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '8px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>⚡ 피크타임 대기시간 감소율</span>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#fbbf24' }}>-{waitTimeReduction}%</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '8px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>💬 VOC 대응 시간 단축</span>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#a78bfa' }}>-{vocTimeReduction}%</span>
              </div>

              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center', 
                background: 'rgba(124, 58, 237, 0.08)', 
                padding: '10px 14px', 
                borderRadius: '8px',
                border: '1px solid rgba(124, 58, 237, 0.15)'
              }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>✨ 오늘 총 운영 개선 효과</span>
                <span style={{ fontSize: '0.9rem', fontWeight: 800, color: '#c084fc' }}>약 {totalBenefit.toLocaleString()}원</span>
              </div>
            </div>
          </div>

          {/* 기존 POS → AI 운영 Copilot 전환 카드 */}
          <div 
            className="glass-panel" 
            style={{ 
              padding: '22px', 
              background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.08) 0%, rgba(99, 102, 241, 0.08) 100%)',
              border: '1px solid rgba(139, 92, 246, 0.25)',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              boxShadow: '0 8px 32px 0 rgba(139, 92, 246, 0.05)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ background: '#7c3aed', padding: '6px', borderRadius: '8px', color: 'white', display: 'flex', alignItems: 'center' }}>
                <Sparkles size={16} />
              </div>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#c084fc' }}>
                기존 POS → AI 운영 Copilot 전환
              </h3>
            </div>
            
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
              단순히 과거 이력을 기록하는 수동적 POS 단계에서 탈피하여, 지능형 예측 모델 기반으로 매장의 모든 운영 의사결정을 선제적으로 지원하는 최첨단 솔루션으로 고도화되었습니다.
            </p>

            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: '1fr 1fr', 
              gap: '12px',
              background: 'rgba(0, 0, 0, 0.2)',
              padding: '14px',
              borderRadius: '10px',
              fontSize: '0.75rem'
            }}>
              {/* 기존 POS */}
              <div style={{ borderRight: '1px solid rgba(255, 255, 255, 0.08)', paddingRight: '12px' }}>
                <div style={{ color: 'var(--text-muted)', fontWeight: 600, marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#9ca3af' }}></span>
                  기존 POS (기록 중심)
                </div>
                <ul style={{ paddingLeft: '14px', margin: 0, color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <li>매출 이력 기록</li>
                  <li>기본 주문/배송 확인</li>
                  <li>수동 재고 실사 조회</li>
                </ul>
              </div>

              {/* AI Copilot */}
              <div style={{ paddingLeft: '8px' }}>
                <div style={{ color: '#a78bfa', fontWeight: 600, marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#a78bfa', animation: 'pulse-glow 2s infinite' }}></span>
                  AI 고도화 (예측/추천 중심)
                </div>
                <ul style={{ paddingLeft: '14px', margin: 0, color: 'var(--text-primary)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <li>날씨/행사 기반 <strong>수요 예측</strong></li>
                  <li>기회손실 방지 <strong>발주 추천</strong></li>
                  <li>피크타임 최적 <strong>근무인원 추천</strong></li>
                  <li>손실 방지 <strong>폐기 위험 알림</strong></li>
                  <li>리뷰 자동 응대 <strong>VOC 분석</strong></li>
                </ul>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '10px' }}>
              <span>현재 예측 모델 버전: v2.4 (학습 완료)</span>
              <span>신뢰 등급: 최상위 (AAA)</span>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
