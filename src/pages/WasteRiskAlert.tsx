import React from 'react';
import { useStoreCopilot } from '../context/StoreCopilotContext';
import { 
  AlertTriangle, 
  Sparkles, 
  CircleDollarSign, 
  CheckCircle, 
  Percent, 
  SendHorizontal,
  Info
} from 'lucide-react';

export const WasteRiskAlert: React.FC = () => {
  const { 
    wasteItems, 
    sendMarkdownToPos, 
    urgentWasteCount 
  } = useStoreCopilot();

  // Calculate potential financial loss
  const totalPotentialLoss = wasteItems
    .filter(item => item.status === '대기')
    .reduce((acc, curr) => acc + curr.lossValue, 0);

  const totalSavedLoss = wasteItems
    .filter(item => item.status === 'POS 전송됨')
    .reduce((acc, curr) => acc + (curr.lossValue * 0.7), 0); // Assume 70% saved

  const getRiskBadge = (score: string) => {
    switch (score) {
      case 'CRITICAL':
        return <span className="badge badge-danger" style={{ animation: 'pulse-glow 2s infinite' }}>🚨 위험: 만료 임박</span>;
      case 'HIGH':
        return <span className="badge badge-warning">⚠️ 경고: 판매 부진</span>;
      default:
        return <span className="badge badge-info">💡 정보: 관리 권장</span>;
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* 1. Finanacial Impact Overview Header */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
        
        {/* Active Alarms */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div style={{ 
            background: urgentWasteCount > 0 ? 'var(--color-danger-glow)' : 'var(--color-success-glow)', 
            padding: '12px', 
            borderRadius: '12px', 
            color: urgentWasteCount > 0 ? 'var(--color-danger)' : 'var(--color-success)' 
          }}>
            <AlertTriangle size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 500 }}>조치 시급 폐기 위험 품목</span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', margin: '4px 0' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: urgentWasteCount > 0 ? 'var(--color-danger)' : 'var(--color-success)' }}>
                {urgentWasteCount}
              </h3>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>건</span>
            </div>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
              {urgentWasteCount > 0 ? '🚨 만료 12시간 이내 빠른 폐기 위험 조치 적용 요망' : '✨ 신선 자재 폐기 위협 요소 제로'}
            </span>
          </div>
        </div>

        {/* Potential Loss Amount */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div style={{ background: 'var(--color-warning-glow)', padding: '12px', borderRadius: '12px', color: '#fbbf24' }}>
            <CircleDollarSign size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 500 }}>방치 시 예상 손실가액</span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', margin: '4px 0' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fbbf24' }}>
                {totalPotentialLoss.toLocaleString()}
              </h3>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>원</span>
            </div>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
              미판매 소멸 시 전액 점주 영업비용 손실 처리
            </span>
          </div>
        </div>

        {/* AI Action savings */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div style={{ background: 'var(--color-primary-glow)', padding: '12px', borderRadius: '12px', color: '#c084fc' }}>
            <Percent size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 500 }}>AI 조치 완료 손실 예방</span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', margin: '4px 0' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary)' }}>
                {totalSavedLoss.toLocaleString()}
              </h3>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>원</span>
            </div>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
              폐기 위험 조치 POS 연동을 통한 손실 예방액
            </span>
          </div>
        </div>

      </div>

      {/* 2. Main Waste Grid */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sparkles size={18} color="#a78bfa" />
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>폐기 손실 최소화 추천 모듈</h3>
          <span className="badge badge-purple" style={{ fontSize: '0.65rem' }}>실시간 POS 연계</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '20px' }}>
          {wasteItems.map(item => {
            const isSent = item.status === 'POS 전송됨';
            return (
              <div 
                key={item.id} 
                className="glass-panel"
                style={{ 
                  padding: '20px',
                  border: isSent ? '1px solid rgba(16, 185, 129, 0.2)' : '1px solid var(--border-color)',
                  opacity: isSent ? 0.75 : 1,
                  background: isSent ? 'rgba(16, 22, 42, 0.4)' : 'var(--bg-card)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                {/* Glow bar */}
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '4px',
                  background: isSent 
                    ? 'linear-gradient(90deg, #10b981, #34d399)' 
                    : item.riskScore === 'CRITICAL' 
                    ? 'linear-gradient(90deg, #ef4444, #f87171)' 
                    : 'linear-gradient(90deg, #f59e0b, #fbbf24)'
                }} />

                {/* Card header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>{item.name}</h4>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', display: 'block', marginTop: '2px' }}>
                      잔여 소비 기간: <strong style={{ color: item.expiryHoursLeft <= 6 ? '#f87171' : 'var(--text-primary)' }}>{item.expiryHoursLeft}시간</strong> (현재고 {item.currentStock}개)
                    </span>
                  </div>
                  <div>{getRiskBadge(item.riskScore)}</div>
                </div>

                {/* Price section */}
                <div 
                  style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    background: 'rgba(0,0,0,0.15)', 
                    padding: '10px 14px', 
                    borderRadius: '8px',
                    fontSize: '0.8rem'
                  }}
                >
                  <span style={{ color: 'var(--text-secondary)' }}>소비자 정상가: {item.price.toLocaleString()}원</span>
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    총 위험가액: <strong style={{ color: isSent ? 'var(--text-secondary)' : '#f87171' }}>{item.lossValue.toLocaleString()}원</strong>
                  </span>
                </div>

                {/* AI Advice */}
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                    💡 <strong>AI 대응 가이드:</strong> {item.recommendation}
                  </p>
                </div>

                {/* Action button */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '4px' }}>
                  {isSent ? (
                    <div 
                      className="badge badge-success"
                      style={{ 
                        padding: '8px 14px', 
                        fontSize: '0.75rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      <CheckCircle size={14} />
                      POS 반영 완료
                    </div>
                  ) : (
                    <button
                      onClick={() => sendMarkdownToPos(item.id)}
                      className="btn-primary"
                      style={{
                        padding: '8px 16px',
                        fontSize: '0.75rem',
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        boxShadow: 'none'
                      }}
                    >
                      <SendHorizontal size={14} />
                      POS 운영 정책 반영
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Operational Tech Info */}
      <div 
        className="glass-panel" 
        style={{ 
          padding: '20px', 
          background: 'rgba(139, 92, 246, 0.02)',
          border: '1px solid rgba(139, 92, 246, 0.1)',
          display: 'flex', 
          alignItems: 'center', 
          gap: '16px' 
        }}
      >
        <Info size={24} color="#a78bfa" style={{ flexShrink: 0 }} />
        <div>
          <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            Dynamic Markdown (동적 가치 절하 및 자동 폐기 위험 조치)
          </h4>
          <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', lineHeight: 1.4, marginTop: '2px' }}>
            본 모듈은 유통기한/소비기한이 지나 단순 폐기 처분되던 기존 점포 손실 방식을 획기적으로 개선합니다. AI가 예상 미판매 수량을 상시 트래킹하여, 적기 할인 비율(20%~50%)을 동적으로 산출하고, 클릭 즉시 실물 계산대 POS 연동 및 매장 내 효율적 재고 소진 정책을 자동 반영하여 폐기 손실을 최소화하고 재고 회전율을 최대로 개선합니다.
          </p>
        </div>
      </div>

    </div>
  );
};
