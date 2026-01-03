import React from 'react';
import { 
  Brain, 
  LayoutDashboard, 
  Target, 
  TrendingUp, 
  BookOpen, 
  Book, 
  Settings, 
  LogOut
} from 'lucide-react';
import { useStore } from '../store';

export const Sidebar: React.FC = () => {
  const { currentScreen, setScreen, logout } = useStore();

  const SidebarItem = ({ icon: Icon, label, screen, onClick }: any) => {
    const active = currentScreen === screen;
    return (
      <div 
        className={`flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition-colors ${active ? 'text-[#007bff] bg-blue-50' : 'text-gray-500 hover:bg-gray-200'}`}
        onClick={() => onClick ? onClick() : setScreen(screen)}
      >
        <Icon size={20} />
        <span className="font-medium">{label}</span>
      </div>
    );
  };

  return (
    <div className="w-64 bg-[#e5e5e5] flex flex-col p-6 border-r border-gray-200/50 hidden lg:flex sticky top-0 h-screen shrink-0">
      <div className="flex items-center gap-2 mb-10 px-2 cursor-pointer" onClick={() => setScreen('dashboard')}>
          <div className="w-10 h-10 bg-[#007bff] rounded-xl flex items-center justify-center shadow-md">
            <Brain className="text-white w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-xl leading-none text-gray-800">NeuroPath</span>
            <span className="text-[10px] text-gray-500 font-bold">Learning Path Optimizer</span>
          </div>
      </div>

      <div className="flex flex-col gap-6 flex-1 overflow-y-auto">
        <div>
          <div className="text-xs font-bold text-gray-400 mb-4 px-4 uppercase tracking-wider">Overview</div>
          <div className="flex flex-col gap-1">
            <SidebarItem icon={LayoutDashboard} label="Dashboard" screen="dashboard" />
            <SidebarItem icon={Target} label="Learning Path" screen="learning-path" />
            <SidebarItem icon={TrendingUp} label="Progress" screen="progress" />
            <SidebarItem icon={BookOpen} label="Insights" screen="insights" />
          </div>
        </div>

        <div>
          <div className="text-xs font-bold text-gray-400 mb-4 px-4 uppercase tracking-wider">Library</div>
          <div className="flex flex-col gap-1">
            <SidebarItem icon={Book} label="My Lessons" screen="my-lessons" />
          </div>
        </div>
      </div>

      <div className="mt-auto pt-6 border-t border-gray-300">
          <div className="text-xs font-bold text-gray-400 mb-4 px-4 uppercase tracking-wider">Settings</div>
          <div className="flex flex-col gap-1">
            <SidebarItem icon={Settings} label="Settings" screen="settings" />
            <SidebarItem icon={LogOut} label="Logout" onClick={logout} />
          </div>
      </div>
    </div>
  );
};