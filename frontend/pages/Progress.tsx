import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { TrendingUp, Award, Zap, Target, GraduationCap, Clock, CheckCircle, Plus, Minus, Download, RefreshCcw } from 'lucide-react';
import { useStore } from '../store';
import { Button } from '../components/UI';
import { api } from '../utils/api';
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

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

export const Progress: React.FC = () => {
  const { theme, dashboardStats, updateFocusGoal, user, achievements } = useStore();
  const [report, setReport] = useState<any>(null);
  const [isLoadingReport, setIsLoadingReport] = useState(true);

  useEffect(() => {
    loadProgressReport();
  }, []);

  const loadProgressReport = async () => {
    setIsLoadingReport(true);
    try {
      const data = await api.getProgressReport();
      setReport(data);
    } catch (e) {
      // Fallback to local stats
      setReport(null);
    } finally {
      setIsLoadingReport(false);
    }
  };

  // Build chart data from real report or fallback
  const weeklyLabels = report?.weeklyProgress?.labels || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const weeklyData = report?.weeklyProgress?.data || [0, 0, 0, 0, 0, 0, 0];

  const chartData = {
    labels: weeklyLabels,
    datasets: [
      {
        label: 'Lessons Completed',
        data: weeklyData,
        borderColor: theme.highlight,
        backgroundColor: theme.highlight + '15',
        tension: 0.4,
        fill: true,
        pointBackgroundColor: theme.cardBg,
        pointBorderColor: theme.highlight,
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, position: 'top' as const, align: 'end' as const, labels: { usePointStyle: true, boxWidth: 8, font: { size: 11 } } },
      tooltip: { backgroundColor: '#1e293b', padding: 12, cornerRadius: 8 }
    },
    scales: {
      y: { beginAtZero: true, grid: { color: theme.progressTrack + '40' }, ticks: { font: { size: 10 }, stepSize: 1 } },
      x: { grid: { display: false }, ticks: { font: { size: 10 } } }
    }
  };

  const currentFocus = dashboardStats.focusTimeToday || 0;
  const targetFocus = dashboardStats.focusGoalMinutes || 60;
  const focusPercentage = Math.min(100, Math.round((currentFocus / targetFocus) * 100));

  // Real skill scores from report or computed from stats
  const skills = report?.skillScores && Object.keys(report.skillScores).length > 0
    ? Object.entries(report.skillScores).map(([name, score]: [string, any]) => ({
      name, score: score || 0, target: 90, color: theme.highlight
    }))
    : [
      { name: 'Consistency', score: Math.min(100, dashboardStats.learningStreak * 10), target: 90, color: theme.highlight },
      { name: 'Focus', score: focusPercentage, target: 85, color: theme.progressBar },
      { name: 'Completion Rate', score: dashboardStats.completedTasks > 0 ? Math.min(100, Math.round(dashboardStats.completedTasks / Math.max(1, dashboardStats.activeModules) * 100)) : 0, target: 80, color: theme.icon },
    ];

  // Real achievements
  const displayAchievements = achievements.filter(a => a.unlockedAt).slice(0, 6);

  // Recommendations from report
  const recommendations = report?.recommendations || [];

  return (
    <DashboardLayout>
      <div className="mb-8 animate-in slide-in-from-top fade-in duration-700">
        <div className="flex flex-col sm:flex-row justify-between items-start gap-3 no-print">
          <div>
            <h1 className="text-3xl font-bold mb-1" style={{ color: theme.primaryText }}>Your Progress</h1>
            <p className="text-lg" style={{ color: theme.secondaryText }}>Track your growth and milestones</p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onPress={loadProgressReport} className="!rounded-full !py-2 !px-4 text-sm gap-2">
              <RefreshCcw className="w-4 h-4" /> Refresh
            </Button>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      {report?.summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Completed', value: report.summary.completedTasks, icon: CheckCircle },
            { label: 'Streak', value: `${report.summary.learningStreak} days`, icon: Zap },
            { label: 'Study Time', value: `${report.summary.totalStudyMinutes} min`, icon: Clock },
            { label: 'Focus Score', value: `${report.summary.focusScore}%`, icon: Target },
          ].map((stat, i) => (
            <div key={i} className="p-4 rounded-2xl border shadow-sm" style={{ backgroundColor: theme.cardBg, borderColor: theme.progressTrack }}>
              <div className="flex items-center gap-2 mb-2">
                <stat.icon className="w-4 h-4" style={{ color: theme.highlight }} />
                <span className="text-xs font-bold uppercase tracking-wider" style={{ color: theme.secondaryText }}>{stat.label}</span>
              </div>
              <div className="text-2xl font-extrabold" style={{ color: theme.primaryText }}>{stat.value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Daily Focus Goal Section */}
      <div className="mb-8 p-4 sm:p-6 md:p-8 rounded-[20px] sm:rounded-[30px] border shadow-sm animate-in slide-in-from-bottom duration-500" style={{ backgroundColor: theme.cardBg, borderColor: theme.progressTrack }}>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-2" style={{ color: theme.primaryText }}>
              <Target className="w-6 h-6" style={{ color: theme.highlight }} /> Daily Focus Goal
            </h2>
            <p className="text-sm mt-1" style={{ color: theme.secondaryText }}>Consistency is key. Track your active learning time.</p>
          </div>
          <div className="flex items-center gap-2 rounded-full p-1 border" style={{ backgroundColor: theme.mainBg, borderColor: theme.progressTrack }}>
            <button onClick={() => updateFocusGoal(Math.max(10, targetFocus - 10))} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white transition-colors" style={{ color: theme.secondaryText }}>
              <Minus className="w-4 h-4" />
            </button>
            <span className="font-bold min-w-[60px] text-center" style={{ color: theme.primaryText }}>{targetFocus} min</span>
            <button onClick={() => updateFocusGoal(targetFocus + 10)} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white transition-colors" style={{ color: theme.secondaryText }}>
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-8 items-center">
          <div className="flex-1 w-full">
            <div className="flex justify-between items-end mb-2">
              <span className="text-4xl font-extrabold" style={{ color: theme.highlight }}>{currentFocus} <span className="text-lg font-medium" style={{ color: theme.secondaryText }}>/ {targetFocus} min</span></span>
              <span className="font-bold px-3 py-1 rounded-full text-sm" style={{ backgroundColor: theme.highlight + '15', color: theme.highlight }}>{focusPercentage}%</span>
            </div>
            <div className="w-full h-6 rounded-full overflow-hidden relative" style={{ backgroundColor: theme.progressTrack + '40' }}>
              <div className="h-full rounded-full transition-all duration-1000 ease-out flex items-center justify-end pr-2" style={{ width: `${Math.max(2, focusPercentage)}%`, backgroundColor: theme.highlight }}>
                {focusPercentage >= 100 && <CheckCircle className="w-4 h-4 text-white animate-pulse" />}
              </div>
            </div>
          </div>

          <div className="w-full md:w-auto min-w-[200px] flex flex-col items-center justify-center p-4 rounded-2xl border" style={{ backgroundColor: theme.mainBg, borderColor: theme.progressTrack }}>
            {focusPercentage >= 100 ? (
              <>
                <div className="w-12 h-12 rounded-full flex items-center justify-center mb-2" style={{ backgroundColor: theme.progressBar + '20' }}>
                  <Award className="w-6 h-6" style={{ color: theme.progressBar }} />
                </div>
                <span className="font-bold" style={{ color: theme.progressBar }}>Goal Reached!</span>
              </>
            ) : (
              <>
                <div className="w-12 h-12 rounded-full flex items-center justify-center mb-2" style={{ backgroundColor: theme.highlight + '15' }}>
                  <Clock className="w-6 h-6" style={{ color: theme.highlight }} />
                </div>
                <span className="font-bold" style={{ color: theme.primaryText }}>{targetFocus - currentFocus} min to go</span>
                <span className="text-xs text-center" style={{ color: theme.secondaryText }}>Keep going!</span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in slide-in-from-bottom duration-700">
        {/* Weekly Progress Chart */}
        <div className="p-5 sm:p-8 md:p-10 rounded-[20px] sm:rounded-[40px] border shadow-sm flex flex-col" style={{ backgroundColor: theme.cardBg, borderColor: theme.progressTrack }}>
          <div className="mb-6">
            <h2 className="text-2xl font-bold mb-1" style={{ color: theme.primaryText }}>Weekly Activity</h2>
            <p className="text-sm font-medium" style={{ color: theme.secondaryText }}>Lessons completed each day this week</p>
          </div>
          <div className="flex-1 min-h-[300px] w-full">
            {isLoadingReport ? (
              <div className="h-full flex items-center justify-center"><RefreshCcw className="w-6 h-6 animate-spin" style={{ color: theme.highlight }} /></div>
            ) : (
              <Line data={chartData} options={chartOptions} />
            )}
          </div>
        </div>

        {/* Skills Bars */}
        <div className="p-5 sm:p-8 md:p-10 rounded-[20px] sm:rounded-[40px] border shadow-sm" style={{ backgroundColor: theme.cardBg, borderColor: theme.progressTrack }}>
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-2" style={{ color: theme.primaryText }}>Key Metrics</h2>
            <p className="text-sm font-medium" style={{ color: theme.secondaryText }}>Your current performance levels</p>
          </div>
          <div className="space-y-8">
            {skills.map((skill, i) => (
              <div key={i} className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold uppercase tracking-wider" style={{ color: theme.secondaryText }}>{skill.name}</span>
                  <span className="text-sm font-bold" style={{ color: theme.primaryText }}>{skill.score}%</span>
                </div>
                <div className="h-3 w-full rounded-full overflow-hidden" style={{ backgroundColor: theme.progressTrack + '40' }}>
                  <div className="h-full rounded-full transition-all duration-1000 ease-out" style={{ width: `${skill.score}%`, backgroundColor: skill.color }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Achievements */}
        <div className="lg:col-span-2 p-5 sm:p-8 md:p-10 rounded-[20px] sm:rounded-[40px] border shadow-sm" style={{ backgroundColor: theme.cardBg, borderColor: theme.progressTrack }}>
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-2" style={{ color: theme.primaryText }}>Achievements</h2>
            <p className="text-sm font-medium" style={{ color: theme.secondaryText }}>Your earned badges and milestones</p>
          </div>
          {displayAchievements.length === 0 ? (
            <div className="text-center py-10" style={{ color: theme.secondaryText }}>
              <Award className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No achievements yet</p>
              <p className="text-xs mt-1">Complete lessons and maintain streaks to earn badges!</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
              {displayAchievements.map((ach, i) => (
                <div key={i} className="flex items-center p-5 rounded-3xl border hover:shadow-sm transition-all duration-300 cursor-default group" style={{ borderColor: theme.progressTrack }}>
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 mr-5 transition-transform group-hover:scale-110 duration-300" style={{ backgroundColor: theme.highlight + '15', color: theme.highlight }}>
                    <Award size={24} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-lg truncate" style={{ color: theme.primaryText }}>{ach.title}</h3>
                    <p className="text-sm font-medium truncate" style={{ color: theme.secondaryText }}>{ach.description}</p>
                    {ach.unlockedAt && (
                      <p className="text-[10px] font-bold mt-1 uppercase tracking-widest" style={{ color: theme.highlight }}>
                        Unlocked {new Date(ach.unlockedAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recommendations */}
        {recommendations.length > 0 && (
          <div className="lg:col-span-2 p-8 md:p-10 rounded-[40px] border shadow-sm" style={{ backgroundColor: theme.cardBg, borderColor: theme.progressTrack }}>
            <div className="mb-6">
              <h2 className="text-2xl font-bold mb-2" style={{ color: theme.primaryText }}>Personalized Tips</h2>
              <p className="text-sm font-medium" style={{ color: theme.secondaryText }}>Based on your {user?.neuroType || 'learning'} profile</p>
            </div>
            <div className="space-y-3">
              {recommendations.map((rec: string, i: number) => (
                <div key={i} className="flex items-start gap-3 p-4 rounded-xl border" style={{ borderColor: theme.progressTrack, backgroundColor: theme.mainBg }}>
                  <div className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold text-white" style={{ backgroundColor: theme.highlight }}>{i + 1}</div>
                  <p className="text-sm" style={{ color: theme.primaryText }}>{rec}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};