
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
  Square
} from 'lucide-react';
import { speak } from '../utils/speech';
import { DashboardLayout } from '../components/DashboardLayout';
import { Button } from '../components/UI';
import { SUBJECTS } from '../data/subjects';

export const Dashboard: React.FC = () => {
  const {
    user,
    isTTSEnabled,
    theme,
    dashboardStats,
    fetchDashboardStats,
    activeCourse,
    setScreen,
    resumeCourse,
    updateLearningPreferences
  } = useStore();

  const [showSubjectModal, setShowSubjectModal] = useState(false);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<number[]>([]);
  const [viewingSubjectId, setViewingSubjectId] = useState<number | null>(null); // For the right side preview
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
    // Convert IDs to Subject Names for the store
    const selectedNames = SUBJECTS.filter(s => selectedCategoryIds.includes(s.id)).map(s => s.name);

    updateLearningPreferences(selectedNames, comments);
    setShowSubjectModal(false);
    setScreen('my-lessons');
  };

  const viewingSubject = SUBJECTS.find(s => s.id === viewingSubjectId);

  return (
    <DashboardLayout>
      {/* Dashboard Title */}
      <div className="mb-8" onMouseEnter={() => speak(`Welcome back, ${user?.name}. Your personalized learning dashboard designed for optimal cognitive engagement`, isTTSEnabled)}>
        <h1 className="text-3xl font-bold mb-1" style={{ color: theme.primaryText }}>
          Welcome back , <span style={{ color: theme.highlight }}>{user?.name || 'Student'}</span>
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
            <div className="text-4xl font-extrabold mb-1" style={{ color: theme.primaryText }}>{dashboardStats.overallProgress} %</div>
            <div className="text-sm font-bold" style={{ color: theme.progressBar }}>+ 2% today</div>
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
            <div className="text-4xl font-extrabold mb-1" style={{ color: theme.primaryText }}>{dashboardStats.completedTasks}</div>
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
            <div className="text-4xl font-extrabold mb-1" style={{ color: theme.primaryText }}>{dashboardStats.studyTimeHours}h {dashboardStats.studyTimeMinutes}m</div>
            <div className="text-sm font-medium" style={{ color: theme.secondaryText }}>Goal: 5h</div>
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
            <div className="text-4xl font-extrabold mb-1" style={{ color: theme.primaryText }}>{dashboardStats.focusScore}</div>
            <div className="text-sm font-bold" style={{ color: theme.progressBar }}>High Engagement</div>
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
            <div className="text-4xl font-extrabold" style={{ color: theme.primaryText }}>{dashboardStats.activeModules}</div>
            <div className="text-xs font-medium mt-1" style={{ color: theme.secondaryText }}>Ongoing courses</div>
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
            <div className="text-4xl font-extrabold" style={{ color: theme.primaryText }}>{dashboardStats.learningStreak} Days</div>
            <div className="text-xs font-medium mt-1" style={{ color: theme.secondaryText }}>Keep it up!</div>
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
            <div className="text-4xl font-extrabold" style={{ color: theme.primaryText }}>{dashboardStats.avgFocusTime} min</div>
            <div className="text-xs font-medium mt-1" style={{ color: theme.secondaryText }}>Per session</div>
          </div>
        </div>
      </div>

      {/* Bottom Section - Active Course or Start New */}
      {activeCourse ? (
        <div
          className="rounded-2xl p-8 border shadow-sm transition-all animate-in fade-in"
          style={{ backgroundColor: theme.cardBg, borderColor: theme.progressTrack }}
        >
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-2xl font-bold" style={{ color: theme.primaryText }}>Continue Learning</h2>
              <p className="text-sm font-medium" style={{ color: theme.secondaryText }}>Pick up where you left off</p>
            </div>
            <Button variant="outline" onPress={() => resumeCourse(activeCourse.id)} className="!py-2 !px-4 text-sm whitespace-nowrap !rounded-lg w-full md:w-auto">
              Resume Course
            </Button>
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
                <div
                  className="h-full rounded-full transition-all duration-1000"
                  style={{ backgroundColor: theme.progressBar, width: `${activeCourse.progress}%` }}
                ></div>
              </div>

              <div className="flex items-center gap-2 mt-1">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: theme.progressBar }}></div>
                <span className="text-xs font-bold" style={{ color: theme.secondaryText }}>In Progress</span>
                <span className="text-xs ml-2" style={{ color: theme.secondaryText }}>{activeCourse.channelTitle}</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div
          className="rounded-2xl p-10 border shadow-md flex flex-col items-center justify-center text-center gap-6"
          style={{ backgroundColor: theme.cardBg, borderColor: theme.progressTrack }}
        >
          <div className="w-16 h-16 rounded-full flex items-center justify-center bg-blue-50">
            <TargetIcon className="w-8 h-8 text-[#007bff]" />
          </div>
          <div>
            <h2 className="text-2xl font-bold mb-2" style={{ color: theme.primaryText }}>Ready to start your journey?</h2>
            <p className="text-gray-500 max-w-md mx-auto">Choose topics from our curated list of 24 academic categories and begin your personalized learning path today.</p>
          </div>
          <Button
            className="!px-8 !py-4 text-lg !rounded-full shadow-lg hover:scale-105 transition-transform"
            onPress={() => setShowSubjectModal(true)}
          >
            Start Your Learning Path <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </div>
      )}

      {/* Subject Selection Modal */}
      {showSubjectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white rounded-[30px] w-full max-w-5xl h-[85vh] flex flex-col shadow-2xl relative overflow-hidden">

            {/* Header */}
            <div className="p-6 border-b flex justify-between items-center bg-gray-50">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Customize Your Learning Path</h2>
                <p className="text-gray-500 text-sm">Select multiple categories and tell us what you want to learn.</p>
              </div>
              <button
                onClick={() => { setShowSubjectModal(false); setSelectedCategoryIds([]); setComments(''); }}
                className="p-2 hover:bg-gray-200 rounded-full transition-colors"
              >
                <X className="w-6 h-6 text-gray-500" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 flex overflow-hidden">
              {/* Categories List (Selectable) */}
              <div className="w-1/3 border-r overflow-y-auto p-4 bg-gray-50/50">
                <div className="space-y-2">
                  {SUBJECTS.map((subject) => {
                    const isSelected = selectedCategoryIds.includes(subject.id);
                    return (
                      <div
                        key={subject.id}
                        className={`
                                     p-4 rounded-xl cursor-pointer transition-all flex justify-between items-center group
                                     ${viewingSubjectId === subject.id ? 'bg-blue-50 border-blue-200' : 'bg-white border-gray-100'}
                                     border hover:bg-gray-100
                                  `}
                        onClick={() => setViewingSubjectId(subject.id)}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            onClick={(e) => { e.stopPropagation(); toggleCategory(subject.id); }}
                            className="cursor-pointer text-[#007bff]"
                          >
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

              {/* Right Side: Preview Modules & Comments */}
              <div className="w-2/3 flex flex-col h-full bg-white">

                {/* Modules Preview (Scrollable) */}
                <div className="flex-1 p-8 overflow-y-auto">
                  {viewingSubject ? (
                    <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                      <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-[#007bff]" />
                        Modules in {viewingSubject.name}
                      </h3>
                      <div className="flex flex-wrap gap-2 mb-6">
                        {viewingSubject.modules.map((module, idx) => (
                          <span key={idx} className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-xs font-medium">
                            {module}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="h-40 flex items-center justify-center text-gray-400 border-2 border-dashed border-gray-200 rounded-2xl mb-6">
                      <p>Click a category on the left to preview modules</p>
                    </div>
                  )}

                  <hr className="my-6 border-gray-100" />

                  {/* Additional Comments Section */}
                  <div>
                    <h3 className="text-lg font-bold text-gray-800 mb-2">Extra Comments / Specific Topics</h3>
                    <p className="text-sm text-gray-500 mb-3">Any specific areas you want to focus on? (e.g., "Focus on Geometry", "Python for Data Science")</p>
                    <textarea
                      className="w-full h-32 p-4 border-2 border-gray-200 rounded-xl focus:border-[#007bff] outline-none transition-colors resize-none"
                      placeholder="I want to learn about..."
                      value={comments}
                      onChange={(e) => setComments(e.target.value)}
                    />
                  </div>
                </div>

                {/* Footer Action */}
                <div className="p-6 border-t bg-gray-50 flex justify-between items-center">
                  <div className="text-sm font-medium text-gray-500">
                    {selectedCategoryIds.length} categories selected
                  </div>
                  <Button
                    onPress={handleStartPath}
                    isDisabled={selectedCategoryIds.length === 0}
                    className="!px-8 !py-3 !rounded-full shadow-lg"
                  >
                    Generate Learning Path <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

    </DashboardLayout>
  );
};
