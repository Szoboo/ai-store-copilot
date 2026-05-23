import React from 'react';
import { useStoreCopilot } from '../context/StoreCopilotContext';
import { X, Check, Trash2, Info, CheckCircle2, AlertTriangle, AlertCircle } from 'lucide-react';

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({ isOpen, onClose }) => {
  const { notifications, markNotificationAsRead, clearAllNotifications } = useStoreCopilot();

  if (!isOpen) return null;

  const getIcon = (type: string) => {
    switch (type) {
      case 'success': return <CheckCircle2 size={16} color="#34d399" />;
      case 'warning': return <AlertTriangle size={16} color="#fbbf24" />;
      case 'error': return <AlertCircle size={16} color="#f87171" />;
      default: return <Info size={16} color="#60a5fa" />;
    }
  };

  const getBorderColor = (type: string) => {
    switch (type) {
      case 'success': return 'rgba(52, 211, 153, 0.2)';
      case 'warning': return 'rgba(251, 191, 36, 0.2)';
      case 'error': return 'rgba(248, 113, 113, 0.2)';
      default: return 'rgba(96, 165, 250, 0.2)';
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(0, 0, 0, 0.5)',
          backdropFilter: 'blur(4px)',
          zIndex: 99,
        }}
      />

      {/* Slide Drawer */}
      <div
        className="glass-panel slide-in"
        style={{
          position: 'fixed',
          right: '12px',
          top: '12px',
          height: 'calc(100vh - 24px)',
          width: '420px',
          background: 'rgba(10, 14, 26, 0.95)',
          zIndex: 100,
          display: 'flex',
          flexDirection: 'column',
          padding: '24px',
          boxShadow: '-10px 0 30px rgba(0, 0, 0, 0.5)',
          borderRadius: '16px',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>AI 운영 경보 & 로그</h3>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              매장 이상 현상 및 조치 결과 실시간 수신
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            {notifications.length > 0 && (
              <button
                onClick={clearAllNotifications}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: '6px',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
                  e.currentTarget.style.color = 'var(--color-danger)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = 'var(--text-muted)';
                }}
                title="전체 삭제"
              >
                <Trash2 size={16} />
              </button>
            )}
            <button
              onClick={onClose}
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                border: 'none',
                color: 'var(--text-primary)',
                cursor: 'pointer',
                padding: '6px',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* List Section */}
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', paddingRight: '4px' }}>
          {notifications.length === 0 ? (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', gap: '12px' }}>
              <CheckCircle2 size={36} color="var(--text-muted)" style={{ opacity: 0.5 }} />
              <span style={{ fontSize: '0.85rem' }}>현재 미확인 AI 실시간 경보가 없습니다.</span>
            </div>
          ) : (
            notifications.map(notif => (
              <div
                key={notif.id}
                style={{
                  padding: '14px',
                  borderRadius: '12px',
                  background: notif.isRead ? 'rgba(255, 255, 255, 0.02)' : 'rgba(255, 255, 255, 0.04)',
                  border: `1px solid ${getBorderColor(notif.type)}`,
                  opacity: notif.isRead ? 0.7 : 1,
                  position: 'relative',
                  transition: 'all 0.2s ease',
                  boxShadow: notif.isRead ? 'none' : '0 4px 12px rgba(0, 0, 0, 0.15)',
                }}
              >
                {/* Unread dot */}
                {!notif.isRead && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '14px',
                      right: '14px',
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--color-primary)',
                      boxShadow: '0 0 6px var(--color-primary)',
                    }}
                  />
                )}

                <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                  <div style={{ marginTop: '2px' }}>{getIcon(notif.type)}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <h4 style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>{notif.title}</h4>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{notif.timestamp}</span>
                    </div>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '4px', lineHeight: 1.4 }}>
                      {notif.content}
                    </p>

                    {/* Action buttons */}
                    {!notif.isRead && (
                      <button
                        onClick={() => markNotificationAsRead(notif.id)}
                        style={{
                          marginTop: '10px',
                          background: 'none',
                          border: 'none',
                          color: '#a78bfa',
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        <Check size={12} />
                        확인 완료 표시
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
};
