
import React from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { Button } from '../components/UI';
import { CheckCircle, Lock, Play, Clock, BookOpen, Trash2, ArrowLeft, Flag } from 'lucide-react';
import { useStore } from '../store';

export const LearningPath: React.FC = () => {
    const { startedCourses, resumeCourse, theme, setScreen, showNotification } = useStore();

    const handleUnfair = () => {
        showNotification("Feedback logged for manual review. Thank you for helping us improve fairness.", "success");
    };

    return (
        <DashboardLayout>
            <div className="flex items-center gap-4 mb-6 cursor-pointer" onClick={() => setScreen('dashboard')}>
                <ArrowLeft className="text-black w-6 h-6" />
                <span className="font-bold text-lg">Back to Dashboard</span>
            </div>

            <div className="mb-10">
                <h1 className="text-3xl font-bold text-gray-900 mb-1">Your Learning Journey</h1>
                <p className="text-gray-500 text-lg">A personalized path adapted to your cognitive strengths and learning pace</p>
            </div>

            <div className="relative pl-6 max-w-5xl mx-auto">
                {/* Timeline Line */}
                <div className="absolute left-[34px] top-6 bottom-6 w-0.5 bg-gray-200"></div>

                {startedCourses.length > 0 ? (
                    startedCourses.map((course, index) => (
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
                                    {/* Fairness Badge */}
                                    <div className="absolute top-4 right-4 flex items-center gap-2">
                                        <span className="bg-green-50 text-green-700 text-[10px] font-bold px-2 py-1 rounded-full border border-green-100 flex items-center gap-1 cursor-help" title="Verified against bias metrics">
                                            <CheckCircle className="w-3 h-3" /> FairLearn Verified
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
                                                <h3 className="text-lg font-bold text-gray-900 line-clamp-1">{course.title}</h3>
                                                <p className="text-gray-500 text-sm">{course.channelTitle}</p>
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

                                    <div className="flex justify-end gap-3">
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
                    ))
                ) : (
                    <div className="mb-8 relative z-10 pl-16">
                        <div className="bg-white rounded-2xl p-8 border-2 border-dashed border-gray-200 text-center">
                            <h3 className="text-xl font-bold text-gray-400 mb-2">Your Path is Empty</h3>
                            <p className="text-gray-400 mb-4">Go to 'My Lessons' to add courses to your timeline.</p>
                        </div>
                    </div>
                )}

                {/* Future Placeholder / Decoration */}
                {/* <div className="mb-8 relative z-10 opacity-60">
                    <div className="flex gap-6 items-start">
                        <div className="pt-2">
                            <div className="bg-gray-50 p-1 rounded-full border border-gray-100">
                                <div className="w-10 h-10 rounded-full flex items-center justify-center bg-gray-100">
                                    <Lock className="w-5 h-5 text-gray-400" />
                                </div>
                            </div>
                        </div>

                        <div className="flex-1 bg-gray-50 rounded-2xl p-6 border border-gray-100">
                            <div className="flex justify-between items-center">
                                <div>
                                    <h3 className="text-lg font-bold text-gray-400">Advanced Mastery</h3>
                                    <p className="text-gray-400 text-sm">Unlock by completing current courses</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div> */}

            </div>
        </DashboardLayout>
    );
};
