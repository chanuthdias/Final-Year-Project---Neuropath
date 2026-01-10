
import React from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { useStore } from '../store';
import { Button } from '../components/UI';
import { Printer, Calendar, Clock, BookOpen, TrendingUp } from 'lucide-react';

export const Summary: React.FC = () => {
    const { user, dashboardStats, theme } = useStore();

    const handlePrint = () => {
        window.print();
    };

    return (
        <DashboardLayout>
            <div className="max-w-4xl mx-auto">
                <div className="flex justify-between items-center mb-8 no-print">
                    <div>
                        <h1 className="text-3xl font-bold mb-1" style={{ color: theme.primaryText }}>Progress Report</h1>
                        <p className="text-lg" style={{ color: theme.secondaryText }}>Summary for Parents & Teachers</p>
                    </div>
                    <Button onPress={handlePrint} className="flex items-center gap-2 shadow-lg">
                        <Printer className="w-5 h-5" /> Print PDF
                    </Button>
                </div>

                <div className="bg-white p-10 rounded-[40px] shadow-sm border border-gray-200 print-only">
                    {/* Report Header */}
                    <div className="border-b border-gray-200 pb-8 mb-8 flex justify-between items-start">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-1">Student Progress Report</h2>
                            <p className="text-gray-500">Generated on {new Date().toLocaleDateString()}</p>
                        </div>
                        <div className="text-right">
                            <div className="font-bold text-lg text-gray-900">{user?.name}</div>
                            <div className="text-sm text-gray-500">{user?.email}</div>
                        </div>
                    </div>

                    {/* Key Stats Grid */}
                    <div className="grid grid-cols-2 gap-8 mb-10">
                        <div className="p-6 bg-blue-50 rounded-2xl border border-blue-100">
                            <div className="flex items-center gap-3 mb-2 text-blue-800 font-bold">
                                <Clock className="w-5 h-5" /> Focus Time
                            </div>
                            <div className="text-3xl font-bold text-gray-900">{dashboardStats.avgFocusTime}m <span className="text-base font-normal text-gray-500">/ session avg</span></div>
                        </div>
                        <div className="p-6 bg-green-50 rounded-2xl border border-green-100">
                            <div className="flex items-center gap-3 mb-2 text-green-800 font-bold">
                                <BookOpen className="w-5 h-5" /> Tasks Completed
                            </div>
                            <div className="text-3xl font-bold text-gray-900">{dashboardStats.completedTasks}</div>
                        </div>
                        <div className="p-6 bg-purple-50 rounded-2xl border border-purple-100">
                            <div className="flex items-center gap-3 mb-2 text-purple-800 font-bold">
                                <TrendingUp className="w-5 h-5" /> Consistency
                            </div>
                            <div className="text-3xl font-bold text-gray-900">{dashboardStats.learningStreak} <span className="text-base font-normal text-gray-500">day streak</span></div>
                        </div>
                        <div className="p-6 bg-orange-50 rounded-2xl border border-orange-100">
                            <div className="flex items-center gap-3 mb-2 text-orange-800 font-bold">
                                <Calendar className="w-5 h-5" /> Active Modules
                            </div>
                            <div className="text-3xl font-bold text-gray-900">{dashboardStats.activeModules}</div>
                        </div>
                    </div>

                    {/* Teacher Note */}
                    <div className="mb-8">
                        <h3 className="font-bold text-gray-900 mb-3 border-b pb-2">Automated Observations</h3>
                        <p className="text-gray-600 leading-relaxed">
                            {user?.name} has shown consistent engagement with visual learning materials. 
                            The average focus duration suggests that 25-minute sessions are optimal. 
                            Progress in Science and Mathematics modules is steady.
                            Recommended to continue utilizing the text-to-speech features for complex reading passages.
                        </p>
                    </div>

                    <div className="text-center text-xs text-gray-400 mt-12 pt-8 border-t">
                        NeuroPath Learning Systems Inc. • Privacy Protected Report
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};
