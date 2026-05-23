import React from 'react';
import { useStoreCopilot } from '../context/StoreCopilotContext';
import { 
  Bell, 
  Sun, 
  CloudRain, 
  Flame, 
  Sparkles, 
  CalendarDays
} from 'lucide-react';
import type { WeatherType } from '../types';

interface TopHeaderProps {
  activeTab: string;
  onOpenNotifications: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({ activeTab, onOpenNotifications }) => {
  const { weather, setWeather, notifications } = useStoreCopilot();

  const getPageTitle = (tab: string) => {
    switch (tab) {
      case 'dashboard': return '인공지능 실시간 대시보드';
      case 'forecast': return '시간대별 수요 예측 분석';
      case 'orders': return 'AI 스마트 발주 자동 추천';
      case 'staffing': return '지능형 최적 근무 스케줄러';
      case 'waste': return '폐기 위험 실시간 조기 경보';
      case 'voc': return '고객 VOC 및 감성 리뷰 분석';
      default: return 'AI 매장 운영 Copilot';
    }
  };

  const weatherOptions: { type: WeatherType; label: string; icon: React.ReactNode; color: string }[] = [
    { type: '맑음', label: '평시 맑음', icon: <Sun size={14} />, color: '#fbbf24' },
    { type: '비/눈', label: '비/눈 예보', icon: <CloudRain size={14} />, color: '#60a5fa' },
    { type: '한파/폭염', label: '한파/폭염 특보', icon: <Flame size={14} />, color: '#f87171' },
    { type: '주말 이벤트', label: '주말 대형 이벤트', icon: <Sparkles size={14} />, color: '#c084fc' },
  ];

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <header
      className="glass-panel"
      style={{
        height: 'var(--header-height)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px',
        background: 'rgba(10, 15, 30, 0.6)',
        marginBottom: '24px',
        borderRadius: '16px'
      }}
    >
      {/* Title */}
      <div style={{ flexShrink: 0 }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
          {getPageTitle(activeTab)}
        </h2>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap' }}>
          <CalendarDays size={12} />
          2026년 5월 21일 목요일 (매장 POS 연동 시뮬레이션 분석 중)
        </p>
      </div>

      {/* Right Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {/* Weather Simulator Box */}
        <div 
          className="glass-panel"
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: '4px',
            background: 'rgba(0, 0, 0, 0.25)',
            borderRadius: '10px',
            border: '1px solid rgba(255, 255, 255, 0.05)'
          }}
        >
          <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', padding: '0 10px', textTransform: 'uppercase' }}>
            시뮬레이션 조건:
          </span>
          <div style={{ display: 'flex', gap: '2px' }}>
            {weatherOptions.map(opt => {
              const isActive = weather === opt.type;
              return (
                <button
                  key={opt.type}
                  onClick={() => setWeather(opt.type)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 12px',
                    borderRadius: '8px',
                    border: 'none',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    background: isActive ? 'rgba(255, 255, 255, 0.08)' : 'transparent',
                    borderBottom: isActive ? `2px solid ${opt.color}` : '2px solid transparent',
                    color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)';
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) e.currentTarget.style.background = 'transparent';
                  }}
                >
                  <span style={{ color: isActive ? opt.color : 'var(--text-muted)' }}>{opt.icon}</span>
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Notifications Button */}
        <button
          onClick={onOpenNotifications}
          style={{
            width: '42px',
            height: '42px',
            borderRadius: '10px',
            border: '1px solid var(--border-color)',
            background: 'rgba(255, 255, 255, 0.03)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            position: 'relative',
            color: 'var(--text-primary)',
            transition: 'all 0.2s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
            e.currentTarget.style.borderColor = 'var(--border-color)';
          }}
        >
          <Bell size={18} />
          {unreadCount > 0 && (
            <span
              style={{
                position: 'absolute',
                top: '-4px',
                right: '-4px',
                backgroundColor: 'var(--color-danger)',
                color: 'white',
                fontSize: '0.65rem',
                fontWeight: 700,
                borderRadius: '10px',
                padding: '2px 6px',
                border: '2px solid var(--bg-primary)',
                boxShadow: '0 0 8px rgba(239, 68, 68, 0.5)'
              }}
            >
              {unreadCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
};
