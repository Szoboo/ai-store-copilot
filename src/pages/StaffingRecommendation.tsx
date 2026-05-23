import React from 'react';
import { useStoreCopilot } from '../context/StoreCopilotContext';
import { 
  Users, 
  Sparkles, 
  CircleDollarSign, 
  UserCheck, 
  UserMinus, 
  UserPlus, 
  Info,
  Clock
} from 'lucide-react';
import { ResponsiveContainer, ComposedChart, Area, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';

export const StaffingRecommendation: React.FC = () => {
  const { 
    salesForecast, 
    staffSchedule, 
    triggerStaffOptimization, 
    isOptimized 
  } = useStoreCopilot();

  // Hourly wage in KRW
  const hourlyWage = 10500;

  // Calculate costs before and after optimization
  const currentTotalHours = staffSchedule.reduce((acc, curr) => acc + curr.scheduled, 0);
  const recommendedTotalHours = staffSchedule.reduce((acc, curr) => acc + curr.recommended, 0);
  
  const currentCost = currentTotalHours * hourlyWage;
  const optimizedCost = recommendedTotalHours * hourlyWage;
  const simulatedSavings = Math.max(0, currentCost - optimizedCost);

  // Combine forecast and staffing data for chart
  const chartData = staffSchedule.map(s => {
    const matchingForecast = salesForecast.find(f => f.time === s.time);
    return {
      time: s.time,
      customers: matchingForecast ? matchingForecast.predicted : 20,
      scheduled: s.scheduled,
      recommended: s.recommended,
      optimized: isOptimized ? s.recommended : s.scheduled
    };
  });

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* 1. Header Metrics Dashboard */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
        
        {/* Cost Savings Card */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div style={{ background: 'var(--color-success-glow)', padding: '12px', borderRadius: '12px', color: 'var(--color-success)' }}>
            <CircleDollarSign size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 500 }}>예상 일일 인건비 절감</span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', margin: '4px 0' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-success)' }}>
                {isOptimized ? simulatedSavings.toLocaleString() : '---'}
              </h3>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>원</span>
            </div>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
              {!isOptimized 
                ? `스케줄 최적화 시 일당 약 ${simulatedSavings.toLocaleString()}원 절감 가능` 
                : '스케줄이 최적화 상태로 정상 운영 중입니다.'
              }
            </span>
          </div>
        </div>

        {/* Total Working Hours */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div style={{ background: 'var(--color-primary-glow)', padding: '12px', borderRadius: '12px', color: '#c084fc' }}>
            <Clock size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 500 }}>총 근무 투입 시간 (일일)</span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', margin: '4px 0' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                {isOptimized ? recommendedTotalHours : currentTotalHours}
              </h3>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>시간</span>
            </div>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
              {isOptimized 
                ? `기존 ${currentTotalHours}시간 대비 ${currentTotalHours - recommendedTotalHours}시간 절약 적용됨` 
                : `AI 권장 수치: ${recommendedTotalHours}시간 (과다 배치 방지)`
              }
            </span>
          </div>
        </div>

        {/* Optimization status */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div style={{ 
            background: isOptimized ? 'var(--color-success-glow)' : 'var(--color-warning-glow)', 
            padding: '12px', 
            borderRadius: '12px', 
            color: isOptimized ? '#34d399' : '#fbbf24' 
          }}>
            <Users size={24} />
          </div>
          <div style={{ flex: 1 }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 500 }}>AI 배치 스케줄 매칭 현황</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '4px' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: isOptimized ? '#34d399' : '#fbbf24' }}>
                {isOptimized ? '최적 배치 가동 중' : '최적화 조치 대기'}
              </h3>
            </div>
            
            <div style={{ marginTop: '8px' }}>
              {!isOptimized ? (
                <button
                  onClick={triggerStaffOptimization}
                  className="btn-primary pulse-card"
                  style={{
                    padding: '6px 12px',
                    fontSize: '0.72rem',
                    width: '100%',
                    justifyContent: 'center',
                    borderRadius: '8px'
                  }}
                >
                  <Sparkles size={12} />
                  AI 스케줄 자동 최적화
                </button>
              ) : (
                <span className="badge badge-success" style={{ width: '100%', justifyContent: 'center', fontSize: '0.7rem' }}>
                  <UserCheck size={12} style={{ marginRight: '4px' }} />
                  실시간 연동 중
                </span>
              )}
            </div>
          </div>
        </div>

      </div>

      {/* 2. Main Content Composed Grid */}
      <div className="dashboard-grid">
        
        {/* Composed Chart */}
        <div className="glass-panel" style={{ gridColumn: 'span 7', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>내점 혼잡 분석 및 추천 인력 콤보 차트</h3>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              고객 내점 집중 비율(좌측 축, 영역)과 기존 예약 vs AI 추천 인원수(우측 축, 라인) 비교
            </p>
          </div>

          <div style={{ width: '100%', height: '310px', marginTop: '10px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 10, right: -15, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="time" stroke="var(--text-secondary)" fontSize={10} tickLine={false} />
                <YAxis yAxisId="left" stroke="var(--text-muted)" fontSize={10} tickLine={false} label={{ value: '고객수 (명)', angle: -90, position: 'insideLeft', style: { fill: 'var(--text-muted)', fontSize: 10 } }} />
                <YAxis yAxisId="right" orientation="right" stroke="#c084fc" fontSize={10} tickLine={false} domain={[0, 6]} label={{ value: '근무자수 (명)', angle: 90, position: 'insideRight', style: { fill: '#c084fc', fontSize: 10 } }} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#0c1020', 
                    borderColor: 'rgba(255, 255, 255, 0.1)', 
                    borderRadius: '10px',
                    fontSize: '0.78rem',
                    color: 'var(--text-primary)'
                  }} 
                />
                <Legend wrapperStyle={{ fontSize: '0.75rem' }} />
                <Area yAxisId="left" type="monotone" dataKey="customers" name="예측 고객 혼잡도" stroke="#6b7280" fill="rgba(107, 114, 128, 0.1)" strokeWidth={1} />
                <Line yAxisId="right" type="monotone" dataKey="scheduled" name="기존 예약 스케줄 (명)" stroke="#f59e0b" strokeWidth={2} strokeDasharray="4 4" dot={{ r: 3 }} />
                <Line yAxisId="right" type="monotone" dataKey="recommended" name="AI 추천 스케줄 (명)" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 4 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Timeline table */}
        <div className="glass-panel" style={{ gridColumn: 'span 5', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>시간대별 상세 인력 배치 현황</h3>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              과잉 근무 방지 및 대기 병목 시간대 AI 정밀 추천 목록
            </p>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', maxHeight: '310px', paddingRight: '4px' }}>
            <table className="custom-table" style={{ fontSize: '0.8rem' }}>
              <thead>
                <tr>
                  <th>시간</th>
                  <th>기존 예약</th>
                  <th>AI 추천</th>
                  <th style={{ textAlign: 'right' }}>진단/상태</th>
                </tr>
              </thead>
              <tbody>
                {staffSchedule.map((s, idx) => {
                  const diff = s.recommended - s.scheduled;
                  let statusNode = null;
                  
                  if (isOptimized) {
                    statusNode = (
                      <span className="badge badge-success" style={{ fontSize: '0.68rem', padding: '2px 6px' }}>
                        최적화 완료
                      </span>
                    );
                  } else if (diff > 0) {
                    statusNode = (
                      <span className="badge badge-danger" style={{ fontSize: '0.68rem', padding: '2px 6px' }}>
                        <UserPlus size={10} style={{ marginRight: '2px' }} />
                        인력 부족 (+{diff}명)
                      </span>
                    );
                  } else if (diff < 0) {
                    statusNode = (
                      <span className="badge badge-warning" style={{ fontSize: '0.68rem', padding: '2px 6px' }}>
                        <UserMinus size={10} style={{ marginRight: '2px' }} />
                        인력 과잉 ({diff}명)
                      </span>
                    );
                  } else {
                    statusNode = (
                      <span className="badge badge-purple" style={{ fontSize: '0.68rem', padding: '2px 6px' }}>
                        정상 배치
                      </span>
                    );
                  }

                  return (
                    <tr key={idx}>
                      <td style={{ fontWeight: 600 }}>{s.time}</td>
                      <td>{s.scheduled}명</td>
                      <td style={{ color: '#c084fc', fontWeight: 700 }}>{s.recommended}명</td>
                      <td style={{ textAlign: 'right' }}>{statusNode}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* 3. Technology explanation */}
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
            지능형 오토스케줄러의 근무 분산 기술 원리
          </h4>
          <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', lineHeight: 1.4, marginTop: '2px' }}>
            AI 근무 스케줄러는 매출 정체 요일 및 시간대의 과도한 잉여 노동 비용을 통제하고, 손님이 집중 유입되는 피크 타임(점심 결제 정체, 퇴근길 야식 구매 타임)의 직무 병목 현상을 타개하는 지능형 근무 시간 배치 배분 기술을 사용합니다. AI 자동 조정을 터치 시 알바 앱 및 근태 관리 시스템으로 최적 일정이 즉각 송출됩니다.
          </p>
        </div>
      </div>

    </div>
  );
};
