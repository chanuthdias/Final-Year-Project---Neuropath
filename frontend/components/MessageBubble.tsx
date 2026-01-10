
import React, { useState } from 'react';
import { Copy, Volume2, ThumbsUp, ThumbsDown, Sparkles, Check, AlignLeft, Lightbulb, HelpCircle } from 'lucide-react';
import { renderMarkdown } from '../utils/textFormatting';
import { useStore } from '../store';
import { speak } from '../utils/speech';

export type ChatAction = 'simplify' | 'shorter' | 'examples' | 'quiz';

interface MessageBubbleProps {
    message: { id: string; role: 'user' | 'model'; text: string; timestamp?: string };
    onAction?: (action: ChatAction, text: string) => void;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message, onAction }) => {
    const { theme, accessibilitySettings } = useStore();
    const [copied, setCopied] = useState(false);
    const [feedback, setFeedback] = useState<'up' | 'down' | null>(null);

    const isUser = message.role === 'user';
    const isModel = message.role === 'model';

    // Neuro-specific visual tweaks
    const isDyslexic = accessibilitySettings.readableFont || theme.name === 'Dyslexia';
    const isASD = theme.name === 'ASD';

    const handleCopy = () => {
        navigator.clipboard.writeText(message.text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300 group`}>
            {/* Avatar for Gemini */}
            {isModel && (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shrink-0 mr-3 shadow-sm mt-1">
                    <span className="text-white font-bold text-xs">G</span>
                </div>
            )}

            <div className={`flex flex-col max-w-[90%] md:max-w-[75%]`}>
                <div
                    className={`
                        relative px-5 py-4 shadow-sm text-base transition-all duration-300
                        ${isUser
                            ? 'bg-[#007bff] text-white rounded-[20px] rounded-tr-sm'
                            : 'bg-white text-slate-800 border border-slate-100 rounded-[20px] rounded-tl-sm hover:shadow-md'
                        }
                        ${isDyslexic ? 'font-dyslexic' : ''}
                    `}
                >
                    {/* Content */}
                    {isModel ? (
                        <div
                            className={`markdown-content ${isASD ? '!font-normal !not-italic' : ''}`}
                            dangerouslySetInnerHTML={renderMarkdown(message.text)}
                            style={isASD ? { fontWeight: 400, fontStyle: 'normal' } : {}}
                        />
                    ) : (
                        <p className="whitespace-pre-wrap leading-relaxed">{message.text}</p>
                    )}
                </div>

                {/* Metadata & Hover Actions */}
                <div className={`flex items-center mt-1.5 gap-2 px-1 ${isUser ? 'justify-end' : 'justify-start'}`}>
                    <span className="text-[10px] text-gray-400 font-medium">
                        {message.timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>

                    {isModel && message.text && (
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                            {/* Read Aloud */}
                            <button onClick={() => speak(message.text, true)} className="p-1.5 hover:bg-gray-200 rounded-full text-gray-400 hover:text-[#007bff] transition-colors" title="Read Aloud" aria-label="Read Aloud">
                                <Volume2 className="w-3.5 h-3.5" />
                            </button>

                            {/* Copy */}
                            <button onClick={handleCopy} className="p-1.5 hover:bg-gray-200 rounded-full text-gray-400 hover:text-[#007bff] transition-colors" title="Copy to clipboard" aria-label="Copy">
                                {copied ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>

                            {/* Feedback */}
                            <div className="h-3 w-px bg-gray-300 mx-1"></div>
                            <button onClick={() => setFeedback('up')} className={`p-1.5 hover:bg-gray-200 rounded-full transition-colors ${feedback === 'up' ? 'text-green-500' : 'text-gray-400 hover:text-green-500'}`}>
                                <ThumbsUp className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => setFeedback('down')} className={`p-1.5 hover:bg-gray-200 rounded-full transition-colors ${feedback === 'down' ? 'text-red-500' : 'text-gray-400 hover:text-red-500'}`}>
                                <ThumbsDown className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    )}
                </div>

                {/* Refinement Chips (Visible for Model) */}
                {isModel && onAction && (
                    <div className="flex flex-wrap gap-2 mt-2 animate-in fade-in slide-in-from-top-1 duration-500 delay-100">
                        <button
                            onClick={() => onAction('simplify', message.text)}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-full text-xs font-medium transition-colors border border-purple-100"
                        >
                            <Sparkles className="w-3 h-3" /> Simplify
                        </button>
                        <button
                            onClick={() => onAction('shorter', message.text)}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-full text-xs font-medium transition-colors border border-blue-100"
                        >
                            <AlignLeft className="w-3 h-3" /> Shorter
                        </button>
                        <button
                            onClick={() => onAction('examples', message.text)}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-full text-xs font-medium transition-colors border border-amber-100"
                        >
                            <Lightbulb className="w-3 h-3" /> Examples
                        </button>
                        <button
                            onClick={() => onAction('quiz', message.text)}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-full text-xs font-medium transition-colors border border-emerald-100"
                        >
                            <HelpCircle className="w-3 h-3" /> Quiz me
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};
