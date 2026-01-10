
import React from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { TrendingUp, Award, Zap, Target, GraduationCap } from 'lucide-react';
import { useStore } from '../store';

export const Progress: React.FC = () => {
  const { theme } = useStore();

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

  return (
    <DashboardLayout>
      <div className="mb-8 animate-in slide-in-from-top fade-in duration-700">
        <h1 className="text-3xl font-bold mb-1" style={{ color: theme.primaryText }}>Your Progress</h1>
        <p className="text-lg" style={{ color: theme.secondaryText }}>Track your growth and milestones</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in slide-in-from-bottom duration-700">

        {/* Skills Development */}
        <div className="bg-white p-8 md:p-10 rounded-[40px] border border-slate-100 shadow-sm">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Skills Development</h2>
            <p className="text-slate-500 text-sm font-medium">Track your progress across key competencies</p>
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
        <div className="bg-white p-8 md:p-10 rounded-[40px] border border-slate-100 shadow-sm">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Recent Achievements</h2>
            <p className="text-slate-500 text-sm font-medium">Celebrate your learning milestones</p>
          </div>

          <div className="space-y-4">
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
