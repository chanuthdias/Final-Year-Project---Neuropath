import React, { useState, useEffect, useRef } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { useStore } from '../store';
import { User, MessageCircle, Send, Shield, Sparkles, AlertTriangle, Users, RefreshCcw } from 'lucide-react';
import { Button } from '../components/UI';
import { api } from '../utils/api';

export const Community: React.FC = () => {
    const { theme, user, showNotification } = useStore();
    const [messages, setMessages] = useState<any[]>([]);
    const [input, setInput] = useState('');
    const [activeSpace, setActiveSpace] = useState<string>('General');
    const [isModerating, setIsModerating] = useState(false);
    const [isLoadingMessages, setIsLoadingMessages] = useState(false);
    const [focusMode, setFocusMode] = useState(false);
    const accessibilitySettings = useStore(s => s.accessibilitySettings);
    const [spaces, setSpaces] = useState<any[]>([
        { id: 'General', name: 'General', messageCount: 0 },
        { id: 'ADHD Circle', name: 'ADHD Circle', messageCount: 0 },
        { id: 'ASD Focus Group', name: 'ASD Focus Group', messageCount: 0 },
        { id: 'Dyslexia Support', name: 'Dyslexia Support', messageCount: 0 },
        { id: 'Dyspraxia Hub', name: 'Dyspraxia Hub', messageCount: 0 },
        { id: 'Dyscalculia Zone', name: 'Dyscalculia Zone', messageCount: 0 },
    ]);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const pollRef = useRef<any>(null);

    // Auto-assign space based on neurotype
    useEffect(() => {
        const neuroType = user?.neuroType || 'General';
        const spaceMap: Record<string, string> = {
            'ADHD': 'ADHD Circle',
            'ASD': 'ASD Focus Group',
            'Dyslexia': 'Dyslexia Support',
            'Dyspraxia': 'Dyspraxia Hub',
            'Dyscalculia': 'Dyscalculia Zone',
            'General': 'General',
        };
        setActiveSpace(spaceMap[neuroType] || 'General');
        loadSpaces();
    }, [user]);

    // Load messages when space changes
    useEffect(() => {
        loadMessages();
        // Poll for new messages every 5 seconds
        pollRef.current = setInterval(loadMessages, 5000);
        return () => clearInterval(pollRef.current);
    }, [activeSpace]);

    // Auto-scroll
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const loadSpaces = async () => {
        try {
            const fetchedSpaces = await api.getPeerChatSpaces();
            setSpaces(fetchedSpaces);
        } catch (e) { /* use defaults */ }
    };

    const loadMessages = async () => {
        try {
            const msgs = await api.getPeerMessages(activeSpace);
            setMessages(msgs);
        } catch (e) {
            // Keep existing messages on error
        }
    };

    const handleSend = async () => {
        if (!input.trim()) return;
        setIsModerating(true);

        try {
            const result = await api.sendPeerMessage(activeSpace, input);

            if (result.moderated) {
                showNotification(result.reason || "Please rephrase your message.", "error");
                setIsModerating(false);
                return;
            }

            if (result.success && result.message) {
                setMessages(prev => [...prev, result.message]);
                setInput('');
            }
        } catch (e) {
            // Fallback: local-only message
            const blockedWords = ['hate', 'stupid', 'dumb', 'ugly', 'kill'];
            if (blockedWords.some(word => input.toLowerCase().includes(word))) {
                showNotification("Let's keep it positive! Please rephrase.", "error");
                setIsModerating(false);
                return;
            }

            setMessages(prev => [...prev, {
                id: Date.now(),
                user: `Anon_${user?.name?.split(' ')[0] || 'User'}`,
                text: input,
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                tags: [],
                space: activeSpace,
            }]);
            setInput('');
        } finally {
            setIsModerating(false);
        }
    };

    const myAnonName = `Anon_${user?.name?.split(' ')[0] || 'User'}`;

    return (
        <DashboardLayout>
            <div className="max-w-6xl mx-auto min-h-[70vh] sm:h-[85vh] flex flex-col md:flex-row gap-4 sm:gap-6">

                {/* Spaces Sidebar */}
                <div className="w-full md:w-64 rounded-2xl shadow-sm border flex flex-col overflow-hidden shrink-0" style={{ backgroundColor: theme.cardBg, borderColor: theme.progressTrack }}>
                    <div className="p-4 border-b" style={{ borderColor: theme.progressTrack, backgroundColor: theme.mainBg }}>
                        <h2 className="font-bold text-sm uppercase tracking-wider" style={{ color: theme.primaryText }}>Spaces</h2>
                    </div>
                    <div className="flex-1 overflow-y-auto p-2 space-y-1">
                        {spaces.map(space => (
                            <button
                                key={space.id}
                                onClick={() => setActiveSpace(space.id)}
                                className="w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-colors flex items-center gap-3"
                                style={{
                                    backgroundColor: activeSpace === space.id ? theme.highlight + '15' : 'transparent',
                                    color: activeSpace === space.id ? theme.highlight : theme.secondaryText
                                }}
                            >
                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: activeSpace === space.id ? theme.highlight : theme.progressTrack }}></div>
                                <span className="flex-1">{space.name}</span>
                                {space.messageCount > 0 && (
                                    <span className="text-[10px] px-1.5 py-0.5 rounded-full" style={{ backgroundColor: theme.highlight + '15', color: theme.highlight }}>
                                        {space.messageCount}
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>
                    <div className="p-4 m-2 rounded-xl border" style={{ backgroundColor: theme.highlight + '08', borderColor: theme.highlight + '20' }}>
                        <div className="flex items-center gap-2 text-xs font-bold mb-1" style={{ color: theme.highlight }}>
                            <Sparkles className="w-3 h-3" /> AI Moderated
                        </div>
                        <p className="text-[10px] leading-tight" style={{ color: theme.secondaryText }}>
                            Messages are checked for positivity and safety.
                        </p>
                    </div>
                </div>

                {/* Chat Area */}
                <div className="flex-1 flex flex-col">
                    <div className="mb-4">
                        <h1 className="text-2xl font-bold mb-1 flex items-center gap-2" style={{ color: theme.primaryText }}>
                            <Users className="w-6 h-6" style={{ color: theme.highlight }} /> {activeSpace}
                        </h1>
                        <p className="text-sm flex items-center gap-2" style={{ color: theme.secondaryText }}>
                            <Shield className="w-4 h-4 text-green-500" /> Anonymous • Safe • Neuro-inclusive
                        </p>
                        {/* Focus Mode for ADHD users */}
                        {(user?.neuroType === 'ADHD' || accessibilitySettings?.profile === 'ADHD') && (
                            <button
                                onClick={() => setFocusMode(!focusMode)}
                                className={`mt-2 flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${focusMode ? 'bg-orange-100 text-orange-700 border border-orange-200' : 'bg-gray-100 text-gray-500 border border-gray-200'}`}
                            >
                                {focusMode ? '🔇 Chat Muted (Focus Mode)' : '🔊 Mute Chat (Focus Mode)'}
                            </button>
                        )}
                    </div>

                    <div className="flex-1 rounded-2xl shadow-sm border flex flex-col overflow-hidden" style={{ backgroundColor: theme.cardBg, borderColor: theme.progressTrack }}>
                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-6" style={{ backgroundColor: theme.mainBg + '80' }}>
                            {focusMode ? (
                                <div className="flex-1 flex flex-col items-center justify-center py-20 text-center" style={{ color: theme.secondaryText }}>
                                    <div className="text-4xl mb-4">🧘</div>
                                    <h3 className="font-bold text-lg mb-2" style={{ color: theme.primaryText }}>Focus Mode Active</h3>
                                    <p className="text-sm max-w-xs">Chat is muted to help you concentrate. Click the Focus Mode button above to resume.</p>
                                </div>
                            ) : (
                                <>
                                    {isLoadingMessages && messages.length === 0 && (
                                        <div className="text-center py-10"><RefreshCcw className="w-6 h-6 animate-spin mx-auto" style={{ color: theme.highlight }} /></div>
                                    )}
                                    {messages.length === 0 && !isLoadingMessages && (
                                        <div className="text-center py-20" style={{ color: theme.secondaryText }}>
                                            <MessageCircle className="w-10 h-10 mx-auto mb-3 opacity-30" />
                                            <p className="font-medium">No messages yet</p>
                                            <p className="text-xs mt-1">Be the first to start a conversation!</p>
                                        </div>
                                    )}
                                    {messages.map((msg) => {
                                        const isMe = msg.user === myAnonName;
                                        return (
                                            <div key={msg.id} className={`flex gap-4 ${isMe ? 'flex-row-reverse' : ''}`}>
                                                <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm border border-white" style={{ background: `linear-gradient(135deg, ${theme.progressTrack}, ${theme.highlight}30)` }}>
                                                    <User className="w-5 h-5" style={{ color: theme.secondaryText }} />
                                                </div>
                                                <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                                                    <div className="flex items-center gap-2 mb-1 px-1">
                                                        <span className="font-bold text-xs" style={{ color: theme.primaryText }}>{msg.user}</span>
                                                        <span className="text-[10px]" style={{ color: theme.secondaryText }}>{msg.time}</span>
                                                    </div>
                                                    <div className={`p-3 rounded-2xl shadow-sm max-w-md text-sm leading-relaxed ${isMe ? 'rounded-tr-none' : 'rounded-tl-none'}`}
                                                        style={{
                                                            backgroundColor: isMe ? theme.highlight : theme.cardBg,
                                                            color: isMe ? 'white' : theme.primaryText,
                                                            border: isMe ? 'none' : `1px solid ${theme.progressTrack}`,
                                                        }}
                                                    >
                                                        {msg.text}
                                                    </div>
                                                    {msg.tags && msg.tags.length > 0 && (
                                                        <div className="flex gap-1 mt-1 px-1">
                                                            {msg.tags.map((tag: string, i: number) => (
                                                                <span key={i} className="text-[9px] px-1.5 py-0.5 rounded-full" style={{ backgroundColor: theme.highlight + '15', color: theme.highlight }}>{tag}</span>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                    <div ref={messagesEndRef} />
                                </>
                            )}
                        </div>

                        {/* Input */}
                        <div className="p-4 border-t" style={{ backgroundColor: theme.cardBg, borderColor: theme.progressTrack }}>
                            <div className="flex gap-3 relative">
                                <input
                                    type="text"
                                    className="flex-1 rounded-full px-5 py-3 outline-none focus:ring-2 transition-all text-sm"
                                    style={{ backgroundColor: theme.mainBg, color: theme.primaryText, ['--tw-ring-color' as any]: theme.highlight + '30' }}
                                    placeholder={`Message ${activeSpace}...`}
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                    disabled={isModerating}
                                />
                                <Button onPress={handleSend} className="!rounded-full !w-12 !h-12 !p-0 flex items-center justify-center shadow-md" isDisabled={isModerating || !input.trim()} style={{ backgroundColor: theme.highlight }}>
                                    {isModerating ? <Sparkles className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5 ml-0.5" />}
                                </Button>
                            </div>
                            <div className="text-center mt-2 text-[10px]" style={{ color: theme.secondaryText }}>
                                Messages are anonymized and moderated for positivity.
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};