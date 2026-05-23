import React, { useState } from 'react';
import { StoreCopilotProvider } from './context/StoreCopilotContext';
import { Sidebar } from './components/Sidebar';
import { TopHeader } from './components/TopHeader';
import { NotificationDrawer } from './components/NotificationDrawer';
import { Dashboard } from './pages/Dashboard';
import { DemandForecast } from './pages/DemandForecast';
import { OrderRecommendation } from './pages/OrderRecommendation';
import { StaffingRecommendation } from './pages/StaffingRecommendation';
import { WasteRiskAlert } from './pages/WasteRiskAlert';
import { VocAnalysis } from './pages/VocAnalysis';
import { AIConsult } from './pages/AIConsult';


const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

  const renderActivePage = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard setActiveTab={setActiveTab} />;
      case 'forecast':
        return <DemandForecast />;
      case 'orders':
        return <OrderRecommendation />;
      case 'staffing':
        return <StaffingRecommendation />;
      case 'waste':
        return <WasteRiskAlert />;
      case 'voc':
        return <VocAnalysis />;
      case 'consult':
        return <AIConsult />;
      default:
        return <Dashboard setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div 
      style={{ 
        display: 'flex', 
        minHeight: '100vh', 
        background: 'var(--bg-primary)',
        padding: '12px'
      }}
    >
      {/* 1. Fixed Sidebar Navigation */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* 2. Main Scrolling Content Frame */}
      <main
        style={{
          marginLeft: 'var(--sidebar-width)',
          flex: 1,
          paddingLeft: '16px',
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0 // Prevent flex children from overflowing horizontally
        }}
      >
        {/* Top bar header */}
        <TopHeader activeTab={activeTab} onOpenNotifications={() => setIsDrawerOpen(true)} />

        {/* Dynamic page container */}
        <div style={{ flex: 1, paddingBottom: '24px' }}>
          {renderActivePage()}
        </div>
      </main>

      {/* 3. Floating notifications log drawer */}
      <NotificationDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <StoreCopilotProvider>
      <AppContent />
    </StoreCopilotProvider>
  );
};

export default App;
