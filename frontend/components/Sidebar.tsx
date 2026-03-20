
import React from 'react';
import {
  Brain,
  LayoutDashboard,
  Target,
  TrendingUp,
  BookOpen,
  Book,
  Settings,
  LogOut,
  Info,
  Users,
  FileText,
  Heart
} from 'lucide-react';
import { useStore } from '../store';

export const Sidebar: React.FC<{ mobile?: boolean }> = ({ mobile = false }) => {
  const { currentScreen, setScreen, openLogoutModal, theme, user, closeSidebar } = useStore();

  const isStudent = user?.role === 'student' || !user?.role; // Default to student if undefined

  const SidebarItem = ({ icon: Icon, label, screen, onClick, isDestructive }: any) => {
    const active = currentScreen === screen;
    const baseColor = isDestructive ? 'rgba(239, 68, 68, 0.7)' : theme.secondaryText;
    const hoverTextColor = isDestructive ? '#991B1B' : theme.highlight;
    const hoverBgColor = isDestructive ? 'rgba(254, 242, 242, 1)' : theme.highlight + '10';

    return (
      <div
        className={`flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition-colors`}
        style={{
          backgroundColor: active ? theme.highlight + '20' : 'transparent',
          color: active ? theme.highlight : baseColor
        }}
        onClick={() => { onClick ? onClick() : setScreen(screen); if (mobile) closeSidebar(); }}
        onMouseEnter={(e) => {
          if (!active) {
            e.currentTarget.style.backgroundColor = hoverBgColor;
            e.currentTarget.style.color = hoverTextColor;
          }
        }}
        onMouseLeave={(e) => {
          if (!active) {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = baseColor;
          }
        }}
      >
        <Icon size={20} />
        <span className="font-medium">{label}</span>
      </div>
    );
  };

  return (
    <div
      className={`${mobile ? 'w-72 max-w-[90vw] h-full' : 'w-64 hidden lg:flex sticky top-0 h-screen'} flex flex-col p-6 border-r shrink-0 z-10 transition-colors duration-500 no-print`}
      style={{
        backgroundColor: theme.sidebarBg,
        borderColor: theme.progressTrack
      }}
    >
      <div className="flex items-center gap-2 mb-10 px-2 cursor-pointer" onClick={() => setScreen(isStudent ? 'dashboard' : 'summary')}>
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shadow-md transition-colors"
          style={{ backgroundColor: theme.highlight }}
        >
          <Brain className="text-white w-6 h-6" />
        </div>
        <div className="flex flex-col">
          <span className="font-extrabold text-xl leading-none" style={{ color: theme.primaryText }}>NeuroPath</span>
          <span className="text-[10px] font-bold" style={{ color: theme.secondaryText }}>Learning Path Optimizer</span>
        </div>
      </div>

      <div className="flex flex-col gap-6 flex-1 overflow-y-auto">

        {/* VIEW FOR STUDENTS */}
        {isStudent && (
          <>
            <div>
              <div className="text-xs font-bold mb-4 px-4 uppercase tracking-wider" style={{ color: theme.secondaryText, opacity: 0.7 }}>Overview</div>
              <div className="flex flex-col gap-1">
                <SidebarItem icon={LayoutDashboard} label="Dashboard" screen="dashboard" />
                <SidebarItem icon={Target} label="Learning Path" screen="learning-path" />
                <SidebarItem icon={TrendingUp} label="Progress" screen="progress" />
                <SidebarItem icon={BookOpen} label="Insights" screen="insights" />
              </div>
            </div>

            <div>
              <div className="text-xs font-bold mb-4 px-4 uppercase tracking-wider" style={{ color: theme.secondaryText, opacity: 0.7 }}>Library</div>
              <div className="flex flex-col gap-1">
                <SidebarItem icon={Book} label="My Lessons" screen="my-lessons" />
              </div>
            </div>

            <div>
              <div className="text-xs font-bold mb-4 px-4 uppercase tracking-wider" style={{ color: theme.secondaryText, opacity: 0.7 }}>Personal</div>
              <div className="flex flex-col gap-1">
                <SidebarItem icon={Heart} label="Saved to Library" screen="saved-lessons" />
              </div>
            </div>
          </>
        )}

        {/* VIEW FOR PARENTS / TEACHERS (Read Only) */}
        {!isStudent && (
          <div>
            <div className="text-xs font-bold mb-4 px-4 uppercase tracking-wider" style={{ color: theme.secondaryText, opacity: 0.7 }}>Observer View</div>
            <div className="flex flex-col gap-1">
              <SidebarItem icon={FileText} label="Summary Report" screen="summary" />
              <SidebarItem icon={TrendingUp} label="Progress View" screen="progress" />
            </div>
          </div>
        )}

        <div>
          <div className="text-xs font-bold mb-4 px-4 uppercase tracking-wider" style={{ color: theme.secondaryText, opacity: 0.7 }}>Community</div>
          <div className="flex flex-col gap-1">
            <SidebarItem icon={Users} label="Peer Chat" screen="community" />
            <SidebarItem icon={FileText} label="Reports" screen="summary" />
            <SidebarItem icon={Info} label="About" screen="about" />
          </div>
        </div>
      </div>

      <div className="mt-auto pt-6 border-t" style={{ borderColor: theme.progressTrack }}>
        <div className="text-xs font-bold mb-4 px-4 uppercase tracking-wider" style={{ color: theme.secondaryText, opacity: 0.7 }}>Settings</div>
        <div className="flex flex-col gap-1">
          <SidebarItem icon={Settings} label="Settings" screen="settings" />
          <SidebarItem icon={LogOut} label="Logout" onClick={openLogoutModal} isDestructive={true} />
        </div>
      </div>
    </div>
  );
};
