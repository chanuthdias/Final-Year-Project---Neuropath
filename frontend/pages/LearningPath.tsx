import React, { useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { Button } from '../components/UI';
import { CheckCircle, Play, Clock, BookOpen, ArrowLeft, Flag, Bookmark, Filter, Info, X, RefreshCcw, Sparkles } from 'lucide-react';
import { useStore } from '../store';

const InsightTooltip: React.FC<{ reason?: string }> = ({ reason }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative inline-block ml-2">
      <button
        onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}
        className="text-blue-500 hover:text-blue-700 transition-colors flex items-center gap-1 bg-blue-50 px-2 py-1 rounded-full text-xs font-medium"
        title="Personalization Insight"
      >
        <Info className="w-3 h-3" />
        Why this path?
      </button>

      {isOpen && (
        <div className="absolute z-50 left-0 top-full mt-2 w-72 bg-white border border-blue-100 shadow-lg rounded-xl p-4 text-sm text-gray-700">
          <div className="flex justify-between items-start mb-2">
            <h4 className="font-bold text-blue-900 flex items-center gap-1">
              <Info className="w-4 h-4" /> Personalization Insight
            </h4>
            <button onClick={(e) => { e.stopPropagation(); setIsOpen(false); }} className="text-gray-400 hover:text-gray-600">
              <X className="w-4 h-4" />
            </button>
          </div>
          <p>{reason || 'Based on your preference for visual learning and focus duration, this lesson prioritizes structured video content with closed captions.'}</p>
        </div>
      )}
    </div>
  );
};

export const LearningPath: React.FC = () => {
  const {
    startedCourses, resumeCourse, setScreen, showNotification,
    bookmarks, toggleBookmark, selectedSubjects, recommendedJourneys,
  } = useStore();

  const [filterDifficulty, setFilterDifficulty] = useState<string>('all');
  const [filterSource, setFilterSource] = useState<string>('all');

  const handleUnfair = () => {
    showNotification('Feedback logged for manual review. Thank you for helping us improve fairness.', 'success');
  };

  const sortedCourses = [...startedCourses].sort((a, b) => (a.orderIndex ?? 999) - (b.orderIndex ?? 999));
  const nextCourseId = sortedCourses.find(course => (course.progress || 0) < 100)?.id;

  const filteredCourses = sortedCourses.filter(course => {
    const difficulty = course.difficulty || 'beginner';
    const source = course.sourceType || 'selected';
    const matchesDiff = filterDifficulty === 'all' || difficulty === filterDifficulty;
    const matchesSource = filterSource === 'all' || source === filterSource;
    return matchesDiff && matchesSource;
  });

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between gap-2 sm:gap-4 mb-6">
        <div className="flex items-center gap-2 sm:gap-4 cursor-pointer" onClick={() => setScreen('dashboard')}>
          <ArrowLeft className="text-black w-5 h-5 sm:w-6 sm:h-6" />
          <span className="font-bold text-sm sm:text-lg">Back to Dashboard</span>
        </div>
        <Button
          variant="secondary"
          onPress={() => {
            localStorage.setItem('neuroPath_openPathGenerator', 'true');
            setScreen('dashboard');
          }}
          className="!rounded-full !px-3 sm:!px-4 !py-2 gap-1 sm:gap-2 text-sm"
        >
          <RefreshCcw className="w-4 h-4" /> <span className="hidden sm:inline">Regenerate Path</span><span className="sm:hidden">Regen</span>
        </Button>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-1">Your Learning Journey</h1>
          <p className="text-gray-500 text-lg">A personalized path adapted to your cognitive strengths</p>
          {selectedSubjects.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {selectedSubjects.map(subject => (
                <span key={subject} className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold border border-blue-100">
                  {subject}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white p-3 rounded-xl border border-gray-200 flex flex-wrap gap-3 items-center shadow-sm w-full md:w-auto">
          <div className="flex items-center gap-2 text-gray-500 text-sm font-bold mr-2">
            <Filter className="w-4 h-4" /> Filters:
          </div>

          <select
            className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none"
            value={filterDifficulty}
            onChange={(e) => setFilterDifficulty(e.target.value)}
          >
            <option value="all">All Difficulties</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>

          <select
            className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none"
            value={filterSource}
            onChange={(e) => setFilterSource(e.target.value)}
          >
            <option value="all">All Sources</option>
            <option value="selected">User Selected</option>
            <option value="recommended">AI Recommended</option>
          </select>
        </div>
      </div>

      <div className="relative pl-6 max-w-5xl mx-auto">
        <div className="absolute left-[34px] top-6 bottom-6 w-0.5 bg-gray-200"></div>

        {filteredCourses.length > 0 ? (
          filteredCourses.map((course, index) => {
            const isBookmarked = bookmarks.includes(course.id);
            const isCompleted = (course.progress || 0) >= 100;
            const isNext = course.id === nextCourseId;
            const difficultyColor = course.difficulty === 'advanced' ? 'bg-red-100 text-red-700' : course.difficulty === 'intermediate' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700';
            const buttonLabel = isCompleted ? 'Start Again' : isNext ? 'Start Now' : 'Resume';

            return (
              <div key={course.id} className="mb-8 relative z-10">
                <div className="flex gap-6 items-start">
                  <div className="pt-2 shrink-0">
                    <div className="bg-white rounded-full p-1 shadow-sm border border-gray-100 relative z-20">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isCompleted ? 'bg-emerald-500' : isNext ? 'bg-[#007bff]' : 'bg-gray-200'}`}>
                        {isCompleted ? <CheckCircle className="w-5 h-5 text-white" /> : <Play className={`w-5 h-5 ml-1 ${isNext ? 'text-white fill-white' : 'text-gray-500 fill-gray-500'}`} />}
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 bg-white rounded-2xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow group relative">
                    <div className="absolute top-4 right-4 flex items-center gap-2">
                      {course.difficulty && (
                        <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider ${difficultyColor}`}>
                          {course.difficulty}
                        </span>
                      )}
                      <span className={`text-[10px] font-bold px-2 py-1 rounded-full border flex items-center gap-1 ${course.selectedByUser ? 'bg-blue-50 text-blue-700 border-blue-100' : 'bg-purple-50 text-purple-700 border-purple-100'}`}>
                        {course.selectedByUser ? '✓ User Selected' : '✨ AI Recommended'}
                      </span>
                      <button onClick={handleUnfair} className="text-gray-300 hover:text-red-500 transition-colors" title="Report as unfair/irrelevant">
                        <Flag className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-4 mt-2">
                      <div className="flex gap-4 items-center">
                        <img src={course.thumbnail} alt={course.title} className="w-24 h-16 object-cover rounded-lg bg-gray-100" />
                        <div>
                          <h3 className="text-lg font-bold text-gray-900 line-clamp-1 flex items-center">
                            {course.title}
                            <InsightTooltip reason={course.reason} />
                          </h3>
                          <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
                            <span>{course.channelTitle}</span>
                            {course.year && <span>• {course.year}</span>}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-6 mb-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> Added {new Date(course.startedAt).toLocaleDateString()}</div>
                      <div className="flex items-center gap-1.5"><BookOpen className="w-4 h-4" /> {course.completedModules}/{course.totalModules} Modules</div>
                    </div>

                    <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden mb-6">
                      <div className="bg-[#007bff] h-full rounded-full transition-all duration-1000" style={{ width: `${Math.max(2, course.progress || 0)}%` }}></div>
                    </div>

                    <div className="flex justify-between items-center">
                      <button
                        onClick={() => toggleBookmark(course.id, course)}
                        className={`flex items-center gap-1 text-sm font-medium transition-colors ${isBookmarked ? 'text-blue-600' : 'text-gray-400 hover:text-blue-600'}`}
                      >
                        <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-blue-600' : ''}`} />
                        {isBookmarked ? 'Saved' : 'Save for later'}
                      </button>

                      <Button onPress={() => resumeCourse(course.id)} className="!py-2 !px-4 text-sm whitespace-nowrap !rounded-lg flex items-center gap-2" variant={isNext ? 'primary' : 'outline'}>
                        <Play size={16} className={isNext ? 'fill-white' : 'fill-blue-500'} />
                        {buttonLabel}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="mb-8 relative z-10 pl-16">
            <div className="bg-white rounded-2xl p-8 border-2 border-dashed border-gray-200 text-center">
              <h3 className="text-xl font-bold text-gray-400 mb-2">No courses found</h3>
              <p className="text-gray-400 mb-4">Generate a new learning path to see personalized lessons.</p>
            </div>
          </div>
        )}
      </div>

      {recommendedJourneys.length > 0 && (
        <div className="max-w-5xl mx-auto mt-10">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-purple-600" />
            <h2 className="text-xl font-bold text-gray-900">Recommended Learning Journeys</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {recommendedJourneys.map((journey, index) => (
              <div key={`${journey.title}-${index}`} className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-purple-50 text-purple-700 border border-purple-100 text-[10px] font-bold px-2 py-1 rounded-full">AI Recommended</span>
                </div>
                <h3 className="font-bold text-gray-900 mb-1">{journey.title}</h3>
                <p className="text-sm text-gray-500">{journey.reason}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};