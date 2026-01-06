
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
  const { user, isTTSEnabled, theme } = useStore();

  return (
    <DashboardLayout>
      {/* Dashboard Title */}
      <div className="mb-8" onMouseEnter={() => speak("Welcome back, Chanuth. Your personalized learning dashboard designed for optimal cognitive engagement", isTTSEnabled)}>
        <h1 className="text-3xl font-bold mb-1" style={{ color: theme.primaryText }}>
          Welcome back , <span style={{ color: theme.highlight }}>{user?.name || 'Chanuth'}</span>
        </h1>
        <p className="text-lg" style={{ color: theme.secondaryText }}>Your personalized learning dashboard designed for optimal cognitive engagement</p>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">

        {/* Card 1: Overall Progress */}
        <div
          className="border border-white/50 rounded-2xl p-6 shadow-sm flex items-center justify-between relative overflow-hidden group hover:shadow-md transition-all"
          style={{ backgroundColor: theme.cardBg }}
        >
          <div>
            <div className="font-bold mb-1" style={{ color: theme.secondaryText }}>Overall Progress</div>
            <div className="text-4xl font-extrabold mb-1" style={{ color: theme.primaryText }}>72 %</div>
            <div className="text-sm font-bold" style={{ color: theme.progressBar }}>+ 8%</div>
          </div>
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center shadow-sm"
            style={{ backgroundColor: theme.highlight + '20' }}
          >
            <TrendingUp className="w-6 h-6" style={{ color: theme.highlight }} />
          </div>
        </div>

        {/* Card 2: Completed Tasks */}
        <div
          className="border border-white/50 rounded-2xl p-6 shadow-sm flex items-center justify-between hover:shadow-md transition-all"
          style={{ backgroundColor: theme.cardBg }}
        >
          <div>
            <div className="font-bold mb-1" style={{ color: theme.secondaryText }}>Completed Tasks</div>
            <div className="text-4xl font-extrabold mb-1" style={{ color: theme.primaryText }}>18</div>
            <div className="text-sm font-bold" style={{ color: theme.progressBar }}>+ 3 today</div>
          </div>
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center shadow-sm"
            style={{ backgroundColor: theme.progressBar + '20' }}
          >
            <CheckCircle className="w-6 h-6" style={{ color: theme.progressBar }} />
          </div>
        </div>

        {/* Card 3: Study Time */}
        <div
          className="border border-white/50 rounded-2xl p-6 shadow-sm flex items-center justify-between hover:shadow-md transition-all"
          style={{ backgroundColor: theme.cardBg }}
        >
          <div>
            <div className="font-bold mb-1" style={{ color: theme.secondaryText }}>Study Time Today</div>
            <div className="text-4xl font-extrabold mb-1" style={{ color: theme.primaryText }}>2.5 h</div>
            <div className="text-sm font-medium" style={{ color: theme.secondaryText }}>45 min left</div>
          </div>
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center shadow-sm"
            style={{ backgroundColor: theme.progressBar + '20' }}
          >
            <Clock className="w-6 h-6" style={{ color: theme.progressBar }} />
          </div>
        </div>

        {/* Card 4: Focus Score */}
        <div
          className="border border-white/50 rounded-2xl p-6 shadow-sm flex items-center justify-between hover:shadow-md transition-all"
          style={{ backgroundColor: theme.cardBg }}
        >
          <div>
            <div className="font-bold mb-1" style={{ color: theme.secondaryText }}>Focus Score</div>
            <div className="text-4xl font-extrabold mb-1" style={{ color: theme.primaryText }}>85</div>
            <div className="text-sm font-bold" style={{ color: theme.progressBar }}>+ 12</div>
          </div>
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center shadow-sm"
            style={{ backgroundColor: '#FCD34D30' }}
          >
            <Zap className="text-yellow-500 w-6 h-6 fill-current" />
          </div>
        </div>

      </div>

      {/* Separator Line */}
      <hr className="mb-8" style={{ borderColor: theme.progressTrack }} />

      {/* Second Row of Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">

        {/* Active Modules */}
        <div
          className="rounded-xl p-6 flex flex-col justify-between h-32 relative"
          style={{ backgroundColor: theme.cardBg, border: `1px solid ${theme.progressTrack}` }}
        >
          <div className="flex justify-between items-start">
            <div className="font-bold" style={{ color: theme.secondaryText }}>Active Modules</div>
            <BookOpen className="w-5 h-5" style={{ color: theme.highlight }} />
          </div>
          <div>
            <div className="text-4xl font-extrabold" style={{ color: theme.primaryText }}>4</div>
            <div className="text-xs font-medium mt-1" style={{ color: theme.secondaryText }}>2 completed this week</div>
          </div>
        </div>

        {/* Learning Streak */}
        <div
          className="rounded-xl p-6 flex flex-col justify-between h-32 relative"
          style={{ backgroundColor: theme.cardBg, border: `1px solid ${theme.progressTrack}` }}
        >
          <div className="flex justify-between items-start">
            <div className="font-bold" style={{ color: theme.secondaryText }}>Learning Streak</div>
            <ClipboardList className="w-5 h-5" style={{ color: theme.progressBar }} />
          </div>
          <div>
            <div className="text-4xl font-extrabold" style={{ color: theme.primaryText }}>12 Days</div>
            <div className="text-xs font-medium mt-1" style={{ color: theme.secondaryText }}>2 completed this week</div>
          </div>
        </div>

        {/* Avg Focus Time */}
        <div
          className="rounded-xl p-6 flex flex-col justify-between h-32 relative"
          style={{ backgroundColor: theme.cardBg, border: `1px solid ${theme.progressTrack}` }}
        >
          <div className="flex justify-between items-start">
            <div className="font-bold" style={{ color: theme.secondaryText }}>Avg. Focus Time</div>
            <TargetIcon className="w-5 h-5" style={{ color: theme.progressBar }} />
          </div>
          <div>
            <div className="text-4xl font-extrabold" style={{ color: theme.primaryText }}>28 min</div>
            <div className="text-xs font-medium mt-1" style={{ color: theme.secondaryText }}>2 completed this week</div>
          </div>
        </div>

      </div>

      {/* Bottom Section - Continue Learning */}
      <div
        className="rounded-2xl p-8 border shadow-sm"
        style={{ backgroundColor: theme.cardBg, borderColor: theme.progressTrack }}
      >
        <div className="mb-4">
          <h2 className="text-2xl font-bold" style={{ color: theme.primaryText }}>Continue Learning</h2>
          <p className="text-sm font-medium" style={{ color: theme.secondaryText }}>Pick up where you left off</p>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex justify-between items-end mb-1">
            <span className="font-bold text-sm" style={{ color: theme.primaryText }}>Introduction to Data Structures</span>
            <span className="text-xs font-medium" style={{ color: theme.secondaryText }}>68 % complete</span>
          </div>

          <div className="w-full h-3 rounded-full overflow-hidden" style={{ backgroundColor: theme.progressTrack }}>
            <div
              className="h-full rounded-full w-[68%] transition-all duration-1000"
              style={{ backgroundColor: theme.progressBar }}
            ></div>
          </div>

          <div className="flex items-center gap-2 mt-2">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: theme.progressBar }}></div>
            <span className="text-xs font-bold" style={{ color: theme.secondaryText }}>On track</span>
            <span className="text-xs ml-2" style={{ color: theme.secondaryText }}>Est. completion : 3 days</span>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};
