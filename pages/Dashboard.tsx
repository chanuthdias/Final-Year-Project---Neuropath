import React from 'react';
import { useStore } from '../store';
import {
  TrendingUp,
  BookOpen,
  CheckCircle,
  Clock,
  Zap,
  ClipboardList,
  Target as TargetIcon
} from 'lucide-react';
import { speak } from '../utils/speech';
import { DashboardLayout } from '../components/DashboardLayout';

export const Dashboard: React.FC = () => {
  const { user, isTTSEnabled } = useStore();

  return (
    <DashboardLayout>
      {/* Dashboard Title */}
      <div className="mb-8" onMouseEnter={() => speak("Welcome back, Chanuth. Your personalized learning dashboard designed for optimal cognitive engagement", isTTSEnabled)}>
        <h1 className="text-3xl font-bold text-gray-900 mb-1">Welcome back , <span className="text-black">{user?.name || 'Chanuth'}</span></h1>
        <p className="text-gray-500 text-lg">Your personalized learning dashboard designed for optimal cognitive engagement</p>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">

        {/* Card 1: Overall Progress */}
        <div className="bg-[#e0e0e0] border border-white/50 rounded-2xl p-6 shadow-[inset_0_2px_4px_rgba(255,255,255,0.6),0_4px_6px_rgba(0,0,0,0.05)] flex items-center justify-between relative overflow-hidden group hover:bg-white transition-colors">
          <div>
            <div className="text-gray-600 font-bold mb-1">Overall Progress</div>
            <div className="text-4xl font-extrabold text-gray-900 mb-1">72 %</div>
            <div className="text-green-500 text-sm font-bold">+ 8%</div>
          </div>
          <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center shadow-sm">
            <TrendingUp className="text-[#007bff] w-6 h-6" />
          </div>
        </div>

        {/* Card 2: Completed Tasks */}
        <div className="bg-[#e0e0e0] border border-white/50 rounded-2xl p-6 shadow-[inset_0_2px_4px_rgba(255,255,255,0.6),0_4px_6px_rgba(0,0,0,0.05)] flex items-center justify-between hover:bg-white transition-colors">
          <div>
            <div className="text-gray-600 font-bold mb-1">Completed Tasks</div>
            <div className="text-4xl font-extrabold text-gray-900 mb-1">18</div>
            <div className="text-green-500 text-sm font-bold">+ 3 today</div>
          </div>
          <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center shadow-sm">
            <CheckCircle className="text-green-600 w-6 h-6" />
          </div>
        </div>

        {/* Card 3: Study Time */}
        <div className="bg-[#e0e0e0] border border-white/50 rounded-2xl p-6 shadow-[inset_0_2px_4px_rgba(255,255,255,0.6),0_4px_6px_rgba(0,0,0,0.05)] flex items-center justify-between hover:bg-white transition-colors">
          <div>
            <div className="text-gray-600 font-bold mb-1">Study Time Today</div>
            <div className="text-4xl font-extrabold text-gray-900 mb-1">2.5 h</div>
            <div className="text-gray-500 text-sm font-medium">45 min left</div>
          </div>
          <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center shadow-sm">
            <Clock className="text-green-600 w-6 h-6" />
          </div>
        </div>

        {/* Card 4: Focus Score */}
        <div className="bg-[#e0e0e0] border border-white/50 rounded-2xl p-6 shadow-[inset_0_2px_4px_rgba(255,255,255,0.6),0_4px_6px_rgba(0,0,0,0.05)] flex items-center justify-between hover:bg-white transition-colors">
          <div>
            <div className="text-gray-600 font-bold mb-1">Focus Score</div>
            <div className="text-4xl font-extrabold text-gray-900 mb-1">85</div>
            <div className="text-green-500 text-sm font-bold">+ 12</div>
          </div>
          <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center shadow-sm">
            <Zap className="text-yellow-600 w-6 h-6 fill-current" />
          </div>
        </div>

      </div>

      {/* Separator Line */}
      <hr className="border-gray-300 mb-8" />

      {/* Second Row of Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">

        {/* Active Modules */}
        <div className="bg-[#dbdbdb] rounded-xl p-6 flex flex-col justify-between h-32 relative">
          <div className="flex justify-between items-start">
            <div className="text-gray-700 font-bold">Active Modules</div>
            <BookOpen className="text-[#007bff] w-5 h-5" />
          </div>
          <div>
            <div className="text-4xl font-extrabold text-gray-800">4</div>
            <div className="text-xs text-gray-500 font-medium mt-1">2 completed this week</div>
          </div>
        </div>

        {/* Learning Streak */}
        <div className="bg-[#dbdbdb] rounded-xl p-6 flex flex-col justify-between h-32 relative">
          <div className="flex justify-between items-start">
            <div className="text-gray-700 font-bold">Learning Streak</div>
            <ClipboardList className="text-green-600 w-5 h-5" />
          </div>
          <div>
            <div className="text-4xl font-extrabold text-gray-800">12 Days</div>
            <div className="text-xs text-gray-500 font-medium mt-1">2 completed this week</div>
          </div>
        </div>

        {/* Avg Focus Time */}
        <div className="bg-[#dbdbdb] rounded-xl p-6 flex flex-col justify-between h-32 relative">
          <div className="flex justify-between items-start">
            <div className="text-gray-700 font-bold">Avg. Focus Time</div>
            <TargetIcon className="text-green-600 w-5 h-5" />
          </div>
          <div>
            <div className="text-4xl font-extrabold text-gray-800">28 min</div>
            <div className="text-xs text-gray-500 font-medium mt-1">2 completed this week</div>
          </div>
        </div>

      </div>

      {/* Bottom Section - Continue Learning */}
      <div className="bg-[#dcdcdc] rounded-2xl p-8 border border-white/50 shadow-sm">
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-gray-900">Continue Learning</h2>
          <p className="text-gray-500 text-sm font-medium">Pick up where you left off</p>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex justify-between items-end mb-1">
            <span className="font-bold text-gray-800 text-sm">Introduction to Data Structures</span>
            <span className="text-gray-500 text-xs font-medium">68 % complete</span>
          </div>

          <div className="w-full bg-white h-3 rounded-full overflow-hidden">
            <div className="bg-green-500 h-full rounded-full w-[68%]"></div>
          </div>

          <div className="flex items-center gap-2 mt-2">
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
            <span className="text-xs font-bold text-gray-600">On track</span>
            <span className="text-xs text-gray-500 ml-2">Est. completion : 3 days</span>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};