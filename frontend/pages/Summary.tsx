
import React, { useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { useStore } from '../store';
import { Button } from '../components/UI';
import { Printer, Calendar, Clock, BookOpen, TrendingUp, Share2, Shield, Mail, CheckCircle, Copy } from 'lucide-react';

export const Summary: React.FC = () => {
    const { user, dashboardStats, theme, showNotification } = useStore();
    const [inviteEmail, setInviteEmail] = useState('');
    const [inviteSent, setInviteSent] = useState(false);
    const [copied, setCopied] = useState(false);

    const handlePrint = () => {
        window.print();
    };

    const handleInvite = () => {
        if (!inviteEmail.includes('@')) {
            showNotification("Please enter a valid email", "error");
            return;
        }
        setInviteSent(true);
        showNotification(`Access link sent to ${inviteEmail}`, "success");
    };

    const portalLink = `https://portal.neuropath.edu/view/${user?.name?.replace(/\s/g, '').toLowerCase() || 'student'}?key=secure_123`;

    const handleCopy = () => {
        navigator.clipboard.writeText(portalLink);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
        showNotification("Portal link copied", "info");
    };

    return (
        <DashboardLayout>
            <div className="max-w-5xl mx-auto pb-10">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4 no-print">
                    <div>
                        <h1 className="text-3xl font-bold mb-1" style={{ color: theme.primaryText }}>Progress & Reports</h1>
                        <p className="text-lg" style={{ color: theme.secondaryText }}>Summary for Parents & Teachers</p>
                    </div>
                    <Button onPress={handlePrint} className="flex items-center gap-2 shadow-lg">
                        <Printer className="w-5 h-5" /> Print PDF
                    </Button>
                </div>

                <div className="grid lg:grid-cols-3 gap-8">

                    {/* Main Report Column */}
                    <div className="lg:col-span-2 space-y-8 print-only w-full">

                        <div className="bg-white p-8 rounded-[30px] shadow-sm border border-gray-200">
                            {/* Report Header */}
                            <div className="border-b border-gray-200 pb-6 mb-6 flex justify-between items-start">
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
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
                                <div className="p-5 bg-blue-50 rounded-2xl border border-blue-100">
                                    <div className="flex items-center gap-2 mb-2 text-blue-800 font-bold text-sm uppercase tracking-wide">
                                        <Clock className="w-4 h-4" /> Avg Focus Time
                                    </div>
                                    <div className="text-3xl font-bold text-gray-900">{dashboardStats.avgFocusTime}m <span className="text-sm font-normal text-gray-500">/ session</span></div>
                                </div>
                                <div className="p-5 bg-green-50 rounded-2xl border border-green-100">
                                    <div className="flex items-center gap-2 mb-2 text-green-800 font-bold text-sm uppercase tracking-wide">
                                        <BookOpen className="w-4 h-4" /> Tasks Completed
                                    </div>
                                    <div className="text-3xl font-bold text-gray-900">{dashboardStats.completedTasks}</div>
                                </div>
                                <div className="p-5 bg-purple-50 rounded-2xl border border-purple-100">
                                    <div className="flex items-center gap-2 mb-2 text-purple-800 font-bold text-sm uppercase tracking-wide">
                                        <TrendingUp className="w-4 h-4" /> Consistency
                                    </div>
                                    <div className="text-3xl font-bold text-gray-900">{dashboardStats.learningStreak} <span className="text-sm font-normal text-gray-500">day streak</span></div>
                                </div>
                                <div className="p-5 bg-orange-50 rounded-2xl border border-orange-100">
                                    <div className="flex items-center gap-2 mb-2 text-orange-800 font-bold text-sm uppercase tracking-wide">
                                        <Calendar className="w-4 h-4" /> Active Modules
                                    </div>
                                    <div className="text-3xl font-bold text-gray-900">{dashboardStats.activeModules}</div>
                                </div>
                            </div>

                            {/* Teacher Note */}
                            <div className="mb-4">
                                <h3 className="font-bold text-gray-900 mb-3 border-b pb-2">Automated Observations</h3>
                                <p className="text-gray-600 leading-relaxed text-sm">
                                    {user?.name} has shown consistent engagement with visual learning materials.
                                    The average focus duration suggests that 25-minute sessions are optimal.
                                    Progress in Science and Mathematics modules is steady.
                                    Recommended to continue utilizing the text-to-speech features for complex reading passages.
                                </p>
                            </div>

                            <div className="text-center text-[10px] text-gray-400 mt-8 pt-4 border-t">
                                NeuroPath Learning Systems Inc. • Privacy Protected Report
                            </div>
                        </div>
                    </div>

                    {/* Parent Portal Sidebar (Hidden in Print) */}
                    <div className="no-print">
                        <div className="bg-[#0f172a] text-white p-6 rounded-[30px] shadow-lg sticky top-8">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="bg-blue-500 p-2 rounded-xl">
                                    <Shield className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg leading-tight">Parent & Teacher<br />Portal Access</h3>
                                </div>
                            </div>

                            <p className="text-slate-400 text-sm mb-6">
                                Share a secure, read-only view of progress, grades, and attendance with guardians or educators.
                            </p>

                            {!inviteSent ? (
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Invite via Email</label>
                                        <div className="flex gap-2">
                                            <div className="relative flex-1">
                                                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                                                <input
                                                    type="email"
                                                    className="w-full bg-slate-800 border border-slate-700 rounded-xl py-2.5 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                                                    placeholder="parent@email.com"
                                                    value={inviteEmail}
                                                    onChange={(e) => setInviteEmail(e.target.value)}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    <Button fullWidth onPress={handleInvite} className="!bg-blue-600 hover:!bg-blue-500">
                                        Send Access Link
                                    </Button>

                                    <div className="relative py-2">
                                        <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-700"></div></div>
                                        <div className="relative flex justify-center text-xs"><span className="bg-[#0f172a] px-2 text-slate-500">OR</span></div>
                                    </div>

                                    <div>
                                        <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Copy Direct Link</label>
                                        <div
                                            className="bg-slate-800 border border-slate-700 rounded-xl p-3 flex items-center justify-between cursor-pointer hover:border-slate-600 transition-colors group"
                                            onClick={handleCopy}
                                        >
                                            <span className="text-xs text-slate-400 truncate max-w-[180px] font-mono">{portalLink}</span>
                                            {copied ? <CheckCircle className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4 text-slate-500 group-hover:text-white" />}
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4 text-center animate-in fade-in">
                                    <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-3">
                                        <CheckCircle className="w-6 h-6 text-white" />
                                    </div>
                                    <h4 className="font-bold text-green-400 mb-1">Invitation Sent!</h4>
                                    <p className="text-xs text-green-200/70 mb-4">An access email has been sent to {inviteEmail}.</p>
                                    <button onClick={() => { setInviteSent(false); setInviteEmail(''); }} className="text-xs text-white underline hover:text-green-300">Send another</button>
                                </div>
                            )}

                            <div className="mt-8 pt-6 border-t border-slate-700">
                                <h4 className="font-bold text-sm mb-3">Active Observers</h4>
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center text-xs font-bold">M</div>
                                    <div className="flex-1">
                                        <div className="text-xs font-bold">Mrs. Anderson</div>
                                        <div className="text-[10px] text-slate-500">Teacher • Read Only</div>
                                    </div>
                                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </DashboardLayout>
    );
};
