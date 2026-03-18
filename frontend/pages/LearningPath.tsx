
import React, { useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { Button } from '../components/UI';
import { CheckCircle, Lock, Play, Clock, BookOpen, Trash2, ArrowLeft, Flag, Bookmark, Filter, Info, X } from 'lucide-react';
import { useStore } from '../store';

const InsightTooltip: React.FC = () => {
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
                <div className="absolute z-50 left-0 top-full mt-2 w-64 bg-white border border-blue-100 shadow-lg rounded-xl p-4 text-sm text-gray-700 animate-in fade-in zoom-in-95">
                    <div className="flex justify-between items-start mb-2">
                        <h4 className="font-bold text-blue-900 flex items-center gap-1">
                            <Info className="w-4 h-4" /> Personalization Insight
                        </h4>
                        <button onClick={(e) => { e.stopPropagation(); setIsOpen(false); }} className="text-gray-400 hover:text-gray-600">
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                    <p>Based on your preference for visual learning (PathVector $v_3$) and focus duration (PathVector $v_2$), we have prioritized video content with closed captions.</p>
                </div>
            )}
        </div>
    );
};

export const LearningPath: React.FC = () => {
    const { startedCourses, resumeCourse, theme, setScreen, showNotification, bookmarks, toggleBookmark } = useStore();

    // Filter States
    const [filterDifficulty, setFilterDifficulty] = useState<string>('all');
    const [filterInstitution, setFilterInstitution] = useState<string>('all');
    const [filterYear, setFilterYear] = useState<string>('all');

    const handleUnfair = () => {
        showNotification("Feedback logged for manual review. Thank you for helping us improve fairness.", "success");
    };

    // Filter Logic
    const filteredCourses = startedCourses.filter(course => {
        // Default mock values if missing for demo purposes
        const difficulty = course.difficulty || 'beginner';
        const institution = course.institution || 'Unknown';
        const year = course.year || '2024';

        const matchesDiff = filterDifficulty === 'all' || difficulty === filterDifficulty;
        const matchesInst = filterInstitution === 'all' || institution === filterInstitution;
        const matchesYear = filterYear === 'all' || year === filterYear;

        return matchesDiff && matchesInst && matchesYear;
    });

    // Extract unique values for dropdowns from current courses
    const institutions = Array.from(new Set(startedCourses.map(c => c.institution || 'Unknown'))).filter(i => i !== 'Unknown') as string[];
    const years = Array.from(new Set(startedCourses.map(c => c.year || '2024'))).sort() as string[];

    return (
        <DashboardLayout>
            <div className="flex items-center gap-4 mb-6 cursor-pointer" onClick={() => setScreen('dashboard')}>
                <ArrowLeft className="text-black w-6 h-6" />
                <span className="font-bold text-lg">Back to Dashboard</span>
            </div>

            <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-1">Your Learning Journey</h1>
                    <p className="text-gray-500 text-lg">A personalized path adapted to your cognitive strengths</p>
                </div>

                {/* Filters Bar */}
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
                        value={filterInstitution}
                        onChange={(e) => setFilterInstitution(e.target.value)}
                    >
                        <option value="all">All Institutions</option>
                        {institutions.map(inst => <option key={inst} value={inst}>{inst}</option>)}
                    </select>

                    <select
                        className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                        value={filterYear}
                        onChange={(e) => setFilterYear(e.target.value)}
                    >
                        <option value="all">All Years</option>
                        {years.map(yr => <option key={yr} value={yr}>{yr}</option>)}
                    </select>
                </div>
            </div>

            <div className="relative pl-6 max-w-5xl mx-auto">
                {/* Timeline Line */}
                <div className="absolute left-[34px] top-6 bottom-6 w-0.5 bg-gray-200"></div>

                {filteredCourses.length > 0 ? (
                    filteredCourses.map((course, index) => {
                        const isBookmarked = bookmarks.includes(course.id);
                        const difficultyColor = course.difficulty === 'advanced' ? 'bg-red-100 text-red-700' : course.difficulty === 'intermediate' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700';

                        return (
                            <div key={course.id} className="mb-8 relative z-10 animate-in slide-in-from-left-4 fade-in" style={{ animationDelay: `${index * 100}ms` }}>
                                <div className="flex gap-6 items-start">
                                    {/* Icon Status */}
                                    <div className="pt-2 shrink-0">
                                        <div className="bg-white rounded-full p-1 shadow-sm border border-gray-100 relative z-20">
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${index === 0 ? 'bg-[#007bff]' : 'bg-gray-200'}`}>
                                                <Play className={`w-5 h-5 ml-1 ${index === 0 ? 'text-white fill-white' : 'text-gray-500 fill-gray-500'}`} />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Course Card */}
                                    <div className="flex-1 bg-white rounded-2xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow group relative">
                                        {/* Badges */}
                                        <div className="absolute top-4 right-4 flex items-center gap-2">
                                            {/* Difficulty Badge */}
                                            {course.difficulty && (
                                                <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider ${difficultyColor}`}>
                                                    {course.difficulty}
                                                </span>
                                            )}
                                            <span className="bg-green-50 text-green-700 text-[10px] font-bold px-2 py-1 rounded-full border border-green-100 flex items-center gap-1 cursor-help" title="Verified against bias metrics">
                                                <CheckCircle className="w-3 h-3" /> FairLearn
                                            </span>
                                            <button onClick={handleUnfair} className="text-gray-300 hover:text-red-500 transition-colors" title="Report as unfair/irrelevant">
                                                <Flag className="w-4 h-4" />
                                            </button>
                                        </div>

                                        <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-4 mt-2">
                                            <div className="flex gap-4 items-center">
                                                <img
                                                    src={course.thumbnail}
                                                    alt={course.title}
                                                    className="w-24 h-16 object-cover rounded-lg bg-gray-100"
                                                />
                                                <div>
                                                    <h3 className="text-lg font-bold text-gray-900 line-clamp-1 flex items-center">
                                                        {course.title}
                                                        <InsightTooltip />
                                                    </h3>
                                                    <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
                                                        <span>{course.channelTitle}</span>
                                                        {course.institution && <span>• {course.institution}</span>}
                                                        {course.year && <span>• {course.year}</span>}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-6 mb-4 text-sm text-gray-500">
                                            <div className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> Added {new Date(course.startedAt).toLocaleDateString()}</div>
                                            <div className="flex items-center gap-1.5"><BookOpen className="w-4 h-4" /> {course.completedModules}/{course.totalModules} Modules</div>
                                        </div>

                                        {/* Minimal Progress Bar */}
                                        <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden mb-6">
                                            <div
                                                className="bg-[#007bff] h-full rounded-full transition-all duration-1000"
                                                style={{ width: `${Math.max(2, course.progress)}%` }}
                                            ></div>
                                        </div>

                                        <div className="flex justify-between items-center">
                                            <button
                                                onClick={() => toggleBookmark(course.id)}
                                                className={`flex items-center gap-1 text-sm font-medium transition-colors ${isBookmarked ? 'text-blue-600' : 'text-gray-400 hover:text-blue-600'}`}
                                            >
                                                <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-blue-600' : ''}`} />
                                                {isBookmarked ? 'Saved' : 'Save for later'}
                                            </button>

                                            <Button
                                                onPress={() => resumeCourse(course.id)}
                                                className="!py-2 !px-4 text-sm whitespace-nowrap !rounded-lg flex items-center gap-2"
                                                variant={index === 0 ? "primary" : "outline"}
                                            >
                                                <Play size={16} className={index === 0 ? "fill-white" : "fill-blue-500"} />
                                                {index === 0 ? "Start Now" : "Resume"}
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )
                    })
                ) : (
                    <div className="mb-8 relative z-10 pl-16">
                        <div className="bg-white rounded-2xl p-8 border-2 border-dashed border-gray-200 text-center">
                            <h3 className="text-xl font-bold text-gray-400 mb-2">No courses found</h3>
                            <p className="text-gray-400 mb-4">Try adjusting your filters or go to 'My Lessons' to add new content.</p>
                        </div>
                    </div>
                )}

            </div>
        </DashboardLayout>
    );
};
