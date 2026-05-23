import React, { useState } from 'react';
import { useStoreCopilot } from '../context/StoreCopilotContext';
import type { OrderItem } from '../types';
import { 
  ShoppingBag, 
  Sparkles, 
  Search, 
  CheckCircle2, 
  BadgePercent,
  Check
} from 'lucide-react';


export const OrderRecommendation: React.FC = () => {
  const { 
    orderItems, 
    triggerBatchOrder, 
    singleOrder, 
    shortageItemsCount,
    weather
  } = useStoreCopilot();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [selectedItemForModal, setSelectedItemForModal] = useState<OrderItem | null>(null);

  // Filter categories
  const categories = ['전체', '유제품', '간편조리', '식음료', '식재료', '빙과류'];

  // Filter items based on search and category selection
  const filteredItems = orderItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === '전체' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const pendingItems = orderItems.filter(i => i.status !== '발주 완료');

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* 1. Header Action Control bar */}
      <div 
        className="glass-panel"
        style={{
          padding: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ 
            background: shortageItemsCount > 0 ? 'var(--color-warning-glow)' : 'var(--color-success-glow)', 
            color: shortageItemsCount > 0 ? '#fbbf24' : '#34d399',
            padding: '10px',
            borderRadius: '12px'
          }}>
            <ShoppingBag size={22} />
          </div>
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>
              {shortageItemsCount > 0 
                ? `재고 보충이 필요한 품목 ${shortageItemsCount}종 감지` 
                : '모든 자재가 충분하며 발주가 완료되었습니다.'
              }
            </h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              인공지능이 매출 속도, 리드타임 및 유통 트렌드를 결합해 제안한 실시간 최적 주문량
            </p>
          </div>
        </div>

        {pendingItems.length > 0 ? (
          <button
            onClick={triggerBatchOrder}
            className="btn-primary pulse-card"
            style={{
              padding: '12px 24px',
              fontSize: '0.85rem'
            }}
          >
            <Sparkles size={16} />
            AI 추천 수량 일괄 발주 ({pendingItems.length}건)
          </button>
        ) : (
          <div 
            className="badge badge-success"
            style={{
              padding: '10px 18px',
              fontSize: '0.82rem',
              borderRadius: '8px'
            }}
          >
            <CheckCircle2 size={16} style={{ marginRight: '4px' }} />
            금일 발주 조치 전체 완료됨
          </div>
        )}
      </div>

      {/* 2. Search & Category Filters */}
      <div 
        style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          gap: '16px',
          flexWrap: 'wrap'
        }}
      >
        {/* Search Input */}
        <div 
          className="glass-panel"
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: '4px 12px',
            background: 'rgba(0, 0, 0, 0.2)',
            borderRadius: '8px',
            width: '320px'
          }}
        >
          <Search size={16} color="var(--text-muted)" style={{ marginRight: '8px' }} />
          <input
            type="text"
            placeholder="품목명 검색..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-primary)',
              outline: 'none',
              fontSize: '0.85rem',
              width: '100%',
              padding: '6px 0'
            }}
          />
        </div>

        {/* Category Tabs */}
        <div style={{ display: 'flex', gap: '6px' }}>
          {categories.map(cat => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  border: 'none',
                  fontSize: '0.8rem',
                  fontWeight: isActive ? 600 : 500,
                  cursor: 'pointer',
                  background: isActive ? 'var(--color-primary-glow)' : 'rgba(255,255,255,0.03)',
                  color: isActive ? '#c084fc' : 'var(--text-secondary)',
                  borderBottom: isActive ? '2px solid #8b5cf6' : '2px solid transparent',
                  transition: 'all 0.2s ease'
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Main Recommendations Table */}
      <div className="glass-panel" style={{ overflowX: 'auto', padding: '8px 0' }}>
        <table className="custom-table" style={{ width: '100%', minWidth: '1000px', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th>품목 정보</th>
              <th>분류</th>
              <th>현재고</th>
              <th>하루 평균 소진</th>
              <th>AI 추천 주문량</th>
              <th>AI 신뢰도</th>
              <th>상태</th>
              <th style={{ width: '30%', minWidth: '280px' }}>추천 세부 사유 및 근거</th>
              <th style={{ textAlign: 'right' }}>조치</th>
            </tr>
          </thead>
          <tbody>
            {filteredItems.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>
                  검색된 발주 추천 목록이 없습니다.
                </td>
              </tr>
            ) : (
              filteredItems.map(item => {
                const isShortage = item.currentStock < (item.dailyAverage * 0.5);
                const isPlaced = item.status === '발주 완료';

                return (
                  <tr key={item.id} style={{ opacity: isPlaced ? 0.6 : 1 }}>
                    <td style={{ fontWeight: 600 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {item.name}
                        {isShortage && !isPlaced && (
                          <span 
                            style={{ 
                              color: 'var(--color-danger)', 
                              fontSize: '0.65rem', 
                              fontWeight: 700, 
                              background: 'rgba(239, 68, 68, 0.1)', 
                              padding: '2px 6px',
                              borderRadius: '4px',
                              border: '1px solid rgba(239, 68, 68, 0.2)'
                            }}
                          >
                            품절 위험
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-info" style={{ fontSize: '0.7rem' }}>{item.category}</span>
                    </td>
                    <td style={{ color: isShortage && !isPlaced ? 'var(--color-danger)' : 'var(--text-primary)', fontWeight: isShortage && !isPlaced ? 700 : 'normal' }}>
                      {item.currentStock}개
                    </td>
                    <td>{item.dailyAverage}개</td>
                    <td style={{ color: isPlaced ? 'var(--text-secondary)' : '#c084fc', fontWeight: 700 }}>
                      {item.recommendedOrder}개
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{ width: '48px', height: '6px', background: 'rgba(255,255,255,0.06)', borderRadius: '4px', overflow: 'hidden' }}>
                          <div style={{ width: `${item.confidence}%`, height: '100%', background: 'linear-gradient(90deg, #7c3aed, #a78bfa)' }} />
                        </div>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                          {item.confidence}%
                        </span>
                      </div>
                    </td>
                    <td>
                      {isPlaced ? (
                        <span className="badge badge-success">발주 완료</span>
                      ) : (
                        <span className="badge badge-warning">발주 대기</span>
                      )}
                    </td>
                    <td style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'flex-start' }}>
                        <span>{item.reason}</span>
                        <button
                          onClick={() => setSelectedItemForModal(item)}
                          style={{
                            background: 'rgba(124, 58, 237, 0.08)',
                            border: '1px solid rgba(124, 58, 237, 0.2)',
                            color: '#c084fc',
                            padding: '2px 8px',
                            borderRadius: '4px',
                            fontSize: '0.7rem',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            fontWeight: 600
                          }}
                        >
                          💡 AI 추천 근거 보기
                        </button>
                      </div>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {isPlaced ? (
                        <button 
                          disabled 
                          className="btn-secondary" 
                          style={{ 
                            padding: '6px 12px', 
                            fontSize: '0.75rem', 
                            borderRadius: '6px',
                            background: 'rgba(16, 185, 129, 0.1)',
                            borderColor: 'transparent',
                            color: '#34d399'
                          }}
                        >
                          <Check size={12} style={{ marginRight: '2px' }} />
                          송신 완료
                        </button>
                      ) : (
                        <button
                          onClick={() => singleOrder(item.id)}
                          className="btn-primary"
                          style={{
                            padding: '6px 14px',
                            fontSize: '0.75rem',
                            borderRadius: '6px',
                            boxShadow: 'none'
                          }}
                        >
                          승인
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* 4. POS Integration visual detail */}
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
        <BadgePercent size={24} color="#a78bfa" style={{ flexShrink: 0 }} />
        <div>
          <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            AI 연계 수령 알림 및 오토스케일링 기술 정보
          </h4>
          <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', lineHeight: 1.4, marginTop: '2px' }}>
            본 시스템은 단순히 정해진 안전재고(Min-Max)로 발주하지 않습니다. 머신러닝 엔진이 매시간 날씨·이벤트 조건 기반 시뮬레이션 데이터와 주변 행사 동향을 다각 검수하여 매일 최적 재고량을 지시합니다. 발주 승인 시 시뮬레이션 상으로 매장 물류 POS 시스템에 주문 접수되어 누수가 발생하지 않습니다.
          </p>
        </div>
      </div>

      {/* 5. AI 추천 근거 모달 */}
      {selectedItemForModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000,
          animation: 'fade-in 0.2s ease-out'
        }}>
          <div className="glass-panel" style={{
            width: '500px',
            padding: '24px',
            border: '1px solid rgba(139, 92, 246, 0.3)',
            background: 'rgba(15, 23, 42, 0.95)',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5)',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px'
          }}>
            {/* 모달 헤더 */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h4 style={{ fontSize: '1rem', fontWeight: 800, color: '#c084fc', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sparkles size={16} />
                [{selectedItemForModal.name}] AI 발주 추천 근거
              </h4>
              <button 
                onClick={() => setSelectedItemForModal(null)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '1.2rem', padding: '4px' }}
              >
                &times;
              </button>
            </div>

            {/* 모달 바디 */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.8rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '8px 12px', borderRadius: '6px' }}>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.72rem' }}>현재고 / 안전재고 임계치</span>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, marginTop: '2px', color: selectedItemForModal.currentStock < (selectedItemForModal.dailyAverage * 0.5) ? 'var(--color-danger)' : 'var(--text-primary)' }}>
                    {selectedItemForModal.currentStock}개 / {Math.round(selectedItemForModal.dailyAverage * 0.5)}개
                  </div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '8px 12px', borderRadius: '6px' }}>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.72rem' }}>일평균 소진량</span>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, marginTop: '2px' }}>
                    {selectedItemForModal.dailyAverage}개 / 일
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '8px 12px', borderRadius: '6px' }}>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.72rem' }}>AI 예상 오늘 수요</span>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, marginTop: '2px', color: '#60a5fa' }}>
                    {Math.round(selectedItemForModal.dailyAverage * (weather === '비/눈' && selectedItemForModal.name.includes('컵라면') ? 3.5 : weather === '주말 이벤트' && selectedItemForModal.category === '식음료' ? 1.8 : 1.25))}개
                  </div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '8px 12px', borderRadius: '6px' }}>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.72rem' }}>AI 모델 신뢰도</span>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, marginTop: '2px', color: '#c084fc' }}>
                    {selectedItemForModal.confidence}%
                  </div>
                </div>
              </div>

              {/* 외부 영향 요인 */}
              <div style={{ background: 'rgba(255,255,255,0.02)', padding: '10px 14px', borderRadius: '6px' }}>
                <span style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '0.72rem', marginBottom: '4px' }}>주요 외부 요인 변수</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.75rem' }}>
                  <div>기상 상태: <strong style={{ color: '#fbbf24' }}>{weather === '비/눈' ? '🌧️ 오후 강수 예보 반영 (수요 가중치 +2.5x)' : weather === '한파/폭염' ? '☀️ 극한 기온 경보 반영 (수요 가중치 +1.8x)' : '☀️ 맑음 (평시 운행)'}</strong></div>
                  <div>행사 요인: <strong>{weather === '주말 이벤트' ? '🎉 인근 주말 축제 요인 반영 (수요 가중치 +1.8x)' : '없음'}</strong></div>
                </div>
              </div>

              {/* 미조치 시 영향 */}
              <div style={{ background: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.15)', padding: '10px 12px', borderRadius: '6px', color: '#f87171' }}>
                <div style={{ fontWeight: 700, fontSize: '0.78rem' }}>⚠️ 미조치 시 예상 유실 리스크</div>
                <div style={{ fontSize: '0.72rem', marginTop: '2px', lineHeight: 1.4 }}>
                  현재 재고 임계치 도달로 인해 피크시간대 <strong>약 {Math.max(2, Math.round(selectedItemForModal.currentStock / Math.max(1, selectedItemForModal.dailyAverage / 8)))}시간 이내</strong> 품절 가능성이 높습니다.
                </div>
              </div>

              {/* 발주 효과 */}
              <div style={{ background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.15)', padding: '10px 12px', borderRadius: '6px', color: '#34d399' }}>
                <div style={{ fontWeight: 700, fontSize: '0.78rem' }}>✨ 발주 반영 예상 효과</div>
                <div style={{ fontSize: '0.72rem', marginTop: '2px', lineHeight: 1.4 }}>
                  추천량 <strong>{selectedItemForModal.recommendedOrder}개</strong> 발주 시 품절이 예방되며, <strong>약 {Math.round(selectedItemForModal.recommendedOrder * 2100).toLocaleString()}원</strong> 상당의 매출액 손실을 방지합니다.
                </div>
              </div>
            </div>

            {/* 모달 푸터 */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '12px' }}>
              <button 
                onClick={() => setSelectedItemForModal(null)}
                className="btn-secondary"
                style={{ padding: '6px 14px', fontSize: '0.75rem', borderRadius: '6px' }}
              >
                닫기
              </button>
              {selectedItemForModal.status !== '발주 완료' && (
                <button 
                  onClick={() => {
                    singleOrder(selectedItemForModal.id);
                    setSelectedItemForModal(null);
                  }}
                  className="btn-primary"
                  style={{ padding: '6px 16px', fontSize: '0.75rem', borderRadius: '6px', background: '#7c3aed', boxShadow: 'none' }}
                >
                  발주 승인
                </button>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
