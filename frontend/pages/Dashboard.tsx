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
  CalendarCheck,
  HelpCircle,
  Moon,
  Sunrise,
  Sunset,
  Sparkles
} from 'lucide-react';
import { speak } from '../utils/speech';
import { DashboardLayout } from '../components/DashboardLayout';
import { Button } from '../components/UI';
import { SUBJECTS } from '../data/subjects';
import { OnboardingTour } from '../components/OnboardingTour';
import { AccessibilityBadge } from '../components/AccessibilityBadge';
import { WeeklyInsightModal } from '../components/WeeklyInsightModal';

const ICON_MAP: any = { Video, Zap, Sun, Award };

export const Dashboard: React.FC = () => {
  const {
    user, isTTSEnabled, theme, dashboardStats, fetchDashboardStats,
    activeCourse, setScreen, resumeCourse, updateLearningPreferences, generateLearningPathFromPreferences,
    achievements, triggerWeeklySummary, mood, optimalStudyTime,
    toggleInsightModal
  } = useStore();

  const [showSubjectModal, setShowSubjectModal] = useState(false);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<number[]>([]);
  const [viewingSubjectId, setViewingSubjectId] = useState<number | null>(null);
  const [comments, setComments] = useState('');

  useEffect(() => {
    fetchDashboardStats();
    if (localStorage.getItem('neuroPath_openPathGenerator') === 'true') {
      setShowSubjectModal(true);
      localStorage.removeItem('neuroPath_openPathGenerator');
    }
  }, []);

  const toggleCategory = (id: number) => {
    setSelectedCategoryIds(prev =>
      prev.includes(id) ? prev.filter(cid => cid !== id) : [...prev, id]
    );
  };

  const handleStartPath = async () => {
    const selectedNames = SUBJECTS.filter(s => selectedCategoryIds.includes(s.id)).map(s => s.name);
    updateLearningPreferences(selectedNames, comments);
    setShowSubjectModal(false);
    await generateLearningPathFromPreferences(selectedNames, comments);
  };

  const viewingSubject = SUBJECTS.find(s => s.id === viewingSubjectId);
  const moodMessage = mood && mood !== 'Skipped' ? `We hope your day gets even better!` : `Your personalized learning dashboard.`;

  // Rhythm Icon Logic
  const RhythmIcon = optimalStudyTime === 'Morning' ? Sunrise : optimalStudyTime === 'Evening' ? Sunset : optimalStudyTime === 'Night' ? Moon : Sun;

  return (
    <DashboardLayout>
      <OnboardingTour />
      <WeeklyInsightModal />

      <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div onMouseEnter={() => speak(`Welcome back, ${user?.name}.`, isTTSEnabled)}>
          <h1 className="text-3xl font-bold mb-1" style={{ color: theme.primaryText }}>
            Welcome back , <span style={{ color: theme.highlight }}>{user?.name || 'Student'}</span>
          </h1>
          <p className="text-lg flex items-center gap-2" style={{ color: theme.secondaryText }}>
            {mood && mood !== 'Skipped' && <span className="bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded-full font-bold">Feeling {mood}</span>}
            {moodMessage}
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            onPress={toggleInsightModal}
            className="!rounded-full flex items-center gap-2 !py-2 !px-4 text-sm !bg-purple-600 hover:!bg-purple-700 !text-white shadow-lg shadow-purple-500/30"
          >
            <Sparkles className="w-4 h-4" /> Learning Insight
          </Button>
          <Button
            variant="secondary"
            className="!rounded-full flex items-center gap-2 !py-2 !px-4 text-sm"
            onPress={triggerWeeklySummary}
          >
            <Mail className="w-4 h-4" /> Weekly Report
          </Button>
        </div>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">

        {/* Daily Goal Card */}
        <div
          className="col-span-1 md:col-span-2 lg:col-span-2 border border-white/50 rounded-2xl p-6 shadow-sm relative overflow-hidden text-white"
          style={{ background: `linear-gradient(135deg, ${theme.highlight}, ${theme.highlight}cc)` }}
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

        {/* Learning Rhythm (New) */}
        <div
          className="border border-white/50 rounded-2xl p-6 shadow-sm flex flex-col justify-between relative overflow-hidden hover:shadow-md transition-all"
          style={{ backgroundColor: theme.cardBg }}
        >
          <div>
            <div className="font-bold mb-2 flex items-center gap-2" style={{ color: theme.secondaryText }}>
              <Clock className="w-4 h-4" /> Optimal Time
            </div>
            <div className="text-2xl font-extrabold mb-1" style={{ color: theme.primaryText }}>{optimalStudyTime}</div>
            <div className="text-xs font-medium text-gray-400">Based on your activity</div>
          </div>
          <div className="absolute bottom-4 right-4 w-12 h-12 rounded-xl flex items-center justify-center shadow-sm" style={{ backgroundColor: theme.highlight + '20' }}>
            <RhythmIcon className="w-6 h-6" style={{ color: theme.highlight }} />
          </div>
        </div>

        {/* Completed Tasks */}
        <div
          className="border border-white/50 rounded-2xl p-6 shadow-sm flex flex-col justify-between relative overflow-hidden hover:shadow-md transition-all"
          style={{ backgroundColor: theme.cardBg }}
        >
          <div>
            <div className="font-bold mb-2" style={{ color: theme.secondaryText }}>Completed Tasks</div>
            <div className="text-4xl font-extrabold mb-1" style={{ color: theme.primaryText }}>{dashboardStats.completedTasks}</div>
            <div className="text-sm font-bold" style={{ color: theme.progressBar }}>Today's completions</div>
          </div>
          <div className="absolute bottom-4 right-4 w-12 h-12 rounded-xl flex items-center justify-center shadow-sm" style={{ backgroundColor: theme.progressBar + '20' }}>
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
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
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

      {/* Active Learning Card with Why Tooltip */}
      {activeCourse ? (
        <div className="rounded-2xl p-8 border shadow-sm transition-all animate-in fade-in relative group" style={{ backgroundColor: theme.cardBg, borderColor: theme.progressTrack }}>

          <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="group/tooltip relative">
              <HelpCircle className="w-5 h-5 text-gray-300 hover:text-blue-500 cursor-help" />
              <div className="absolute right-0 bottom-full mb-2 w-64 bg-black/80 text-white text-xs p-3 rounded-lg backdrop-blur-sm pointer-events-none opacity-0 group-hover/tooltip:opacity-100 transition-opacity z-10">
                <strong>Why this recommendation?</strong><br />
                Matches your interest in {activeCourse.title} and fits your current pacing preference.
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-2">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold" style={{ color: theme.primaryText }}>Continue Learning</h2>
              <p className="text-sm font-medium" style={{ color: theme.secondaryText }}>Pick up where you left off</p>
            </div>
            <Button variant="outline" onPress={() => resumeCourse(activeCourse.id)} className="!py-2 !px-4 text-sm whitespace-nowrap !rounded-lg">{activeCourse.progress >= 100 ? 'Start Again' : 'Start Now'}</Button>
          </div>
          <div className="flex gap-3 sm:gap-6 items-center cursor-pointer" onClick={() => resumeCourse(activeCourse.id)}>
            <div className="w-20 h-14 sm:w-32 sm:h-20 rounded-xl overflow-hidden shadow-sm shrink-0">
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
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl p-6 sm:p-10 border shadow-md flex flex-col items-center justify-center text-center gap-4 sm:gap-6" style={{ backgroundColor: theme.cardBg, borderColor: theme.progressTrack }}>
          <div className="w-16 h-16 rounded-full flex items-center justify-center bg-blue-50"><TargetIcon className="w-8 h-8 text-[#007bff]" /></div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold mb-2" style={{ color: theme.primaryText }}>Ready to start?</h2>
            <p className="text-gray-500 max-w-md mx-auto text-sm sm:text-base">Choose topics from our curated list and begin your path.</p>
          </div>
          <Button className="!px-6 sm:!px-8 !py-3 sm:!py-4 text-base sm:text-lg !rounded-full shadow-lg" onPress={() => setShowSubjectModal(true)}>
            Start Learning Path <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </div>
      )}

      {/* Footer Area with Badge */}
      <div className="mt-12 flex justify-center pb-6">
        <AccessibilityBadge />
      </div>

      {/* Modal (Unchanged) */}
      {showSubjectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white rounded-[30px] w-full max-w-5xl h-[85vh] flex flex-col shadow-2xl relative overflow-hidden">
            <div className="p-4 sm:p-6 border-b flex justify-between items-center bg-gray-50">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Customize Your Learning Path</h2>
                <p className="text-gray-500 text-sm">Select categories to learn.</p>
              </div>
              <button onClick={() => { setShowSubjectModal(false); setSelectedCategoryIds([]); }} className="p-2 hover:bg-gray-200 rounded-full"><X className="w-6 h-6 text-gray-500" /></button>
            </div>
            <div className="flex-1 flex flex-col sm:flex-row overflow-hidden">
              <div className="w-full sm:w-1/3 border-b sm:border-b-0 sm:border-r overflow-y-auto p-4 bg-gray-50/50 max-h-[40vh] sm:max-h-none">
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
              <div className="flex-1 w-full sm:w-2/3 flex flex-col h-full bg-white">
                <div className="flex-1 p-4 sm:p-8 overflow-y-auto">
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