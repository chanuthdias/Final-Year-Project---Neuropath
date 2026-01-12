
import React from 'react';
import { Sidebar } from './Sidebar';
import { TopHeader } from './TopHeader';
import { LogoutModal } from './LogoutModal';
import { ChatWidget } from './ChatWidget';
import { FairnessWidget } from './FairnessWidget';
import { useStore } from '../store';

interface DashboardLayoutProps {
  children: React.ReactNode;
  hideHeader?: boolean;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children, hideHeader = false }) => {
  const { theme } = useStore();

  return (
    <div
      className="min-h-screen flex relative transition-colors duration-500"
      style={{ backgroundColor: theme.mainBg }}
    >
      <LogoutModal />
      <Sidebar />
      <div className="flex-1 p-4 md:p-8 overflow-y-auto h-screen relative">
        {!hideHeader && <TopHeader />}
        {children}
        <ChatWidget />
        <FairnessWidget className="lg:hidden" variant="floating" />
      </div>
    </div>
  );
};
