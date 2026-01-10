
import React from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { TrendingUp, Award, Zap, Target, GraduationCap, Clock, CheckCircle, Edit2, Plus, Minus } from 'lucide-react';
import { useStore } from '../store';
import { Button } from '../components/UI';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export const Progress: React.FC = () => {
  const { theme, dashboardStats, updateFocusGoal } = useStore();

  const skills = [
    { name: 'Problem Solving', score: 75, target: 90, color: 'bg-emerald-500' },
    { name: 'Code Comprehension', score: 82, target: 85, color: 'bg-indigo-500' },
    { name: 'Algorithm Design', score: 68, target: 80, color: 'bg-amber-500' },
    { name: 'Debugging Skills', score: 54, target: 85, color: 'bg-rose-500' },
  ];

  const achievements = [
    {
      title: 'Fast Learner',
      desc: 'Completed 5 modules in one week',
      date: '2 Days Ago',
      icon: GraduationCap,
      colorClass: 'bg-blue-100 text-blue-600'
    },
    {
      title: 'Consistency Champion',
      desc: '10-day learning streak',
      date: 'Today',
      icon: Zap,
      colorClass: 'bg-indigo-100 text-indigo-600'
    },
    {
      title: 'Problem Solver',
      desc: 'Solved 50 practice problems',
      date: '1 week ago',
      icon: Target,
      colorClass: 'bg-orange-100 text-orange-600'
    },
  ];

  // Mock Data for Chart
  const chartData = {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6'],
    datasets: [
      {
        label: 'Skill Growth',
        data: [45, 52, 58, 65, 72, 80],
        borderColor: '#007bff',
        backgroundColor: 'rgba(0, 123, 255, 0.1)',
        tension: 0.4,
        fill: true,
        pointBackgroundColor: '#fff',
        pointBorderColor: '#007bff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
      {
        label: 'Class Average',
        data: [40, 45, 50, 55, 60, 65],
        borderColor: '#94a3b8',
        backgroundColor: 'transparent',
        borderDash: [5, 5],
        tension: 0.4,
        pointRadius: 0,
      }
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top' as const,
        align: 'end' as const,
        labels: {
          usePointStyle: true,
          boxWidth: 8,
          font: { size: 11 }
        }
      },
      tooltip: {
        backgroundColor: '#1e293b',
        padding: 12,
        cornerRadius: 8,
        titleFont: { weight: 'bold' as const },
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        grid: {
          color: '#f1f5f9'
        },
        ticks: {
          font: { size: 10 }
        }
      },
      x: {
        grid: {
          display: false
        },
        ticks: {
          font: { size: 10 }
        }
      }
    }
  };

  const currentFocus = dashboardStats.focusTimeToday || 0;
  const targetFocus = dashboardStats.focusGoalMinutes || 60;
  const focusPercentage = Math.min(100, Math.round((currentFocus / targetFocus) * 100));

  return (
    <DashboardLayout>
      <div className="mb-8 animate-in slide-in-from-top fade-in duration-700">
        <h1 className="text-3xl font-bold mb-1" style={{ color: theme.primaryText }}>Your Progress</h1>
        <p className="text-lg" style={{ color: theme.secondaryText }}>Track your growth and milestones</p>
      </div>

      {/* Daily Focus Goal Section */}
      <div className="mb-8 bg-white p-6 md:p-8 rounded-[30px] border border-slate-100 shadow-sm animate-in slide-in-from-bottom duration-500">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <Target className="w-6 h-6 text-[#007bff]" /> Daily Focus Goal
            </h2>
            <p className="text-slate-500 text-sm mt-1">Consistency is key. Track your active learning time.</p>
          </div>
          <div className="flex items-center gap-2 bg-slate-50 rounded-full p-1 border border-slate-200">
            <button
              onClick={() => updateFocusGoal(Math.max(10, targetFocus - 10))}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white text-slate-500 transition-colors"
              title="Decrease Goal"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="font-bold text-slate-700 min-w-[60px] text-center">{targetFocus} min</span>
            <button
              onClick={() => updateFocusGoal(targetFocus + 10)}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white text-slate-500 transition-colors"
              title="Increase Goal"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-8 items-center">
          {/* Main Progress Bar Area */}
          <div className="flex-1 w-full">
            <div className="flex justify-between items-end mb-2">
              <span className="text-4xl font-extrabold text-[#007bff]">{currentFocus} <span className="text-lg text-slate-400 font-medium">/ {targetFocus} min</span></span>
              <span className="font-bold text-slate-700 bg-blue-50 px-3 py-1 rounded-full text-sm">{focusPercentage}% Completed</span>
            </div>
            <div className="w-full h-6 bg-slate-100 rounded-full overflow-hidden relative">
              {/* Striped pattern overlay for better visual texture */}
              <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'linear-gradient(45deg,rgba(255,255,255,.15) 25%,transparent 25%,transparent 50%,rgba(255,255,255,.15) 50%,rgba(255,255,255,.15) 75%,transparent 75%,transparent)', backgroundSize: '1rem 1rem' }}></div>
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-1000 ease-out flex items-center justify-end pr-2"
                style={{ width: `${Math.max(2, focusPercentage)}%` }}
              >
                {focusPercentage >= 100 && <CheckCircle className="w-4 h-4 text-white animate-pulse" />}
              </div>
            </div>
            <div className="mt-3 flex justify-between text-xs font-semibold text-slate-400 uppercase tracking-wide">
              <span>Start</span>
              <span>Halfway</span>
              <span>Goal</span>
            </div>
          </div>

          {/* Status/Motivation */}
          <div className="w-full md:w-auto min-w-[200px] flex flex-col items-center justify-center p-4 bg-slate-50 rounded-2xl border border-slate-100">
            {focusPercentage >= 100 ? (
              <>
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-2">
                  <Award className="w-6 h-6 text-green-600" />
                </div>
                <span className="font-bold text-green-700">Goal Reached!</span>
                <span className="text-xs text-green-600 text-center">Amazing focus today.</span>
              </>
            ) : (
              <>
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-2">
                  <Clock className="w-6 h-6 text-blue-600" />
                </div>
                <span className="font-bold text-slate-700">{targetFocus - currentFocus} min to go</span>
                <span className="text-xs text-slate-500 text-center">Keep going, you got this!</span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in slide-in-from-bottom duration-700">

        {/* Skill Development Chart */}
        <div className="bg-white p-8 md:p-10 rounded-[40px] border border-slate-100 shadow-sm flex flex-col">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-900 mb-1">Skill Growth</h2>
            <p className="text-slate-500 text-sm font-medium">Your cumulative learning performance over time.</p>
          </div>
          <div className="flex-1 min-h-[300px] w-full">
            <Line data={chartData} options={chartOptions} />
          </div>
        </div>

        {/* Skills Bars */}
        <div className="bg-white p-8 md:p-10 rounded-[40px] border border-slate-100 shadow-sm">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Key Competencies</h2>
            <p className="text-slate-500 text-sm font-medium">Breakdown of your current skill levels.</p>
          </div>

          <div className="space-y-8">
            {skills.map((skill, i) => (
              <div key={i} className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold uppercase tracking-wider text-slate-500">{skill.name}</span>
                  <span className="text-sm font-bold text-slate-700">{skill.score}% / {skill.target}%</span>
                </div>
                <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div className={`h-full ${skill.color} rounded-full transition-all duration-1000 ease-out`} style={{ width: `${skill.score}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Achievements */}
        <div className="lg:col-span-2 bg-white p-8 md:p-10 rounded-[40px] border border-slate-100 shadow-sm">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Recent Achievements</h2>
            <p className="text-slate-500 text-sm font-medium">Celebrate your learning milestones</p>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {achievements.map((ach, i) => (
              <div key={i} className="flex items-center p-5 rounded-3xl border border-slate-50 hover:bg-slate-50 transition-all duration-300 cursor-default group hover:shadow-sm">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 mr-5 ${ach.colorClass} transition-transform group-hover:scale-110 duration-300`}>
                  <ach.icon size={24} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-slate-900 text-lg truncate">{ach.title}</h3>
                  <p className="text-sm text-slate-500 font-medium truncate">{ach.desc}</p>
                  <p className="text-[10px] font-bold text-indigo-400 mt-1 uppercase tracking-widest">{ach.date}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
};
