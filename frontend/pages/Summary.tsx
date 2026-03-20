import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { useStore } from '../store';
import { Button } from '../components/UI';
import { Printer, Calendar, Clock, BookOpen, TrendingUp, Shield, Mail, CheckCircle, Copy, Eye, EyeOff, RefreshCcw, Target, Zap, Award } from 'lucide-react';
import { api } from '../utils/api';

export const Summary: React.FC = () => {
    const { user, dashboardStats, theme, showNotification, achievements, startedCourses } = useStore();
    const [inviteEmail, setInviteEmail] = useState('');
    const [inviteSent, setInviteSent] = useState(false);
    const [copied, setCopied] = useState(false);
    const [isAnonymous, setIsAnonymous] = useState(false);
    const [report, setReport] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadReport();
    }, []);

    const loadReport = async () => {
        setIsLoading(true);
        try {
            const data = await api.getProgressReport();
            setReport(data);
        } catch (e) {
            // fallback to dashboardStats
        } finally {
            setIsLoading(false);
        }
    };

    const stats = report?.summary || dashboardStats;

    const handlePrint = () => {
        const reportEl = document.getElementById('printable-report');
        if (!reportEl) { window.print(); return; }

        const printWindow = window.open('', '_blank', 'width=800,height=1100');
        if (!printWindow) { window.print(); return; }

        printWindow.document.write(`<!DOCTYPE html>
<html><head>
<meta charset="UTF-8"/>
<title>NeuroPath Progress Report — ${displayName}</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; background: white; color: #111827; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  @page { size: A4; margin: 10mm 12mm; }
  @media print {
    html, body { background: white !important; }
    * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  }
  /* Ensure SVG icons render in print */
  svg { display: inline-block; vertical-align: middle; }
</style>
</head><body>${reportEl.outerHTML}</body></html>`);

        printWindow.document.close();
        // Wait for fonts/images to load before printing
        printWindow.onload = () => {
            setTimeout(() => {
                printWindow.focus();
                printWindow.print();
                printWindow.close();
            }, 400);
        };
        // Fallback if onload doesn't fire
        setTimeout(() => {
            try {
                printWindow.focus();
                printWindow.print();
                printWindow.close();
            } catch (e) { }
        }, 1500);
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

    const displayName = isAnonymous ? `Student #${Math.floor(Math.random() * 10000)}` : user?.name;
    const displayEmail = isAnonymous ? 'anonymized@neuropath.edu' : user?.email;

    // Compute real data for the report
    const completedCount = startedCourses.filter(c => c.progress >= 100).length;
    const totalCourses = startedCourses.length;
    const completionRate = totalCourses > 0 ? Math.round((completedCount / totalCourses) * 100) : 0;
    const focusPercentage = dashboardStats.focusGoalMinutes > 0
        ? Math.min(100, Math.round((dashboardStats.focusTimeToday / dashboardStats.focusGoalMinutes) * 100))
        : 0;

    const displayAchievements = achievements.filter(a => a.unlockedAt).slice(0, 4);

    const recommendations = report?.recommendations || [];

    const reportDate = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    const reportId = Math.random().toString(36).substr(2, 9).toUpperCase();

    return (
        <DashboardLayout>
            <div className="max-w-5xl mx-auto pb-10 print-page">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4 no-print">
                    <div>
                        <h1 className="text-3xl font-bold mb-1" style={{ color: theme.primaryText }}>Progress & Reports</h1>
                        <p className="text-lg" style={{ color: theme.secondaryText }}>Summary for Parents & Teachers</p>
                    </div>
                    <div className="flex gap-3">
                        <Button
                            variant="outline"
                            onPress={() => setIsAnonymous(!isAnonymous)}
                            className="flex items-center gap-2"
                        >
                            {isAnonymous ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            {isAnonymous ? "Anonymize" : "Show Name"}
                        </Button>
                        <Button onPress={handlePrint} className="flex items-center gap-2 shadow-lg">
                            <Printer className="w-5 h-5" /> Export PDF
                        </Button>
                    </div>
                </div>

                <div className="grid lg:grid-cols-3 gap-8 print:grid-cols-1">

                    {/* Main Report Column */}
                    <div className="lg:col-span-2 space-y-6 print-only w-full">

                        <div className="bg-white p-0 rounded-[30px] shadow-sm border border-gray-200 print-surface overflow-hidden" id="printable-report" style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif" }}>

                            {/* ── Report Header with branding bar ── */}
                            <div className="pdf-header" style={{ backgroundColor: '#0f172a', color: 'white', padding: '24px 32px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <div style={{
                                            width: '40px', height: '40px', borderRadius: '10px',
                                            backgroundColor: '#3b82f6', display: 'flex', alignItems: 'center',
                                            justifyContent: 'center', fontSize: '18px', fontWeight: 'bold'
                                        }}>N</div>
                                        <div>
                                            <div style={{ fontSize: '20px', fontWeight: '800', letterSpacing: '-0.3px' }}>NeuroPath</div>
                                            <div style={{ fontSize: '11px', opacity: 0.7, fontWeight: '500' }}>Adaptive Learning Progress Report</div>
                                        </div>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontSize: '12px', opacity: 0.7 }}>{reportDate}</div>
                                        <div style={{ fontSize: '10px', opacity: 0.5, marginTop: '2px' }}>Report ID: {reportId}</div>
                                    </div>
                                </div>
                            </div>

                            <div style={{ padding: '28px 32px' }}>

                                {/* ── Student Info Row ── */}
                                <div style={{
                                    display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
                                    borderBottom: '1px solid #e5e7eb', paddingBottom: '20px', marginBottom: '24px'
                                }}>
                                    <div>
                                        <div style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#6b7280', marginBottom: '4px' }}>Student</div>
                                        <div style={{ fontSize: '18px', fontWeight: '700', color: '#111827' }}>{displayName}</div>
                                        <div style={{ fontSize: '13px', color: '#6b7280' }}>{displayEmail}</div>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#6b7280', marginBottom: '4px' }}>Support Plan</div>
                                        {user?.neuroType && user.neuroType !== 'General' ? (
                                            <span style={{
                                                display: 'inline-block', padding: '4px 14px', borderRadius: '999px',
                                                fontSize: '12px', fontWeight: '700', color: 'white',
                                                backgroundColor: theme.highlight
                                            }}>{user.neuroType} Profile</span>
                                        ) : (
                                            <span style={{ fontSize: '13px', color: '#6b7280' }}>General</span>
                                        )}
                                    </div>
                                </div>

                                {/* ── Key Metrics Grid ── */}
                                <div style={{ marginBottom: '28px' }}>
                                    <div style={{ fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#374151', marginBottom: '14px' }}>Performance Overview</div>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
                                        {[
                                            { label: 'Lessons Done', value: dashboardStats.completedTasks, sub: `of ${totalCourses} total`, color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
                                            { label: 'Focus Time', value: `${dashboardStats.focusTimeToday}m`, sub: `/ ${dashboardStats.focusGoalMinutes}m goal`, color: '#059669', bg: '#ecfdf5', border: '#a7f3d0' },
                                            { label: 'Streak', value: `${dashboardStats.learningStreak}`, sub: 'days active', color: '#7c3aed', bg: '#f5f3ff', border: '#c4b5fd' },
                                            { label: 'Study Hours', value: `${dashboardStats.studyTimeHours}h ${dashboardStats.studyTimeMinutes}m`, sub: 'total logged', color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
                                        ].map((m, i) => (
                                            <div key={i} className="print-break-avoid" style={{
                                                padding: '16px', borderRadius: '14px',
                                                backgroundColor: m.bg, border: `1px solid ${m.border}`
                                            }}>
                                                <div style={{ fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', color: m.color, marginBottom: '8px' }}>{m.label}</div>
                                                <div style={{ fontSize: '22px', fontWeight: '800', color: '#111827', lineHeight: 1.1 }}>{m.value}</div>
                                                <div style={{ fontSize: '11px', color: '#6b7280', marginTop: '4px' }}>{m.sub}</div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* ── Completion Rate Bar ── */}
                                <div className="print-break-avoid" style={{ marginBottom: '28px', padding: '20px', borderRadius: '16px', border: '1px solid #e5e7eb', backgroundColor: '#fafafa' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                                        <div style={{ fontSize: '13px', fontWeight: '700', color: '#374151' }}>Course Completion Rate</div>
                                        <div style={{ fontSize: '14px', fontWeight: '800', color: theme.highlight }}>{completionRate}%</div>
                                    </div>
                                    <div style={{ width: '100%', height: '10px', borderRadius: '999px', backgroundColor: '#e5e7eb', overflow: 'hidden' }}>
                                        <div style={{ width: `${Math.max(2, completionRate)}%`, height: '100%', borderRadius: '999px', backgroundColor: theme.highlight, transition: 'width 0.5s' }} />
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', fontSize: '11px', color: '#9ca3af' }}>
                                        <span>{completedCount} completed</span>
                                        <span>{totalCourses - completedCount} remaining</span>
                                    </div>
                                </div>

                                {/* ── Course Progress Table ── */}
                                {startedCourses.length > 0 && (
                                    <div className="print-break-avoid" style={{ marginBottom: '28px' }}>
                                        <div style={{ fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#374151', marginBottom: '14px' }}>Course Progress</div>
                                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                                            <thead>
                                                <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                                                    <th style={{ textAlign: 'left', padding: '10px 12px', fontWeight: '700', color: '#374151', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Lesson</th>
                                                    <th style={{ textAlign: 'left', padding: '10px 12px', fontWeight: '700', color: '#374151', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Level</th>
                                                    <th style={{ textAlign: 'right', padding: '10px 12px', fontWeight: '700', color: '#374151', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Status</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {startedCourses.slice(0, 8).map((course, i) => (
                                                    <tr key={i} style={{ borderBottom: '1px solid #f3f4f6' }}>
                                                        <td style={{ padding: '10px 12px', color: '#111827', fontWeight: '500', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                            {course.title}
                                                        </td>
                                                        <td style={{ padding: '10px 12px' }}>
                                                            <span style={{
                                                                display: 'inline-block', padding: '2px 10px', borderRadius: '999px', fontSize: '10px', fontWeight: '700',
                                                                backgroundColor: course.difficulty === 'beginner' ? '#ecfdf5' : course.difficulty === 'intermediate' ? '#eff6ff' : '#fef3c7',
                                                                color: course.difficulty === 'beginner' ? '#059669' : course.difficulty === 'intermediate' ? '#2563eb' : '#d97706',
                                                            }}>{course.difficulty || 'beginner'}</span>
                                                        </td>
                                                        <td style={{ padding: '10px 12px', textAlign: 'right' }}>
                                                            {course.progress >= 100 ? (
                                                                <span style={{ color: '#059669', fontWeight: '700', fontSize: '11px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                                                    <CheckCircle style={{ width: '14px', height: '14px' }} /> Done
                                                                </span>
                                                            ) : (
                                                                <span style={{ color: '#6b7280', fontWeight: '600', fontSize: '11px' }}>In Progress</span>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}

                                {/* ── Achievements ── */}
                                {displayAchievements.length > 0 && (
                                    <div className="print-break-avoid" style={{ marginBottom: '28px' }}>
                                        <div style={{ fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#374151', marginBottom: '14px' }}>Achievements Earned</div>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
                                            {displayAchievements.map((ach, i) => (
                                                <div key={i} style={{
                                                    display: 'flex', alignItems: 'center', gap: '10px',
                                                    padding: '12px 14px', borderRadius: '12px', border: '1px solid #e5e7eb', backgroundColor: '#fafafa'
                                                }}>
                                                    <div style={{
                                                        width: '32px', height: '32px', borderRadius: '8px', flexShrink: 0,
                                                        backgroundColor: theme.highlight + '20', display: 'flex', alignItems: 'center', justifyContent: 'center'
                                                    }}>
                                                        <Award style={{ width: '16px', height: '16px', color: theme.highlight }} />
                                                    </div>
                                                    <div>
                                                        <div style={{ fontSize: '12px', fontWeight: '700', color: '#111827' }}>{ach.title}</div>
                                                        <div style={{ fontSize: '10px', color: '#6b7280' }}>{ach.description}</div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* ── Focus Areas ── */}
                                <div className="print-break-avoid" style={{ marginBottom: '28px' }}>
                                    <div style={{ fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#374151', marginBottom: '14px' }}>Focus Areas</div>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                        {dashboardStats.favoriteTopics?.length > 0 ? dashboardStats.favoriteTopics.map((topic: string, i: number) => (
                                            <span key={i} style={{
                                                backgroundColor: '#f3f4f6', color: '#374151',
                                                padding: '6px 14px', borderRadius: '8px', fontSize: '12px',
                                                fontWeight: '600', border: '1px solid #e5e7eb'
                                            }}>{topic}</span>
                                        )) : <span style={{ fontSize: '12px', color: '#9ca3af' }}>No topics recorded yet.</span>}
                                    </div>
                                </div>

                                {/* ── Recommendations ── */}
                                {recommendations.length > 0 && (
                                    <div className="print-break-avoid" style={{ marginBottom: '24px' }}>
                                        <div style={{ fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#374151', marginBottom: '14px' }}>Personalized Recommendations</div>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            {recommendations.map((rec: string, i: number) => (
                                                <div key={i} style={{
                                                    display: 'flex', alignItems: 'flex-start', gap: '10px',
                                                    padding: '12px 14px', borderRadius: '10px', border: '1px solid #e5e7eb', backgroundColor: '#f9fafb'
                                                }}>
                                                    <div style={{
                                                        width: '22px', height: '22px', borderRadius: '999px', flexShrink: 0,
                                                        backgroundColor: theme.highlight, color: 'white',
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                        fontSize: '10px', fontWeight: '800', marginTop: '1px'
                                                    }}>{i + 1}</div>
                                                    <span style={{ fontSize: '12px', color: '#374151', lineHeight: '1.5' }}>{rec}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* ── Automated Insight ── */}
                                <div className="print-break-avoid" style={{ padding: '20px', borderRadius: '14px', backgroundColor: '#f0f9ff', border: '1px solid #bae6fd', marginBottom: '20px' }}>
                                    <div style={{ fontSize: '12px', fontWeight: '700', color: '#0369a1', marginBottom: '8px' }}>Automated Insight</div>
                                    <p style={{ fontSize: '12px', color: '#334155', lineHeight: '1.7', margin: 0 }}>
                                        {displayName} demonstrates strong engagement during morning sessions (09:00 – 11:00).
                                        Response to visual aids in current modules has been positive.
                                        {dashboardStats.avgFocusTime > 0 && ` Average focus session duration is ${dashboardStats.avgFocusTime} minutes.`}
                                        {' '}Suggest maintaining current pacing of 20-minute intervals to avoid burnout.
                                    </p>
                                </div>

                                {/* ── Footer ── */}
                                <div style={{
                                    textAlign: 'center', fontSize: '9px', color: '#9ca3af',
                                    paddingTop: '16px', borderTop: '1px solid #e5e7eb'
                                }}>
                                    NeuroPath Learning Systems Inc. &bull; Privacy Protected Report &bull; Generated {reportDate} &bull; ID: {reportId}
                                </div>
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