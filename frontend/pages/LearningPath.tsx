
import React from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { Button } from '../components/UI';
import { CheckCircle, Circle, Lock, Play, Clock, BookOpen } from 'lucide-react';
import { useStore, ActiveCourse } from '../store';

export const LearningPath: React.FC = () => {
    const { startedCourses, resumeCourse } = useStore();

    return (
        <DashboardLayout>
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-1">Your Learning Journey</h1>
                <p className="text-gray-500 text-lg">A personalized path adapted to your cognitive strengths and learning pace</p>
            </div>

            <div className="relative pl-6">
                {/* Vertical Line */}
                {/* <div className="absolute left-[34px] top-6 bottom-12 w-0.5 bg-gray-400"></div> */}

                {startedCourses.length > 0 ? (
                    startedCourses.map((course, index) => (
                        <div key={course.id} className="mb-8 relative z-10 animate-in slide-in-from-left-4 fade-in" style={{ animationDelay: `${index * 100}ms` }}>
                            <div className="flex gap-8">
                                <div className="pt-2">
                                    <div className="bg-white rounded-full p-1 shadow-sm">
                                        <div className="w-10 h-10 rounded-full bg-[#007bff] flex items-center justify-center">
                                            <Play className="w-5 h-5 text-white fill-white ml-1" />
                                        </div>
                                    </div>
                                </div>

                                <div className="flex-1 bg-white rounded-2xl p-6 shadow-md border border-gray-100 hover:shadow-lg transition-shadow">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex gap-4">
                                            <img src={course.thumbnail} alt={course.title} className="w-20 h-12 object-cover rounded-lg bg-gray-200" />
                                            <div>
                                                <h3 className="text-xl font-bold text-gray-900 line-clamp-1">{course.title}</h3>
                                                <p className="text-gray-500 text-sm">{course.channelTitle}</p>
                                            </div>
                                        </div>
                                        <span className="bg-blue-100 text-blue-700 px-4 py-1 rounded-full text-xs font-bold whitespace-nowrap">
                                            {index === 0 ? "Most Recent" : "In Progress"}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-6 mb-4 text-sm text-gray-500">
                                        <div className="flex items-center gap-1"><Clock className="w-4 h-4" /> Started {new Date(course.startedAt).toLocaleDateString()}</div>
                                        <div className="flex items-center gap-1"><BookOpen className="w-4 h-4" /> {course.completedModules}/{course.totalModules} Modules</div>
                                    </div>

                                    <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden mb-6 border border-gray-100">
                                        <div
                                            className="bg-[#007bff] h-full rounded-full transition-all duration-1000"
                                            style={{ width: `${Math.max(5, course.progress)}%` }} // Minimal visible progress
                                        ></div>
                                    </div>

                                    <div className="flex justify-end">
                                        <Button onPress={() => resumeCourse(course.id)} className="!py-2 !px-6 text-sm flex items-center gap-2 shadow-sm">
                                            <Play size={16} fill="white" /> Resume
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="mb-8 relative z-10 pl-16">
                        <div className="bg-gray-50 rounded-2xl p-8 border-2 border-dashed border-gray-300 text-center">
                            <h3 className="text-xl font-bold text-gray-400 mb-2">No Courses Started Yet</h3>
                            <p className="text-gray-400 mb-4">Go to your Dashboard to generate a personalized learning path.</p>
                        </div>
                    </div>
                )}

                {/* Placeholder Locked Item */}
                {/* <div className="mb-8 relative z-10">
                    <div className="flex gap-8">
                        <div className="pt-2">
                            <div className="bg-transparent p-1">
                                <Lock className="w-10 h-10 text-gray-400" />
                            </div>
                        </div>

                        <div className="flex-1 bg-gray-200/50 rounded-2xl p-6 shadow-inner border border-gray-200">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="text-xl font-bold text-gray-600">Advanced Problem Solving I</h3>
                                    <p className="text-gray-400 text-sm">Prerequisite: Complete previous courses</p>
                                </div>
                                <span className="bg-red-100 text-red-700 px-4 py-1 rounded-full text-xs font-bold">Locked</span>
                            </div>
                        </div>
                    </div>
                </div> */}

            </div>
        </DashboardLayout>
    );
};
