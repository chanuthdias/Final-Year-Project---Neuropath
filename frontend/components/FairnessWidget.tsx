
import React, { useState } from 'react';
import { useStore, PathVector } from '../store';
import { Button } from './UI';
import { Scale, AlertTriangle, History, Check, X, RefreshCcw, ArrowRight } from 'lucide-react';

interface FairnessWidgetProps {
    variant?: 'floating' | 'header';
    className?: string;
}

export const FairnessWidget: React.FC<FairnessWidgetProps> = ({ variant = 'floating', className = '' }) => {
    const { disparityScore, fairnessReason, fairnessHistory, reportUnfairness, applyFairnessTweak } = useStore();
    const [isOpen, setIsOpen] = useState(false);
    const [view, setView] = useState<'dashboard' | 'feedback' | 'history'>('dashboard');

    // Feedback State
    const [feedbackText, setFeedbackText] = useState('');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [suggestion, setSuggestion] = useState<{ vector: PathVector, reason: string } | null>(null);

    const handleReport = async () => {
        if (!feedbackText.trim()) return;
        setIsAnalyzing(true);
        try {
            const result = await reportUnfairness(feedbackText);
            setSuggestion({ vector: result.suggestion, reason: result.reason });
        } catch (e) {
            console.error(e);
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleApply = () => {
        if (suggestion) {
            applyFairnessTweak(suggestion.vector, suggestion.reason);
            setSuggestion(null);
            setFeedbackText('');
            setView('dashboard');
        }
    };

    // --- Styling Logic ---
    const isFloating = variant === 'floating';

    const containerClass = isFloating
        ? `fixed bottom-6 left-6 z-[60] ${className}`
        : `relative z-20 ${className}`;

    const buttonClass = isFloating
        ? "bg-white border border-gray-200 shadow-lg rounded-full px-4 py-2 flex items-center gap-2 hover:scale-105 transition-transform group"
        : "bg-white border border-gray-200 shadow-sm rounded-full px-4 py-2 flex items-center gap-2 hover:shadow-md transition-all group";

    const popupClass = isFloating
        ? "absolute bottom-16 left-0 w-72 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden animate-in slide-in-from-bottom-4 duration-300 flex flex-col max-h-[500px]"
        : "absolute top-14 left-0 md:left-auto md:right-0 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden animate-in slide-in-from-top-2 duration-300 flex flex-col max-h-[500px]";

    // --- Sub-components ---

    const DashboardView = () => (
        <div className="space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between">
                <h3 className="font-bold text-gray-800">Fairness Metrics</h3>
                <span className={`text-xs font-bold px-2 py-1 rounded-full ${disparityScore < 0.1 ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    {disparityScore < 0.1 ? 'Optimal' : 'Needs Review'}
                </span>
            </div>

            <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                <div className="text-xs text-gray-500 mb-1">Current Disparity Score</div>
                <div className="text-2xl font-bold text-gray-900">{disparityScore.toFixed(2)} <span className="text-xs font-normal text-gray-400">/ 1.0</span></div>
            </div>

            <div className="bg-blue-50 p-3 rounded-lg border border-blue-100 text-xs text-blue-800">
                <strong>Why:</strong> {fairnessReason}
            </div>

            <div className="grid grid-cols-2 gap-2 mt-4">
                <Button variant="outline" onPress={() => setView('feedback')} className="!py-2 !px-2 text-xs flex items-center justify-center gap-1">
                    <AlertTriangle className="w-3 h-3" /> Feels Unfair?
                </Button>
                <Button variant="ghost" onPress={() => setView('history')} className="!py-2 !px-2 text-xs flex items-center justify-center gap-1">
                    <History className="w-3 h-3" /> History
                </Button>
            </div>
        </div>
    );

    const FeedbackView = () => (
        <div className="space-y-4 animate-in slide-in-from-right">
            <div className="flex items-center gap-2 mb-2">
                <button onClick={() => setView('dashboard')} className="text-gray-400 hover:text-gray-600"><ArrowRight className="w-4 h-4 rotate-180" /></button>
                <h3 className="font-bold text-gray-800">Report Unfairness</h3>
            </div>

            {!suggestion ? (
                <>
                    <p className="text-xs text-gray-500">
                        Help us audit the algorithm. Describe why the current content feels biased or unfair.
                    </p>
                    <textarea
                        className="w-full h-24 p-3 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-100 outline-none resize-none"
                        placeholder="E.g., The videos are too fast for me compared to my peers..."
                        value={feedbackText}
                        onChange={(e) => setFeedbackText(e.target.value)}
                    />
                    <Button onPress={handleReport} fullWidth isDisabled={isAnalyzing || !feedbackText} className="!py-2">
                        {isAnalyzing ? <RefreshCcw className="w-4 h-4 animate-spin" /> : 'Analyze & Suggest Tweak'}
                    </Button>
                </>
            ) : (
                <div className="bg-purple-50 border border-purple-100 p-4 rounded-xl space-y-3">
                    <h4 className="font-bold text-purple-900 text-sm flex items-center gap-2">
                        <Scale className="w-4 h-4" /> AI Suggestion
                    </h4>
                    <p className="text-xs text-purple-800">{suggestion.reason}</p>

                    <div className="flex gap-2 pt-2">
                        <Button onPress={handleApply} className="flex-1 !bg-purple-600 hover:!bg-purple-700 !py-2 text-xs">
                            Apply Tweak
                        </Button>
                        <Button onPress={() => setSuggestion(null)} variant="ghost" className="!py-2 text-xs">
                            Cancel
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );

    const HistoryView = () => (
        <div className="space-y-4 animate-in slide-in-from-right h-full flex flex-col">
            <div className="flex items-center gap-2 mb-2 shrink-0">
                <button onClick={() => setView('dashboard')} className="text-gray-400 hover:text-gray-600"><ArrowRight className="w-4 h-4 rotate-180" /></button>
                <h3 className="font-bold text-gray-800">Audit History</h3>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                {fairnessHistory.length === 0 ? (
                    <div className="text-center text-gray-400 text-xs py-4">No audit logs yet.</div>
                ) : (
                    fairnessHistory.map((log) => (
                        <div key={log.id} className="bg-white border border-gray-100 p-3 rounded-lg shadow-sm">
                            <div className="flex justify-between items-start mb-1">
                                <span className="text-[10px] font-bold text-gray-500 uppercase">{new Date(log.timestamp).toLocaleDateString()}</span>
                                <span className="text-[10px] bg-gray-100 px-1.5 py-0.5 rounded text-gray-600">{log.action}</span>
                            </div>
                            <p className="text-xs text-gray-700 font-medium mb-1">{log.reason}</p>
                            <div className="text-[10px] text-gray-400">Score: {log.disparityScore.toFixed(2)}</div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );

    return (
        <div className={containerClass}>
            {/* Trigger Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={buttonClass}
            >
                <div className="bg-green-100 p-1.5 rounded-full">
                    <Scale className="w-4 h-4 text-green-600" />
                </div>
                <div className="text-left flex flex-col">
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider leading-none">Fairness</span>
                    <span className="text-sm font-bold text-gray-800 leading-none group-hover:text-[#007bff] mt-0.5">{disparityScore.toFixed(2)}</span>
                </div>
            </button>

            {/* Popup Content */}
            {isOpen && (
                <>
                    {/* Backdrop for mobile closing */}
                    <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)}></div>

                    <div className={popupClass + " z-50"}>
                        <div className="bg-gray-50 px-4 py-3 border-b border-gray-100 flex justify-between items-center shrink-0">
                            <div className="flex items-center gap-2">
                                <Scale className="w-4 h-4 text-gray-500" />
                                <span className="font-bold text-sm text-gray-700">Fairness Dashboard</span>
                            </div>
                            <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>
                        </div>

                        <div className="p-4 overflow-hidden flex-1">
                            {view === 'dashboard' && <DashboardView />}
                            {view === 'feedback' && <FeedbackView />}
                            {view === 'history' && <HistoryView />}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};
