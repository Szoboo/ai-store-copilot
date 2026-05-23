import React, { useState } from 'react';
import { useStoreCopilot } from '../context/StoreCopilotContext';
import { 
  Bot, 
  Send, 
  Sparkles, 
  CheckCircle,
  HelpCircle,
  Plus
} from 'lucide-react';

interface GeminiResponse {
  summary: string;
  priority: string;
  category: string;
  actionItems: {
    title: string;
    reason: string;
    expectedEffect: string;
  }[];
  managerMessage: string;
  confidence: number;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  aiResponse?: GeminiResponse;
}

export const AIConsult: React.FC = () => {
  const { 
    weather,
    totalSalesToday,
    totalCustomersToday,
    shortageItemsCount,
    urgentWasteCount,
    isOptimized,
    addQueueItem
  } = useStoreCopilot();

  const [inputMessage, setInputMessage] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: "안녕하세요, 점주님! AI 매장 운영 Copilot입니다. 오늘 매장 상황에 따라 발주 추천, 인력 스케줄링, 폐기 관리, 또는 리뷰 대응 등에 대해 궁금한 점을 질문해 주세요."
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [addedQueueItemIds, setAddedQueueItemIds] = useState<string[]>([]);

  const sampleQuestions = [
    "오늘 피크타임 운영 전략 알려줘",
    "폐기 위험 줄이려면 뭘 먼저 해야 해?",
    "고객 리뷰 불만을 요약하고 답변 초안 작성해줘",
    "발주 승인 우선순위 정리해줘",
    "오늘 매장 운영 브리핑 만들어줘"
  ];

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsgId = `msg-${Date.now()}`;
    const newUserMessage: ChatMessage = {
      id: userMsgId,
      sender: 'user',
      text: textToSend
    };

    setMessages(prev => [...prev, newUserMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const storeContext = {
        weather,
        totalSalesToday,
        totalCustomersToday,
        shortageItemsCount,
        urgentWasteCount,
        isOptimized,
        weatherNotes: weather === '비/눈' 
          ? '오후에 비 예보가 있어 즉석식품 및 컵라면 수요 급증이 우려됩니다.' 
          : weather === '주말 이벤트' 
          ? '인근 아파트 야외 축제 영향으로 식음료 및 간편식 유입이 평소 대비 200% 증가합니다.' 
          : '기상 평이하며 학원가 유동 인구가 정상 흐름을 보이고 있습니다.'
      };

      const response = await fetch('/api/ai-consult', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userMessage: textToSend,
          storeContext
        })
      });

      if (!response.ok) {
        throw new Error('API server response failed');
      }

      const data: GeminiResponse = await response.json();

      setMessages(prev => [...prev, {
        id: `assistant-${Date.now()}`,
        sender: 'assistant',
        text: data.managerMessage,
        aiResponse: data
      }]);

    } catch (error) {
      console.error("Consult API calling failed, running clientside fallback:", error);
      
      // Determine client-side mock fallback response based on input message
      const msg = textToSend.toLowerCase();
      let fallbackData: GeminiResponse;

      if (msg.includes('피크') || msg.includes('인력') || msg.includes('근무') || msg.includes('스케줄') || msg.includes('1')) {
        fallbackData = {
          summary: "피크타임 밀집 시간대 근무 스케줄 최적 조정 권장 (로컬 백업 가동)",
          priority: "보통",
          category: "인력",
          actionItems: [
            {
              title: "점심 피크타임(12:00 ~ 13:00) 1인 서포터 긴급 추가 배치",
              reason: "날씨 및 인근 이벤트 조건 분석 결과, 내점 고객이 평시 대비 30% 증가하여 대기 정체 예상",
              expectedEffect: "고객 평균 대기 시간 12분 단축 및 회전율 개선"
            }
          ],
          managerMessage: "점주님, 백엔드 오프라인으로 인해 로컬 AI 백업 엔진이 시뮬레이션한 피크타임 전략입니다. 오늘 피크타임 고객 밀집지수가 다소 상승할 것으로 예상됩니다. 12시에서 13시 사이에 파트타이머 스케줄을 재조정하거나 서포터를 추가 배치하면 결제 대기 병목을 효과적으로 해소하고 매출 기회를 극대화할 수 있습니다.",
          confidence: 0.94
        };
      } else if (msg.includes('폐기') || msg.includes('소모') || msg.includes('유통기한') || msg.includes('2')) {
        fallbackData = {
          summary: "유통기한 임박 신선식품 손실 최소화 조치 (로컬 백업 가동)",
          priority: "높음",
          category: "폐기",
          actionItems: [
            {
              title: "소비기한 6시간 미만 신선 제품군 POS 가격 인하 정책 반영",
              reason: "베이컨 크림 샌드위치 등 4종 상품의 폐기 리스크 가치가 25,600원으로 집계됨",
              expectedEffect: "미판매 전액 유실 방지 및 오늘 총 폐기 손실액 80% 절감 가능"
            }
          ],
          managerMessage: "점주님, 백엔드 오프라인으로 인해 로컬 AI 백업 엔진이 시뮬레이션한 폐기 전략입니다. 현재 유통기한이 임박한 즉석식품 및 신선식품들이 방치될 경우 25,600원의 직접적인 폐기 손실이 발생합니다. 대시보드 내 POS 정책 반영 모듈을 통해 해당 품목들에 대해 즉시 20%~50% 타임 세일을 적용하시는 것을 권장합니다.",
          confidence: 0.97
        };
      } else if (msg.includes('리뷰') || msg.includes('voc') || msg.includes('불만') || msg.includes('답변') || msg.includes('3')) {
        fallbackData = {
          summary: "신규 VOC 감정 분석 결과 부정 피드백 자동 대응 (로컬 백업 가동)",
          priority: "높음",
          category: "VOC",
          actionItems: [
            {
              title: "김지현 고객의 삼각김밥 매대 오표기 관련 불만 사항 AI 추천 답변 즉시 등록",
              reason: "고객 감정 지수 '부정(ANGRY)' 감지. 신속한 대응이 없을 경우 단골 고객 이탈 가능성 존재",
              expectedEffect: "답변 소요 시간 90% 단축 및 매장 서비스 성실도 점수 제고"
            }
          ],
          managerMessage: "점주님, 백엔드 오프라인으로 인해 로컬 AI 백업 엔진이 시뮬레이션한 VOC 전략입니다. 최근 등록된 리뷰 중 삼각김밥 매대의 가격 정보 표기 지연과 관련된 부정적인 단골 고객의 피드백이 감지되었습니다. AI 분석 모듈이 생성한 진정성 있는 해명 답변 스크립트를 즉시 확인하고 등록하시면 서비스 불만을 빠르게 진화할 수 있습니다.",
          confidence: 0.91
        };
      } else if (msg.includes('발주') || msg.includes('재고') || msg.includes('추천') || msg.includes('4')) {
        fallbackData = {
          summary: "품절 방지를 위한 기상 특수 반영 발주 승인 권장 (로컬 백업 가동)",
          priority: "높음",
          category: "발주",
          actionItems: [
            {
              title: "신라면 큰사발 및 부침가루 AI 보충 권장량 일괄 승인",
              reason: "오후 강수 확률 90% 이상 예보에 따른 컵라면 및 부침 부재료 소비량 급증 분석",
              expectedEffect: "핵심 품목 품절 제로화 및 예상 기회손실 매출 약 185,000원 보장"
            }
          ],
          managerMessage: "점주님, 백엔드 오프라인으로 인해 로컬 AI 백업 엔진이 시뮬레이션한 발주 전략입니다. 오후에 비가 내릴 확률이 매우 높음에 따라 컵라면과 부침가루 품목의 재고 바닥 임계값에 도달할 예정입니다. AI 발주 추천 탭으로 이동하셔서 추천된 수량만큼 물류 유통 승인을 실행해 주시기 바랍니다.",
          confidence: 0.98
        };
      } else {
        fallbackData = {
          summary: "금일 기상 시나리오 및 매장 운영 종합 브리핑 (로컬 백업 가동)",
          priority: "보통",
          category: "종합",
          actionItems: [
            {
              title: "날씨 맞춤형 발주 추천 승인 및 폐기 정책 적시 실행",
              reason: "오후 국지성 호우 예보로 인한 식음료 수요 변화 및 퇴근길 내점 패턴 변동 예측",
              expectedEffect: "기회손실 방지 및 폐기 위험 액수 최소화 통합 달성"
            },
            {
              title: "피크타임(18:00 ~ 20:00) 퇴근 인파 대비 매대 정비",
              reason: "강우 시 배달 주문 상승에 따른 포장대 및 동선 확보 필요",
              expectedEffect: "혼잡 시간대 결제 대기 지연율 15% 감소"
            }
          ],
          managerMessage: "점주님, 백엔드 오프라인으로 인해 로컬 AI 백업 엔진이 시뮬레이션한 종합 브리핑입니다. 오늘 매장은 오후 비 예보의 영향을 다소 받게 됩니다. 현재 안전 재고 상태는 양호하지만 컵라면 및 우산류의 수요가 퇴근길에 집중될 수 있습니다. 대시보드의 실행 큐를 확인하시고 폐기 정책 및 추천 발주를 순서대로 적용해 매장 운영을 최적화해 주세요.",
          confidence: 0.95
        };
      }

      setMessages(prev => [...prev, {
        id: `assistant-${Date.now()}`,
        sender: 'assistant',
        text: fallbackData.managerMessage,
        aiResponse: fallbackData
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddToQueue = (actionTitle: string, priority: string, effect: string, index: number, messageId: string) => {
    addQueueItem(actionTitle, priority, effect);
    const addedId = `${messageId}-${index}`;
    setAddedQueueItemIds(prev => [...prev, addedId]);
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px', height: 'calc(100vh - 120px)' }}>
      
      {/* 1. Header description */}
      <div 
        className="glass-panel" 
        style={{ 
          padding: '16px 20px', 
          background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.08) 0%, rgba(99, 102, 241, 0.08) 100%)',
          border: '1px solid rgba(139, 92, 246, 0.25)',
          borderRadius: '12px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ background: 'var(--color-primary-glow)', color: '#a78bfa', padding: '8px', borderRadius: '10px' }}>
            <Bot size={22} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              💬 AI 운영 상담 (Gemini Copilot)
            </h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              매장 상태(매출, 날씨, 재고, 근무자)를 복합 평가하여 최선의 조치 계획을 채팅 형태로 피드백합니다.
            </p>
          </div>
        </div>
        <span className="badge badge-purple" style={{ fontSize: '0.72rem', padding: '4px 10px' }}>
          Gemini 2.5 Flash 가동 중
        </span>
      </div>

      {/* 2. Chat history viewport */}
      <div 
        className="glass-panel"
        style={{ 
          flex: 1, 
          padding: '24px', 
          overflowY: 'auto', 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '20px',
          borderRadius: '12px',
          background: 'rgba(10, 15, 30, 0.5)'
        }}
      >
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div 
              key={msg.id} 
              style={{ 
                display: 'flex', 
                justifyContent: isUser ? 'flex-end' : 'flex-start',
                alignItems: 'gap-start',
                gap: '12px'
              }}
            >
              {!isUser && (
                <div style={{ 
                  background: 'var(--color-primary-glow)', 
                  color: '#a78bfa', 
                  width: '34px', 
                  height: '34px', 
                  borderRadius: '50%', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  flexShrink: 0,
                  marginTop: '4px'
                }}>
                  <Bot size={18} />
                </div>
              )}
              
              <div 
                style={{ 
                  maxWidth: '75%', 
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px'
                }}
              >
                {/* Chat message bubble */}
                <div 
                  style={{ 
                    padding: '14px 18px', 
                    borderRadius: isUser ? '16px 16px 4px 16px' : '16px 16px 16px 4px', 
                    background: isUser ? 'linear-gradient(135deg, #7c3aed 0%, #6366f1 100%)' : 'rgba(255, 255, 255, 0.03)',
                    border: isUser ? 'none' : '1px solid var(--border-color)',
                    color: 'var(--text-primary)',
                    fontSize: '0.88rem',
                    lineHeight: 1.5,
                    whiteSpace: 'pre-wrap',
                    boxShadow: isUser ? '0 4px 12px rgba(124, 58, 237, 0.2)' : 'none'
                  }}
                >
                  {msg.text}
                </div>

                {/* AI response breakdown (If json model returned) */}
                {msg.aiResponse && (
                  <div 
                    className="glass-panel" 
                    style={{ 
                      padding: '18px', 
                      background: 'rgba(10, 15, 30, 0.8)', 
                      border: '1px solid rgba(139, 92, 246, 0.2)',
                      borderRadius: '12px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '14px'
                    }}
                  >
                    {/* Summary row */}
                    <div style={{ display: 'flex', justifyItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '10px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Sparkles size={15} color="#c084fc" />
                        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#c084fc' }}>AI 컨설팅 요약</span>
                      </div>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <span className={`badge ${
                          msg.aiResponse.priority === '높음' || msg.aiResponse.priority === '긴급' 
                            ? 'badge-danger' 
                            : 'badge-info'
                        }`} style={{ fontSize: '0.68rem' }}>
                          우선순위: {msg.aiResponse.priority}
                        </span>
                        <span className="badge badge-purple" style={{ fontSize: '0.68rem' }}>
                          분류: {msg.aiResponse.category}
                        </span>
                      </div>
                    </div>

                    <p style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.4 }}>
                      {msg.aiResponse.summary}
                    </p>

                    {/* Action Items List */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '4px' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>📋 권장 조치 사항</span>
                      {msg.aiResponse.actionItems.map((action, idx) => {
                        const itemKey = `${msg.id}-${idx}`;
                        const isAdded = addedQueueItemIds.includes(itemKey);
                        return (
                          <div 
                            key={idx}
                            style={{ 
                              background: 'rgba(255,255,255,0.02)', 
                              padding: '12px 14px', 
                              borderRadius: '8px', 
                              border: '1px solid var(--border-color)',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: '12px'
                            }}
                          >
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
                              <h5 style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                                {action.title}
                              </h5>
                              <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                                💡 {action.reason}
                              </p>
                              <span style={{ fontSize: '0.7rem', color: '#a78bfa', fontWeight: 500 }}>
                                🎯 효과: {action.expectedEffect}
                              </span>
                            </div>
                            <button
                              onClick={() => handleAddToQueue(action.title, msg.aiResponse!.priority, action.expectedEffect, idx, msg.id)}
                              disabled={isAdded}
                              className={isAdded ? "btn-secondary" : "btn-primary"}
                              style={{ 
                                padding: '6px 12px', 
                                fontSize: '0.72rem', 
                                borderRadius: '6px', 
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: '4px',
                                flexShrink: 0,
                                boxShadow: 'none'
                              }}
                            >
                              {isAdded ? (
                                <>
                                  <CheckCircle size={12} />
                                  추가됨
                                </>
                              ) : (
                                <>
                                  <Plus size={12} />
                                  큐에 추가
                                </>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    {/* Confidence percentage */}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', fontSize: '0.68rem', color: 'var(--text-muted)', borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: '8px' }}>
                      <span>AI 권장 신뢰도: {Math.round(msg.aiResponse.confidence * 100)}%</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Loading state indicator */}
        {isLoading && (
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div style={{ 
              background: 'var(--color-primary-glow)', 
              color: '#a78bfa', 
              width: '34px', 
              height: '34px', 
              borderRadius: '50%', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <Bot size={18} />
            </div>
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--border-color)', padding: '10px 18px', borderRadius: '16px 16px 16px 4px' }}>
              <span className="animate-pulse" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Gemini가 대시보드 상태 분석 중...</span>
            </div>
          </div>
        )}
      </div>

      {/* 3. Input & Sample Suggestions Box */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        
        {/* Sample questions suggestions */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', marginRight: '4px' }}>
            <HelpCircle size={13} />
            추천 질문:
          </span>
          {sampleQuestions.map((q, idx) => (
            <button
              key={idx}
              onClick={() => setInputMessage(q)}
              style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid var(--border-color)',
                borderRadius: '20px',
                padding: '4px 12px',
                fontSize: '0.72rem',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#8b5cf6';
                e.currentTarget.style.color = 'var(--text-primary)';
                e.currentTarget.style.background = 'rgba(124, 58, 237, 0.05)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-color)';
                e.currentTarget.style.color = 'var(--text-secondary)';
                e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
              }}
            >
              {q}
            </button>
          ))}
        </div>

        {/* Input box form */}
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(inputMessage);
          }}
          style={{ 
            display: 'flex', 
            gap: '10px' 
          }}
        >
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            disabled={isLoading}
            placeholder="예: 오늘 비 오는데 발주랑 인력 어떻게 조정해야 해?"
            style={{
              flex: 1,
              background: 'rgba(10, 15, 30, 0.8)',
              border: '1px solid var(--border-color)',
              borderRadius: '10px',
              padding: '12px 16px',
              color: 'var(--text-primary)',
              fontSize: '0.88rem',
              outline: 'none',
              transition: 'border-color 0.2s'
            }}
            onFocus={(e) => e.target.style.borderColor = '#8b5cf6'}
            onBlur={(e) => e.target.style.borderColor = 'var(--border-color)'}
          />
          <button
            type="submit"
            disabled={isLoading || !inputMessage.trim()}
            className="btn-primary"
            style={{
              padding: '0 20px',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px'
            }}
          >
            <Send size={15} />
            <span>전송</span>
          </button>
        </form>
      </div>

    </div>
  );
};
