
import React from 'react';
import { Search, Bell, Flame } from 'lucide-react';
import { useStore } from '../store';
import { FocusTimer } from './FocusTimer';

export const TopHeader: React.FC = () => {
  const { user, dashboardStats } = useStore();
  const date = new Date();
  const timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  const dateStr = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  return (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
      {/* Search Bar */}
      <div className="bg-white rounded-full flex items-center px-4 py-3 shadow-sm w-full md:w-1/3 border border-gray-100">
        <Search className="text-gray-400 w-5 h-5 mr-3" />
        <input
          type="text"
          placeholder="Search your course here...."
          className="bg-transparent outline-none w-full text-gray-600 placeholder-gray-400"
        />
      </div>

      {/* Center - Focus Timer */}
      <div className="hidden lg:block">
        <FocusTimer />
      </div>

      {/* Right Header Actions */}
      <div className="flex items-center gap-6 self-end md:self-auto">

        {/* Daily Streak Counter */}
        <div className="flex items-center gap-1 bg-orange-50 px-3 py-1.5 rounded-full border border-orange-100" title="Current Day Streak">
          <Flame className="w-5 h-5 text-orange-500 fill-orange-500 animate-pulse" />
          <span className="font-bold text-orange-600">{dashboardStats.learningStreak}</span>
        </div>

        <div className="relative cursor-pointer">
          <Bell className="text-gray-500 w-6 h-6" />
          <div className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border border-white"></div>
        </div>

        <div className="flex flex-col items-end border-r border-gray-300 pr-6">
          <span className="text-[#007bff] font-bold text-sm">{timeStr}</span>
          <span className="text-xs text-gray-500 font-semibold">{dateStr}</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <div className="text-sm font-bold text-gray-900">{user?.name || 'User'}</div>
            <div className="text-xs text-gray-500">Student</div>
          </div>
          <img
            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name || 'User'}`}
            alt="Profile"
            className="w-10 h-10 rounded-full bg-gray-200 border border-white shadow-sm"
          />
        </div>
      </div>
    </div>
  );
};
