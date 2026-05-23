import React from 'react';
import { useStoreCopilot } from '../context/StoreCopilotContext';
import { 
  MessageSquare, 
  Sparkles, 
  ThumbsUp, 
  ThumbsDown, 
  MessageCircleCode, 
  SendHorizontal, 
  Check, 
  Star,
  Info
} from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

export const VocAnalysis: React.FC = () => {
  const { reviews, sendReviewReply } = useStoreCopilot();

  // Sentiment ratio data for PieChart
  const sentimentData = [
    { name: '긍정 피드백', value: 72, color: '#10b981' },
    { name: '중립 피드백', value: 18, color: '#3b82f6' },
    { name: '부정 피드백', value: 10, color: '#ef4444' }
  ];

  // Topic frequency data for BarChart
  const keywordData = [
    { name: '풍부한 신선 재고', value: 34, type: 'pos' },
    { name: '타임 세일 만족', value: 28, type: 'pos' },
    { name: '친근한 직원 응대', value: 15, type: 'pos' },
    { name: '점심 결제 대기 길음', value: 8, type: 'neg' },
    { name: '할인 매대 라벨 혼동', value: 5, type: 'neg' }
  ];

  const getSentimentBadge = (sentiment: string) => {
    switch (sentiment) {
      case 'POSITIVE':
        return <span className="badge badge-success"><ThumbsUp size={12} style={{ marginRight: '2px' }} /> 긍정 피드백</span>;
      case 'NEGATIVE':
        return <span className="badge badge-danger"><ThumbsDown size={12} style={{ marginRight: '2px' }} /> 부정 피드백</span>;
      default:
        return <span className="badge badge-info">중립 피드백</span>;
    }
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }).map((_, i) => (
      <Star 
        key={i} 
        size={14} 
        fill={i < rating ? '#fbbf24' : 'transparent'} 
        color={i < rating ? '#fbbf24' : 'var(--text-muted)'} 
        style={{ marginRight: '2px' }}
      />
    ));
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* 1. Analysis Charts Row */}
      <div className="dashboard-grid">
        
        {/* Sentiment Analysis Pie */}
        <div className="glass-panel" style={{ gridColumn: 'span 6', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700 }}>AI 감성 분석 비율 (최근 100건)</h3>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              자연어 처리(NLP) 분류 모델 기반 고객 리뷰 종합 만족도 분포
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', height: '180px' }}>
            <div style={{ width: '55%', height: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#0c1020', 
                      borderColor: 'rgba(255, 255, 255, 0.1)', 
                      borderRadius: '8px',
                      fontSize: '0.75rem',
                      color: 'var(--text-primary)'
                    }} 
                  />
                  <Pie
                    data={sentimentData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {sentimentData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Labels legends */}
            <div style={{ width: '45%', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {sentimentData.map(entry => (
                <div key={entry.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '10px', height: '10px', borderRadius: '20%', backgroundColor: entry.color }} />
                    <span style={{ color: 'var(--text-secondary)' }}>{entry.name}</span>
                  </div>
                  <strong style={{ color: 'var(--text-primary)' }}>{entry.value}%</strong>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Hot Keywords Bar */}
        <div className="glass-panel" style={{ gridColumn: 'span 6', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700 }}>AI 키워드 가맹 영향도 지수</h3>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              고객 만족도에 유의미한 가치 변동을 일으킨 다빈도 화두 랭킹
            </p>
          </div>

          <div style={{ width: '100%', height: '180px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={keywordData} layout="vertical" margin={{ top: 5, right: 10, left: 35, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" horizontal={false} />
                <XAxis type="number" stroke="var(--text-muted)" fontSize={10} tickLine={false} />
                <YAxis type="category" dataKey="name" stroke="var(--text-secondary)" fontSize={10} tickLine={false} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#0c1020', 
                    borderColor: 'rgba(255, 255, 255, 0.1)', 
                    borderRadius: '8px',
                    fontSize: '0.75rem',
                    color: 'var(--text-primary)'
                  }} 
                />
                <Bar dataKey="value" name="언급 빈도수" radius={[0, 4, 4, 0]}>
                  {keywordData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.type === 'pos' ? 'rgba(16, 185, 129, 0.65)' : 'rgba(239, 68, 68, 0.65)'} 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* 2. Reviews Feed List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <MessageSquare size={18} color="#a78bfa" />
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>실시간 고객 VOC 분석 및 AI 답변 초안기</h3>
          <span className="badge badge-purple" style={{ fontSize: '0.65rem' }}>Gemini API 기반 답변 초안</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {reviews.map(item => {
            const isReplied = item.status === '답변 완료';
            return (
              <div 
                key={item.id} 
                className="glass-panel"
                style={{ 
                  padding: '20px',
                  border: isReplied ? '1px solid rgba(255, 255, 255, 0.05)' : '1px solid rgba(139, 92, 246, 0.2)',
                  background: isReplied ? 'rgba(16, 22, 42, 0.4)' : 'var(--bg-card)',
                  opacity: isReplied ? 0.8 : 1,
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '24px'
                }}
              >
                {/* Left Side: Original Review */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', borderRight: '1px solid rgba(255, 255, 255, 0.06)', paddingRight: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{item.customerName}</span>
                      <div style={{ display: 'flex' }}>{renderStars(item.rating)}</div>
                    </div>
                    {getSentimentBadge(item.sentiment)}
                  </div>

                  <blockquote style={{ fontSize: '0.82rem', color: 'var(--text-primary)', lineHeight: 1.5, fontStyle: 'italic', background: 'rgba(0,0,0,0.12)', padding: '12px', borderRadius: '8px' }}>
                    "{item.content}"
                  </blockquote>

                  <div>
                    <h5 style={{ fontSize: '0.72rem', color: '#c084fc', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Sparkles size={12} />
                      AI 핵심 요약 진단
                    </h5>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px', lineHeight: 1.4 }}>
                      {item.summary}
                    </p>
                  </div>
                </div>

                {/* Right Side: AI Reply draft */}
                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px' }}>
                  <div>
                    <h5 style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <MessageCircleCode size={12} />
                      AI 추천 답변 초안
                    </h5>
                    <div 
                      style={{ 
                        fontSize: '0.78rem', 
                        color: 'var(--text-secondary)', 
                        lineHeight: 1.5, 
                        background: 'rgba(255, 255, 255, 0.02)', 
                        padding: '12px', 
                        borderRadius: '8px', 
                        border: '1px solid rgba(255,255,255,0.03)',
                        marginTop: '6px',
                        maxHeight: '120px',
                        overflowY: 'auto'
                      }}
                    >
                      {item.aiSuggestedReply}
                    </div>
                  </div>

                  {/* Submit Actions */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginTop: '6px' }}>
                    {isReplied ? (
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
                        <Check size={14} />
                        답변 송신 및 반영 완료
                      </div>
                    ) : (
                      <button
                        onClick={() => sendReviewReply(item.id)}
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
                        AI 생성 답변 발송
                      </button>
                    )}
                  </div>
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
            NLU(자연어 이해) 분석 및 평판 피드백 연계 정보
          </h4>
          <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', lineHeight: 1.4, marginTop: '2px' }}>
            고객이 리뷰나 배달 앱에 작성한 비정형 코멘트 데이터를 형태소 단위로 분리 분석하여, 단순 평점(Rating)보다 풍부한 긍정/부정 감성 원인을 즉각 규명합니다. 또한 불만이 발생한 사항(예: 결제 대기 지연)은 인공지능이 감지하여 `근무 인원 추천` 및 `재고 발주 보정` 모듈과 연쇄적으로 가동 결합됩니다.
          </p>
        </div>
      </div>

    </div>
  );
};
