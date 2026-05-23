import React from 'react';
import { 
  LayoutDashboard, 
  TrendingUp, 
  ShoppingBag, 
  Users, 
  AlertTriangle, 
  MessageSquare,
  Sparkles,
  Bot
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'dashboard', label: '대시보드', icon: LayoutDashboard },
    { id: 'forecast', label: '수요 예측', icon: TrendingUp },
    { id: 'orders', label: '발주 추천', icon: ShoppingBag },
    { id: 'staffing', label: '근무자 추천', icon: Users },
    { id: 'waste', label: '폐기 위험 경고', icon: AlertTriangle },
    { id: 'voc', label: 'VOC 분석', icon: MessageSquare },
    { id: 'consult', label: 'AI 운영 상담', icon: Bot },
  ];

  return (
    <div 
      className="glass-panel" 
      style={{
        width: 'var(--sidebar-width)',
        height: 'calc(100vh - 24px)',
        position: 'fixed',
        left: '12px',
        top: '12px',
        zIndex: 50,
        display: 'flex',
        flexDirection: 'column',
        padding: '24px 16px',
        background: 'rgba(10, 15, 30, 0.8)',
        borderRight: '1px solid var(--border-color)',
        borderRadius: '16px'
      }}
    >
      {/* Brand Logo */}
      <div 
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          marginBottom: '36px',
          paddingLeft: '8px'
        }}
      >
        <div 
          style={{
            background: 'linear-gradient(135deg, #7c3aed 0%, #6366f1 100%)',
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 15px rgba(124, 58, 237, 0.4)'
          }}
        >
          <Sparkles size={18} color="white" />
        </div>
        <div>
          <h1 style={{ fontSize: '1.15rem', fontWeight: 700, letterSpacing: '0.5px', background: 'linear-gradient(to right, #ffffff, #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Copilot
          </h1>
          <p style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 500, marginTop: '1px' }}>
            AI 매장 운영 솔루션
          </p>
        </div>
      </div>

      {/* Nav Menu */}
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
        {menuItems.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                width: '100%',
                padding: '12px 16px',
                borderRadius: '10px',
                border: 'none',
                background: isActive ? 'linear-gradient(135deg, rgba(124,58,237,0.15) 0%, rgba(99,102,241,0.05) 100%)' : 'transparent',
                borderLeft: isActive ? '3px solid #8b5cf6' : '3px solid transparent',
                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                fontWeight: isActive ? 600 : 500,
                fontSize: '0.92rem',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
                  e.currentTarget.style.color = 'var(--text-primary)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = 'var(--text-secondary)';
                }
              }}
            >
              <Icon size={18} style={{ color: isActive ? '#a78bfa' : 'var(--text-muted)' }} />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Store Brand / Info Footer */}
      <div 
        className="glass-panel"
        style={{
          padding: '12px',
          background: 'rgba(255,255,255,0.02)',
          borderRadius: '12px',
          marginTop: 'auto'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div 
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: 'var(--color-success)',
              boxShadow: '0 0 8px var(--color-success)'
            }}
          />
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            강남중앙점 POS 연동 시뮬레이션
          </span>
        </div>
        <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '4px', paddingLeft: '16px' }}>
          정상 작동 중
        </p>
      </div>
    </div>
  );
};
