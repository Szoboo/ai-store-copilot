import React from 'react';
import { useStoreCopilot } from '../context/StoreCopilotContext';
import { 
  Sun, 
  CloudRain, 
  Flame, 
  Sparkles, 
  TrendingUp, 
  TrendingDown, 
  Info,
  AlertTriangle
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import type { WeatherType } from '../types';

export const DemandForecast: React.FC = () => {
  const { weather, setWeather, salesForecast, totalSalesToday, totalCustomersToday } = useStoreCopilot();

  const weatherCards: { type: WeatherType; label: string; desc: string; icon: React.ReactNode; color: string; activeColor: string }[] = [
    { 
      type: '맑음', 
      label: '맑음 (평시)', 
      desc: '계절적 평균 추세와 주간 패턴 기반의 안정적인 수요가 유지됩니다.', 
      icon: <Sun size={20} />, 
      color: '#fbbf24', 
      activeColor: 'rgba(251, 191, 36, 0.15)' 
    },
    { 
      type: '비/눈', 
      label: '비/눈 (강수 예보)', 
      desc: '매장 직접 내점객은 소폭 감소하나 컵라면, 즉석식품 및 배달 대행 매출이 크게 증가합니다.', 
      icon: <CloudRain size={20} />, 
      color: '#3b82f6', 
      activeColor: 'rgba(59, 130, 246, 0.15)' 
    },
    { 
      type: '한파/폭염', 
      label: '한파/폭염 특보', 
      desc: '실외 활동이 위축되어 점심/저녁 피크 시간 내점이 축소되며, 모바일 앱 연동 픽업 및 냉온 음료가 급증합니다.', 
      icon: <Flame size={20} />, 
      color: '#ef4444', 
      activeColor: 'rgba(239, 68, 68, 0.15)' 
    },
    { 
      type: '주말 이벤트', 
      label: '주말 대형 이벤트', 
      desc: '인근 대형 야외 행사 및 거주지 주말 나들이 영향으로 식음료, 간편식, 대용량 스낵 수요가 최대로 치솟습니다.', 
      icon: <Sparkles size={20} />, 
      color: '#c084fc', 
      activeColor: 'rgba(192, 132, 252, 0.15)' 
    },
  ];

  // Dynamic Influence Factors Based on Weather State
  const getInfluenceFactors = (currentWeather: WeatherType) => {
    switch (currentWeather) {
      case '비/눈':
        return [
          { name: '🌧️ 오후 3시 강수 확률 80%', impact: '+250%', isPositive: true, category: '기상 요인', desc: '컵라면, 즉석식품 및 간편식 제품군 구매 전환율 폭발적 상승 패턴 감지' },
          { name: '🛵 배달 연동 플랫폼 주문 비율', impact: '+35%', isPositive: true, category: '채널 요인', desc: '직접 방문 수령 대신 딜리버리 라이더 연동 매출로의 전환 현상 심화' },
          { name: '🚶 내점 워킹 고객 유입 지수', impact: '-15%', isPositive: false, category: '인구 요인', desc: '강우로 인한 도로 유동인구 억제로 단품 충동구매 건수 축소 우려' },
          { name: '🌂 우산/우비 카운터 긴급 배치', impact: '+400%', isPositive: true, category: '운영 요인', desc: '출구 초입 비닐우산 진열로 입구 정체 현상 완화 및 묶음 판매 유도 성공' }
        ];
      case '한파/폭염':
        return [
          { name: '☀️ 낮 최고 기온 35.5도 특보', impact: '+180%', isPositive: true, category: '기상 요인', desc: '빙과류, 탄산수, 아이스 컵음료 등 시원한 가공식품 전반의 최다 매출 시점' },
          { name: '☕ 뜨거운 커피/온음료 수요', impact: '-45%', isPositive: false, category: '상품 요인', desc: '온수 캔 가이드 및 온음료 진열 칸의 회전 속도가 극히 둔화됨' },
          { name: '🏃 실외 유동 골목 인구', impact: '-22%', isPositive: false, category: '인구 요인', desc: '오후 1시~4시 사이 골목 인구 실외 유동이 극도로 억제되는 흐름' },
          { name: '📱 모바일 간편 결제 픽업 서비스', impact: '+55%', isPositive: true, category: '서비스 요인', desc: '에어컨 냉각이 완비된 매장에 즉시 진입하여 물건을 수령해가는 사전 주문 유입 확대' }
        ];
      case '주말 이벤트':
        return [
          { name: '🎉 인근 거주지 아파트 대형 문화제', impact: '+320%', isPositive: true, category: '행사 요인', desc: '탄산음료 번들 행사 및 대용량 감자칩 스낵류, 나들이 족 돗자리 판매량 한도 도달 예측' },
          { name: '🥪 어린이 소풍 및 간편 피크닉 용품', impact: '+85%', isPositive: true, category: '인구 요인', desc: '소포장 과일 컵, 유아용 미니 김밥, 물티슈 등 나들이 세트 가맹 연쇄 구매' },
          { name: '👥 가족 단위 복합 내점 방문 비율', impact: '+60%', isPositive: true, category: '고객 요인', desc: '1인 단독 내점 대비 객단가(평균 구매액)가 약 2.4배 높게 측정되는 긍정적 효과' }
        ];
      default:
        return [
          { name: '📅 표준 목요일 주중 오피스 근무', impact: '+12%', isPositive: true, category: '요일 요인', desc: '평일 출근 및 통학 인원 기반의 아침 대기 샌드위치 안정적 소비 지속' },
          { name: '🥪 대학생 모닝구간 간편식 행사', impact: '+25%', isPositive: true, category: '마케팅', desc: '삼각김밥 + 커피 세트 모바일 쿠폰 활성화 기간에 따른 조기 매대 방출 흐름' },
          { name: '☀️ 평년 기온 유지 (22도)', impact: '보합', isPositive: true, category: '기상 요인', desc: '쾌적한 야외 도보 환경으로 1인 산책 고객 유입이 정비례하여 고르게 분배' }
        ];
    }
  };

  const currentFactors = getInfluenceFactors(weather);

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* 1. Environment Simulation Controller Section */}
      <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={18} color="var(--color-primary)" />
            AI 수요 시뮬레이션 제어판
          </h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
            날씨 및 특별 외부 요인 시나리오를 선택하여 인공지능이 매출과 고객 흐름을 어떻게 다차원적으로 재구성하는지 모니터링하세요.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginTop: '4px' }}>
          {weatherCards.map(card => {
            const isActive = weather === card.type;
            return (
              <div
                key={card.type}
                onClick={() => setWeather(card.type)}
                className="glass-panel"
                style={{
                  padding: '16px',
                  cursor: 'pointer',
                  border: isActive ? `1px solid ${card.color}` : '1px solid var(--border-color)',
                  background: isActive ? card.activeColor : 'rgba(255,255,255,0.02)',
                  boxShadow: isActive ? `0 0 15px rgba(255, 255, 255, 0.03)` : 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  if (!isActive) e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
                }}
                onMouseLeave={(e) => {
                  if (!isActive) e.currentTarget.style.borderColor = 'var(--border-color)';
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-primary)' }}>{card.label}</span>
                  <div style={{ 
                    color: card.color,
                    background: 'rgba(255, 255, 255, 0.05)',
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {card.icon}
                  </div>
                </div>
                <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                  {card.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Double Column Chart and Factors view */}
      <div className="dashboard-grid">
        
        {/* Left: Interactive Big Chart */}
        <div className="glass-panel" style={{ gridColumn: 'span 8', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>24시간 예측 내점 고객 추이 비교</h3>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              과거 표준 평균 추세와 기상/행사가 반영된 실시간 AI 예측 모델의 정합도 시각화
            </p>
          </div>

          <div style={{ width: '100%', height: '340px', marginTop: '10px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesForecast} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <defs>
                  <linearGradient id="chartPredicted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.0}/>
                  </linearGradient>
                  <linearGradient id="chartAverage" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#9ca3af" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#9ca3af" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="time" stroke="var(--text-secondary)" fontSize={11} tickLine={false} />
                <YAxis stroke="var(--text-secondary)" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#0c1020', 
                    borderColor: 'rgba(255, 255, 255, 0.1)', 
                    borderRadius: '10px',
                    fontSize: '0.8rem',
                    color: 'var(--text-primary)'
                  }} 
                />
                <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '0.8rem' }} />
                <Area 
                  type="monotone" 
                  dataKey="predicted" 
                  name="AI 실시간 분석 예측 (명)" 
                  stroke="#a78bfa" 
                  fillOpacity={1} 
                  fill="url(#chartPredicted)" 
                  strokeWidth={3} 
                />
                <Area 
                  type="monotone" 
                  dataKey="average" 
                  name="과거 4주 표준 평균 (명)" 
                  stroke="#9ca3af" 
                  fillOpacity={1} 
                  fill="url(#chartAverage)" 
                  strokeWidth={2} 
                  strokeDasharray="5 5" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div 
            style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              background: 'rgba(255,255,255,0.02)', 
              padding: '16px', 
              borderRadius: '12px',
              border: '1px solid var(--border-color)',
              fontSize: '0.8rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Info size={14} color="var(--color-primary)" />
              <span style={{ color: 'var(--text-secondary)' }}>
                예측 총 매출: <strong style={{ color: 'var(--text-primary)', fontSize: '0.85rem' }}>{totalSalesToday.toLocaleString()}원</strong> 
                (전일 대비 {weather === '주말 이벤트' ? '+75%' : weather === '비/눈' ? '+10%' : '+4%'})
              </span>
            </div>
            <span style={{ color: 'var(--text-muted)' }}>
              예측 내점 고객: <strong style={{ color: 'var(--text-primary)' }}>{totalCustomersToday}명</strong>
            </span>
          </div>
        </div>

        {/* Right: AI Influence Factors */}
        <div style={{ gridColumn: 'span 4', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>AI 외부 영향 요인 분석</h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', height: '380px', overflowY: 'auto', paddingRight: '4px' }}>
            {currentFactors.map((factor, index) => (
              <div 
                key={index} 
                className="glass-panel" 
                style={{ 
                  padding: '14px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  borderLeft: factor.isPositive 
                    ? '3px solid var(--color-success)' 
                    : '3px solid var(--color-warning)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge badge-purple" style={{ fontSize: '0.65rem' }}>
                    {factor.category}
                  </span>
                  <span 
                    style={{ 
                      fontSize: '0.85rem', 
                      fontWeight: 700, 
                      color: factor.isPositive ? 'var(--color-success)' : 'var(--color-warning)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    {factor.isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                    {factor.impact}
                  </span>
                </div>
                <h4 style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                  {factor.name}
                </h4>
                <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                  {factor.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Prompt/Tip */}
          <div className="glass-panel" style={{ padding: '14px', background: 'rgba(245, 158, 11, 0.03)', border: '1px solid rgba(245, 158, 11, 0.15)', display: 'flex', gap: '10px' }}>
            <AlertTriangle size={16} color="var(--color-warning)" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <h5 style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--color-warning)' }}>AI 실시간 가이드 적용 팁</h5>
              <p style={{ fontSize: '0.68rem', color: 'var(--text-secondary)', marginTop: '2px', lineHeight: 1.35 }}>
                영향 요인 변동성이 큰 날에는 재고 부족 및 과인력 배치를 사전에 통제할 수 있도록 `발주 추천` 및 `스케줄러` 탭에서 실시간 업데이트된 AI 조정 수치를 승인해 주세요.
              </p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
