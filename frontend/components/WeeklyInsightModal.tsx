
import React, { useState, useEffect } from 'react';
import { useStore } from '../store';
import { Button } from './UI';
import { Sparkles, X, RefreshCcw, Brain, TrendingUp, Clock } from 'lucide-react';
import { speak } from '../utils/speech';
import { renderMarkdown } from '../utils/textFormatting';

export const WeeklyInsightModal: React.FC = () => {
    const { isInsightModalOpen, toggleInsightModal, user, dashboardStats, isTTSEnabled } = useStore();
    const [loading, setLoading] = useState(true);
    const [insightText, setInsightText] = useState('');

    useEffect(() => {
        if (isInsightModalOpen) {
            generateInsight();
        } else {
            setInsightText('');
            setLoading(true);
        }
    }, [isInsightModalOpen]);

    const generateInsight = async () => {
        setLoading(true);
        // Construct Prompt
        const prompt = `
            Analyze this user's weekly learning stats and generate a personalized "Learning Style Report".
            User Name: ${user?.name || 'Student'}
            NeuroType: ${user?.neuroType || 'General'}
            Focus Score: ${dashboardStats.focusScore}%
            Avg Focus Time: ${dashboardStats.avgFocusTime} minutes
            Completed Tasks: ${dashboardStats.completedTasks}
            Study Time: ${dashboardStats.studyTimeHours}h ${dashboardStats.studyTimeMinutes}m
            
            Output Format: Markdown.
            Structure:
            1. **Your Learning Archetype**: Give them a cool name (e.g., "Deep Diver", "Sprinter", "Visual Explorer").
            2. **Key Strengths**: 2 bullet points.
            3. **Suggested Technique**: Recommend a specific technique (e.g., Pomodoro, Feynman) based on their avg focus time.
            4. **Next Week's Goal**: A simple motivational target.
            
            Keep it encouraging and neuro-affirming.
        `;

        try {
            const response = await fetch('http://localhost:5000/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    contents: [{ role: 'user', parts: [{ text: prompt }] }] 
                }),
            });

            if (!response.body) throw new Error("No response");
            
            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let fullText = '';
            
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                fullText += decoder.decode(value, { stream: true });
                setInsightText(prev => prev + decoder.decode(value, { stream: true }));
            }
            // Fallback setting if stream accumulation was jerky
            setInsightText(fullText);
            setLoading(false);
            if (isTTSEnabled) speak("Your weekly insight is ready.", true);

        } catch (e) {
            setInsightText("Could not generate insight. Please check your connection.");
            setLoading(false);
        }
    };

    if (!isInsightModalOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-300">
            <div className="bg-white max-w-2xl w-full rounded-[30px] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
                
                {/* Header */}
                <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-6 flex justify-between items-center text-white shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="bg-white/20 p-2 rounded-xl backdrop-blur-md">
                            <Sparkles className="w-6 h-6 text-yellow-300" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold">Weekly Learning Insight</h2>
                            <p className="text-purple-200 text-xs">Powered by Gemini Analysis</p>
                        </div>
                    </div>
                    <button onClick={toggleInsightModal} className="hover:bg-white/10 p-2 rounded-full transition-colors"><X className="w-6 h-6" /></button>
                </div>

                {/* Content */}
                <div className="p-8 overflow-y-auto flex-1 bg-slate-50">
                    {loading && !insightText ? (
                        <div className="flex flex-col items-center justify-center py-10 text-center">
                            <RefreshCcw className="w-12 h-12 text-purple-500 animate-spin mb-4" />
                            <h3 className="text-lg font-bold text-slate-700">Analyzing your patterns...</h3>
                            <p className="text-slate-500 text-sm">Crunching focus times and completion rates.</p>
                        </div>
                    ) : (
                        <div className="prose prose-purple max-w-none">
                             <div className="markdown-content" dangerouslySetInnerHTML={renderMarkdown(insightText)} />
                        </div>
                    )}
                </div>

                {/* Footer Stats Strip */}
                <div className="p-4 bg-white border-t border-slate-100 flex justify-around text-center shrink-0">
                    <div>
                        <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Avg Focus</div>
                        <div className="text-lg font-bold text-slate-700 flex items-center justify-center gap-1">
                            <Clock className="w-4 h-4 text-blue-500" /> {dashboardStats.avgFocusTime}m
                        </div>
                    </div>
                    <div>
                        <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Score</div>
                        <div className="text-lg font-bold text-slate-700 flex items-center justify-center gap-1">
                            <TrendingUp className="w-4 h-4 text-green-500" /> {dashboardStats.focusScore}
                        </div>
                    </div>
                    <div>
                        <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Type</div>
                        <div className="text-lg font-bold text-slate-700 flex items-center justify-center gap-1">
                            <Brain className="w-4 h-4 text-purple-500" /> {user?.neuroType || 'General'}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
