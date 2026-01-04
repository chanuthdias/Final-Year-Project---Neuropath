
import React from 'react';
import { Sidebar } from './Sidebar';
import { TopHeader } from './TopHeader';
import { LogoutModal } from './LogoutModal';

interface DashboardLayoutProps {
  children: React.ReactNode;
  hideHeader?: boolean;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children, hideHeader = false }) => {
  return (
    <div className="min-h-screen bg-[#ffffff] flex relative">
      <LogoutModal />
      <Sidebar />
      <div className="flex-1 p-4 md:p-8 overflow-y-auto h-screen">
        {!hideHeader && <TopHeader />}
        {children}
      </div>
    </div>
  );
};
