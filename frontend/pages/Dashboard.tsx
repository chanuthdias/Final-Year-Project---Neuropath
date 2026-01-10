
import React, { useEffect, useState } from 'react';
import { useStore } from '../store';
import {
  TrendingUp,
  BookOpen,
  CheckCircle,
  Clock,
  Zap,
  ClipboardList,
  Target as TargetIcon,
  Play,
  ArrowRight,
  X,
  ChevronRight,
  CheckSquare,
  Square,
  Video,
  Sun,
  Award,
  Mail,
  CalendarCheck
} from 'lucide-react';
import { speak } from '../utils/speech';
import { DashboardLayout } from '../components/DashboardLayout';
import { Button } from '../components/UI';
import { SUBJECTS } from '../data/subjects';

const ICON_MAP: any = { Video, Zap, Sun, Award };

export const Dashboard: React.FC = () => {
  const {
    user, isTTSEnabled, theme, dashboardStats, fetchDashboardStats,
    activeCourse, setScreen, resumeCourse, updateLearningPreferences,
    achievements, triggerWeeklySummary
  } = useStore();

  const [showSubjectModal, setShowSubjectModal] = useState(false);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<number[]>([]);
  const [viewingSubjectId, setViewingSubjectId] = useState<number | null>(null);
  const [comments, setComments] = useState('');

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const toggleCategory = (id: number) => {
    setSelectedCategoryIds(prev =>
      prev.includes(id) ? prev.filter(cid => cid !== id) : [...prev, id]
    );
  };

  const handleStartPath = () => {
    const selectedNames = SUBJECTS.filter(s => selectedCategoryIds.includes(s.id)).map(s => s.name);
    updateLearningPreferences(selectedNames, comments);
    setShowSubjectModal(false);
    setScreen('my-lessons');
  };

  const viewingSubject = SUBJECTS.find(s => s.id === viewingSubjectId);

  return (
    <DashboardLayout>
      <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div onMouseEnter={() => speak(`Welcome back, ${user?.name}.`, isTTSEnabled)}>
          <h1 className="text-3xl font-bold mb-1" style={{ color: theme.primaryText }}>
            Welcome back , <span style={{ color: theme.highlight }}>{user?.name || 'Student'}</span>
          </h1>
          <p className="text-lg" style={{ color: theme.secondaryText }}>Your personalized learning dashboard.</p>
        </div>
        <Button
          variant="secondary"
          className="!rounded-full flex items-center gap-2 !py-2 !px-4 text-sm"
          onPress={triggerWeeklySummary}
        >
          <Mail className="w-4 h-4" /> Weekly Report
        </Button>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">

        {/* Daily Goal Card */}
        <div
          className="border border-white/50 rounded-2xl p-6 shadow-sm relative overflow-hidden bg-gradient-to-br from-emerald-500 to-teal-600 text-white"
        >
          <div className="relative z-10">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <CalendarCheck className="w-5 h-5 text-emerald-100" /> Daily Goal
            </h3>
            <div className="flex items-end gap-2 mb-2">
              <span className="text-4xl font-extrabold">{dashboardStats.dailyGoalCurrent}</span>
              <span className="text-xl opacity-80 mb-1">/ {dashboardStats.dailyGoalTarget}</span>
              <span className="text-sm mb-1.5 ml-1">videos watched</span>
            </div>
            <div className="w-full bg-black/20 h-2 rounded-full overflow-hidden">
              <div
                className="bg-white h-full transition-all duration-1000"
                style={{ width: `${Math.min(100, (dashboardStats.dailyGoalCurrent / dashboardStats.dailyGoalTarget) * 100)}%` }}
              ></div>
            </div>
          </div>
          <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
        </div>

        {/* Overall Progress */}
        <div
          className="border border-white/50 rounded-2xl p-6 shadow-sm flex items-center justify-between relative overflow-hidden hover:shadow-md transition-all"
          style={{ backgroundColor: theme.cardBg }}
        >
          <div>
            <div className="font-bold mb-1" style={{ color: theme.secondaryText }}>Overall Progress</div>
            <div className="text-4xl font-extrabold mb-1" style={{ color: theme.primaryText }}>{dashboardStats.overallProgress} %</div>
            <div className="text-sm font-bold" style={{ color: theme.progressBar }}>+ 2% today</div>
          </div>
          <div className="w-12 h-12 rounded-xl flex items-center justify-center shadow-sm" style={{ backgroundColor: theme.highlight + '20' }}>
            <TrendingUp className="w-6 h-6" style={{ color: theme.highlight }} />
          </div>
        </div>

        {/* Completed Tasks */}
        <div
          className="border border-white/50 rounded-2xl p-6 shadow-sm flex items-center justify-between hover:shadow-md transition-all"
          style={{ backgroundColor: theme.cardBg }}
        >
          <div>
            <div className="font-bold mb-1" style={{ color: theme.secondaryText }}>Completed Tasks</div>
            <div className="text-4xl font-extrabold mb-1" style={{ color: theme.primaryText }}>{dashboardStats.completedTasks}</div>
            <div className="text-sm font-bold" style={{ color: theme.progressBar }}>+ 3 today</div>
          </div>
          <div className="w-12 h-12 rounded-xl flex items-center justify-center shadow-sm" style={{ backgroundColor: theme.progressBar + '20' }}>
            <CheckCircle className="w-6 h-6" style={{ color: theme.progressBar }} />
          </div>
        </div>
      </div>

      {/* Badges Section */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Award className="w-5 h-5 text-amber-500" />
          <h3 className="font-bold text-lg" style={{ color: theme.primaryText }}>Achievements & Badges</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {achievements.map((badge) => {
            const Icon = ICON_MAP[badge.icon] || Award;
            return (
              <div key={badge.id} className="bg-white p-4 rounded-xl border border-gray-100 flex flex-col items-center text-center shadow-sm hover:scale-105 transition-transform">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 ${badge.unlockedAt ? 'bg-amber-100 text-amber-600' : 'bg-gray-100 text-gray-400 grayscale'}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div className="font-bold text-sm text-gray-800 leading-tight mb-1">{badge.title}</div>
                <div className="text-[10px] text-gray-400">{badge.description}</div>
              </div>
            );
          })}
        </div>
      </div>

      <hr className="mb-8" style={{ borderColor: theme.progressTrack }} />

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="rounded-xl p-6 flex flex-col justify-between h-32 relative" style={{ backgroundColor: theme.cardBg, border: `1px solid ${theme.progressTrack}` }}>
          <div className="flex justify-between items-start">
            <div className="font-bold" style={{ color: theme.secondaryText }}>Active Modules</div>
            <BookOpen className="w-5 h-5" style={{ color: theme.highlight }} />
          </div>
          <div className="text-4xl font-extrabold" style={{ color: theme.primaryText }}>{dashboardStats.activeModules}</div>
        </div>

        <div className="rounded-xl p-6 flex flex-col justify-between h-32 relative" style={{ backgroundColor: theme.cardBg, border: `1px solid ${theme.progressTrack}` }}>
          <div className="flex justify-between items-start">
            <div className="font-bold" style={{ color: theme.secondaryText }}>Streak</div>
            <ClipboardList className="w-5 h-5" style={{ color: theme.progressBar }} />
          </div>
          <div className="text-4xl font-extrabold" style={{ color: theme.primaryText }}>{dashboardStats.learningStreak} Days</div>
        </div>

        <div className="rounded-xl p-6 flex flex-col justify-between h-32 relative" style={{ backgroundColor: theme.cardBg, border: `1px solid ${theme.progressTrack}` }}>
          <div className="flex justify-between items-start">
            <div className="font-bold" style={{ color: theme.secondaryText }}>Avg. Focus</div>
            <TargetIcon className="w-5 h-5" style={{ color: theme.progressBar }} />
          </div>
          <div className="text-4xl font-extrabold" style={{ color: theme.primaryText }}>{dashboardStats.avgFocusTime} min</div>
        </div>
      </div>

      {/* Continue Learning or Start New */}
      {activeCourse ? (
        <div className="rounded-2xl p-8 border shadow-sm transition-all animate-in fade-in" style={{ backgroundColor: theme.cardBg, borderColor: theme.progressTrack }}>
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-2xl font-bold" style={{ color: theme.primaryText }}>Continue Learning</h2>
              <p className="text-sm font-medium" style={{ color: theme.secondaryText }}>Pick up where you left off</p>
            </div>
            <Button variant="outline" onPress={() => resumeCourse(activeCourse.id)} className="!py-2 !px-4 text-sm whitespace-nowrap !rounded-lg w-full md:w-auto">Resume</Button>
          </div>
          <div className="flex gap-6 items-center cursor-pointer" onClick={() => resumeCourse(activeCourse.id)}>
            <div className="w-32 h-20 rounded-xl overflow-hidden shadow-sm shrink-0">
              <img src={activeCourse.thumbnail} alt={activeCourse.title} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 flex flex-col gap-2">
              <div className="flex justify-between items-end mb-1">
                <span className="font-bold text-lg leading-tight line-clamp-1" style={{ color: theme.primaryText }}>{activeCourse.title}</span>
                <span className="text-xs font-medium" style={{ color: theme.secondaryText }}>{activeCourse.progress}% complete</span>
              </div>
              <div className="w-full h-3 rounded-full overflow-hidden" style={{ backgroundColor: theme.progressTrack }}>
                <div className="h-full rounded-full transition-all duration-1000" style={{ backgroundColor: theme.progressBar, width: `${activeCourse.progress}%` }}></div>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: theme.progressBar }}></div>
                <span className="text-xs font-bold" style={{ color: theme.secondaryText }}>In Progress</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl p-10 border shadow-md flex flex-col items-center justify-center text-center gap-6" style={{ backgroundColor: theme.cardBg, borderColor: theme.progressTrack }}>
          <div className="w-16 h-16 rounded-full flex items-center justify-center bg-blue-50"><TargetIcon className="w-8 h-8 text-[#007bff]" /></div>
          <div>
            <h2 className="text-2xl font-bold mb-2" style={{ color: theme.primaryText }}>Ready to start?</h2>
            <p className="text-gray-500 max-w-md mx-auto">Choose topics from our curated list and begin your path.</p>
          </div>
          <Button className="!px-8 !py-4 text-lg !rounded-full shadow-lg" onPress={() => setShowSubjectModal(true)}>
            Start Learning Path <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </div>
      )}

      {/* Modal logic remains same (omitted for brevity as it's large and unchanged logic) */}
      {showSubjectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white rounded-[30px] w-full max-w-5xl h-[85vh] flex flex-col shadow-2xl relative overflow-hidden">
            <div className="p-6 border-b flex justify-between items-center bg-gray-50">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Customize Your Learning Path</h2>
                <p className="text-gray-500 text-sm">Select categories to learn.</p>
              </div>
              <button onClick={() => { setShowSubjectModal(false); setSelectedCategoryIds([]); }} className="p-2 hover:bg-gray-200 rounded-full"><X className="w-6 h-6 text-gray-500" /></button>
            </div>
            <div className="flex-1 flex overflow-hidden">
              <div className="w-1/3 border-r overflow-y-auto p-4 bg-gray-50/50">
                <div className="space-y-2">
                  {SUBJECTS.map((subject) => {
                    const isSelected = selectedCategoryIds.includes(subject.id);
                    return (
                      <div key={subject.id} className={`p-4 rounded-xl cursor-pointer flex justify-between items-center border ${viewingSubjectId === subject.id ? 'bg-blue-50 border-blue-200' : 'bg-white border-gray-100'}`} onClick={() => setViewingSubjectId(subject.id)}>
                        <div className="flex items-center gap-3">
                          <div onClick={(e) => { e.stopPropagation(); toggleCategory(subject.id); }} className="cursor-pointer text-[#007bff]">
                            {isSelected ? <CheckSquare className="w-6 h-6" /> : <Square className="w-6 h-6 text-gray-300 hover:text-[#007bff]" />}
                          </div>
                          <span className={`font-bold ${isSelected ? 'text-[#007bff]' : 'text-gray-700'}`}>{subject.name}</span>
                        </div>
                        {viewingSubjectId === subject.id && <ChevronRight className="w-5 h-5 text-gray-400" />}
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="w-2/3 flex flex-col h-full bg-white">
                <div className="flex-1 p-8 overflow-y-auto">
                  {viewingSubject ? (
                    <div>
                      <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2"><BookOpen className="w-5 h-5 text-[#007bff]" /> Modules in {viewingSubject.name}</h3>
                      <div className="flex flex-wrap gap-2 mb-6">
                        {viewingSubject.modules.map((module, idx) => (<span key={idx} className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-xs font-medium">{module}</span>))}
                      </div>
                    </div>
                  ) : <div className="h-40 flex items-center justify-center text-gray-400 border-2 border-dashed border-gray-200 rounded-2xl mb-6"><p>Select a category to preview</p></div>}
                  <hr className="my-6 border-gray-100" />
                  <div>
                    <h3 className="text-lg font-bold text-gray-800 mb-2">Extra Topics</h3>
                    <textarea className="w-full h-32 p-4 border-2 border-gray-200 rounded-xl focus:border-[#007bff] outline-none resize-none" placeholder="I want to learn about..." value={comments} onChange={(e) => setComments(e.target.value)} />
                  </div>
                </div>
                <div className="p-6 border-t bg-gray-50 flex justify-between items-center">
                  <div className="text-sm font-medium text-gray-500">{selectedCategoryIds.length} categories selected</div>
                  <Button onPress={handleStartPath} isDisabled={selectedCategoryIds.length === 0} className="!px-8 !py-3 !rounded-full shadow-lg">Generate Path <ArrowRight className="ml-2 w-5 h-5" /></Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};
