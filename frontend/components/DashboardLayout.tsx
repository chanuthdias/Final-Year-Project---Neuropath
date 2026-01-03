import React from 'react';
import { Sidebar } from './Sidebar';
import { TopHeader } from './TopHeader';

interface DashboardLayoutProps {
  children: React.ReactNode;
  hideHeader?: boolean;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children, hideHeader = false }) => {
  return (
    <div className="min-h-screen bg-[#e5e5e5] flex">
      <Sidebar />
      <div className="flex-1 p-4 md:p-8 overflow-y-auto h-screen">
        {!hideHeader && <TopHeader />}
        {children}
      </div>
    </div>
  );
};