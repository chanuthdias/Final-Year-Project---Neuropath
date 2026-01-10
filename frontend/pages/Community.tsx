
import React, { useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { useStore } from '../store';
import { User, MessageCircle, Send, Shield } from 'lucide-react';
import { Button } from '../components/UI';

export const Community: React.FC = () => {
    const { theme, user } = useStore();
    const [messages, setMessages] = useState([
        { id: 1, user: 'Anon_Zebra', text: 'Has anyone finished the Calculus module?', time: '10:30 AM', tags: ['Math'] },
        { id: 2, user: 'Anon_Fox', text: 'Yes! The visual examples really helped me.', time: '10:32 AM', tags: ['Helpful'] },
    ]);
    const [input, setInput] = useState('');

    const handleSend = () => {
        if (!input.trim()) return;
        setMessages([...messages, {
            id: Date.now(),
            user: `Anon_${user?.name?.split(' ')[0] || 'User'}`,
            text: input,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            tags: []
        }]);
        setInput('');
    };

    return (
        <DashboardLayout>
            <div className="max-w-4xl mx-auto h-[80vh] flex flex-col">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold mb-1" style={{ color: theme.primaryText }}>Peer Community</h1>
                    <p className="text-lg flex items-center gap-2" style={{ color: theme.secondaryText }}>
                        <Shield className="w-5 h-5 text-green-500" /> Safe, anonymous space to chat.
                    </p>
                </div>

                <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-200 flex flex-col overflow-hidden">
                    <div className="bg-blue-50 p-4 border-b border-blue-100 flex justify-between items-center">
                        <span className="font-bold text-blue-800 flex items-center gap-2">
                            <MessageCircle className="w-5 h-5" /> General Chat
                        </span>
                        <span className="text-xs bg-white px-2 py-1 rounded-full text-blue-600 font-bold">3 Online</span>
                    </div>

                    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50/50">
                        {messages.map((msg) => (
                            <div key={msg.id} className="flex gap-4">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center shrink-0">
                                    <User className="w-5 h-5 text-gray-500" />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="font-bold text-sm text-gray-900">{msg.user}</span>
                                        <span className="text-[10px] text-gray-400">{msg.time}</span>
                                    </div>
                                    <div className="bg-white p-3 rounded-tr-xl rounded-br-xl rounded-bl-xl shadow-sm border border-gray-100 text-gray-700 text-sm">
                                        {msg.text}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="p-4 bg-white border-t border-gray-100">
                        <div className="flex gap-3">
                            <input 
                                type="text"
                                className="flex-1 bg-gray-100 rounded-full px-4 outline-none focus:ring-2 focus:ring-blue-100 transition-all"
                                placeholder="Type a message..."
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            />
                            <Button onPress={handleSend} className="!rounded-full !p-3">
                                <Send className="w-5 h-5" />
                            </Button>
                        </div>
                        <div className="text-center mt-2 text-[10px] text-gray-400">
                            Messages are moderated for safety. Be kind!
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};
