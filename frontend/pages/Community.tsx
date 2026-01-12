
import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { useStore } from '../store';
import { User, MessageCircle, Send, Shield, Sparkles, AlertTriangle, Users } from 'lucide-react';
import { Button } from '../components/UI';

export const Community: React.FC = () => {
    const { theme, user, showNotification } = useStore();
    const [messages, setMessages] = useState<any[]>([]);
    const [input, setInput] = useState('');
    const [activeSpace, setActiveSpace] = useState<string>('General');
    const [isModerating, setIsModerating] = useState(false);

    // Auto-assign space based on neurotype
    useEffect(() => {
        const neuroType = user?.neuroType || 'General';
        setActiveSpace(neuroType === 'General' ? 'General' : `${neuroType} Circle`);

        // Initial mock messages
        setMessages([
            { id: 1, user: 'Anon_Zebra', text: 'Has anyone finished the Calculus module?', time: '10:30 AM', tags: ['Math'] },
            { id: 2, user: 'Anon_Fox', text: 'Yes! The visual examples really helped me.', time: '10:32 AM', tags: ['Helpful'] },
        ]);
    }, [user]);

    const handleSend = async () => {
        if (!input.trim()) return;
        setIsModerating(true);

        // Simulate Gemini Moderation
        await new Promise(resolve => setTimeout(resolve, 800));

        // Mock moderation check
        const blockedWords = ['hate', 'stupid', 'dumb', 'ugly'];
        if (blockedWords.some(word => input.toLowerCase().includes(word))) {
            showNotification("Gemini: Let's keep it positive! Please rephrase.", "error");
            setIsModerating(false);
            return;
        }

        setMessages([...messages, {
            id: Date.now(),
            user: `Anon_${user?.name?.split(' ')[0] || 'User'}`,
            text: input,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            tags: []
        }]);
        setInput('');
        setIsModerating(false);
    };

    const spaces = ['General', 'ADHD Circle', 'ASD Focus Group', 'Dyslexia Support'];

    return (
        <DashboardLayout>
            <div className="max-w-6xl mx-auto h-[85vh] flex flex-col md:flex-row gap-6">

                {/* Spaces Sidebar (Google Chat Style) */}
                <div className="w-full md:w-64 bg-white rounded-2xl shadow-sm border border-gray-200 flex flex-col overflow-hidden shrink-0">
                    <div className="p-4 border-b border-gray-100 bg-gray-50">
                        <h2 className="font-bold text-gray-800 text-sm uppercase tracking-wider">Spaces</h2>
                    </div>
                    <div className="flex-1 overflow-y-auto p-2 space-y-1">
                        {spaces.map(space => (
                            <button
                                key={space}
                                onClick={() => setActiveSpace(space)}
                                className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-colors flex items-center gap-3
                                    ${activeSpace === space ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}
                                `}
                            >
                                <div className={`w-2 h-2 rounded-full ${activeSpace === space ? 'bg-blue-500' : 'bg-gray-300'}`}></div>
                                {space}
                            </button>
                        ))}
                    </div>
                    <div className="p-4 bg-purple-50 m-2 rounded-xl border border-purple-100">
                        <div className="flex items-center gap-2 text-xs font-bold text-purple-700 mb-1">
                            <Sparkles className="w-3 h-3" /> AI Moderated
                        </div>
                        <p className="text-[10px] text-purple-600 leading-tight">
                            Gemini helps keep this space safe and positive for everyone.
                        </p>
                    </div>
                </div>

                {/* Chat Area */}
                <div className="flex-1 flex flex-col">
                    <div className="mb-4">
                        <h1 className="text-2xl font-bold mb-1 flex items-center gap-2" style={{ color: theme.primaryText }}>
                            <Users className="w-6 h-6" /> {activeSpace}
                        </h1>
                        <p className="text-sm text-gray-500 flex items-center gap-2">
                            <Shield className="w-4 h-4 text-green-500" /> Anonymous • Safe • Neuro-inclusive
                        </p>
                    </div>

                    <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-200 flex flex-col overflow-hidden">
                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50/50">
                            {messages.map((msg) => (
                                <div key={msg.id} className={`flex gap-4 ${msg.user.includes(user?.name?.split(' ')[0] || 'User') ? 'flex-row-reverse' : ''}`}>
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center shrink-0 shadow-sm border border-white">
                                        <User className="w-5 h-5 text-gray-500" />
                                    </div>
                                    <div className={`flex flex-col ${msg.user.includes(user?.name?.split(' ')[0] || 'User') ? 'items-end' : 'items-start'}`}>
                                        <div className="flex items-center gap-2 mb-1 px-1">
                                            <span className="font-bold text-xs text-gray-700">{msg.user}</span>
                                            <span className="text-[10px] text-gray-400">{msg.time}</span>
                                        </div>
                                        <div className={`p-3 rounded-2xl shadow-sm max-w-md text-sm leading-relaxed
                                            ${msg.user.includes(user?.name?.split(' ')[0] || 'User')
                                                ? 'bg-blue-600 text-white rounded-tr-none'
                                                : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'}
                                        `}>
                                            {msg.text}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Input */}
                        <div className="p-4 bg-white border-t border-gray-100">
                            <div className="flex gap-3 relative">
                                <input
                                    type="text"
                                    className="flex-1 bg-gray-100 rounded-full px-5 py-3 outline-none focus:ring-2 focus:ring-blue-100 transition-all text-sm"
                                    placeholder={`Message ${activeSpace}...`}
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                    disabled={isModerating}
                                />
                                <Button onPress={handleSend} className="!rounded-full !w-12 !h-12 !p-0 flex items-center justify-center shadow-md" isDisabled={isModerating}>
                                    {isModerating ? <Sparkles className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5 ml-0.5" />}
                                </Button>
                            </div>
                            <div className="text-center mt-2 text-[10px] text-gray-400">
                                Messages are anonymized and moderated for positivity.
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};
