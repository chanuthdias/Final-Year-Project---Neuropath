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
  const { theme, isSidebarOpen, closeSidebar, accessibilitySettings } = useStore();

  const contentScale = accessibilitySettings.contentScaling !== 100
    ? accessibilitySettings.contentScaling / 100
    : undefined;

  return (
    <div
      className="min-h-screen flex flex-col lg:flex-row relative transition-colors duration-500 overflow-x-hidden"
      style={{ backgroundColor: theme.mainBg }}
    >
      <LogoutModal />
      <Sidebar />
      {isSidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={closeSidebar}></div>
          <div className="absolute left-0 top-0 h-full">
            <Sidebar mobile />
          </div>
        </div>
      )}
      <div className="flex-1 flex flex-col overflow-y-auto min-h-screen lg:h-screen relative w-full max-w-full">
        {!hideHeader && (
          <div className="shrink-0">
            <TopHeader />
          </div>
        )}
        <div
          className="flex-1 p-3 sm:p-4 md:p-6 lg:p-8 w-full max-w-full"
          style={{
            zoom: contentScale,
            transformOrigin: 'top left',
          }}
        >
          {children}
        </div>
        <ChatWidget />
        <FairnessWidget className="lg:hidden" variant="floating" />
      </div>
    </div>
  );
};