
import React, { useState, useRef, useEffect } from 'react';
import { Button } from '../components/UI';
import { Search, Image, FileText, Mic, ArrowUp, Edit, Trash2, Upload, HelpCircle, Plus, Bell, User as UserIcon, Bot, RefreshCcw, Volume2 } from 'lucide-react';
import { useStore } from '../store';
import { Sidebar } from '../components/Sidebar';
import { speak } from '../utils/speech';

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
}

export const Insights: React.FC = () => {
  const { user, isTTSEnabled } = useStore();
  const date = new Date();
  const timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  const dateStr = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  // Chat State
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const startNewChat = () => {
    setMessages([]);
    setInputValue('');
  };

  const handleSendMessage = async (text: string = inputValue) => {
    if (!text.trim()) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', text: text };

    // Prepare history for backend (map frontend message format to Gemini content format)
    // We send previous messages to maintain context
    const historyPayload = messages.map(msg => ({
      role: msg.role,
      parts: [{ text: msg.text }]
    }));

    // Add current message to payload
    historyPayload.push({
      role: 'user',
      parts: [{ text: text }]
    });

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Create a placeholder for the model response
      const modelMsgId = (Date.now() + 1).toString();
      setMessages(prev => [...prev, { id: modelMsgId, role: 'model', text: '' }]);

      // Call Backend Proxy instead of Direct API
      const response = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ contents: historyPayload }),
      });

      if (!response.ok) throw new Error("Backend connection failed");
      if (!response.body) throw new Error("No response body");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullText = '';
      let done = false;

      while (!done) {
        const { value, done: doneReading } = await reader.read();
        done = doneReading;

        if (value) {
          const chunkText = decoder.decode(value, { stream: true });
          fullText += chunkText;

          setMessages(prev => prev.map(msg =>
            msg.id === modelMsgId ? { ...msg, text: fullText } : msg
          ));
        }
      }

      // Auto-speak the response if TTS is enabled globally
      if (fullText && isTTSEnabled) {
        speak(fullText, true);
      }

    } catch (error) {
      console.error("Chat Error:", error);
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: "I'm having trouble connecting to the server right now." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="min-h-screen bg-[#e5e5e5] flex">
      <Sidebar />

      {/* Inner Container */}
      <div className="flex-1 flex overflow-hidden h-screen relative">

        {/* Inner Sidebar - Chat List */}
        <div className="w-80 bg-[#7fbaff] flex flex-col p-4 border-r border-blue-300 hidden xl:flex">

          <div
            className="flex items-center gap-2 mb-6 text-black font-bold text-lg px-2 cursor-pointer hover:opacity-80 transition-opacity"
            onClick={startNewChat}
            role="button"
            tabIndex={0}
            aria-label="Start new chat"
          >
            <div className="w-6 h-6 bg-[#007bff] rounded-full flex items-center justify-center">
              <div className="w-3 h-3 bg-white rounded-full relative">
                <div className="absolute top-0 right-0 w-1.5 h-1.5 bg-[#007bff] rounded-full"></div>
              </div>
            </div>
            New Chat
            <Edit className="ml-auto w-5 h-5" />
          </div>

          <div className="mb-6 relative">
            <Search className="absolute left-3 top-2.5 text-black w-4 h-4" />
            <input
              type="text"
              placeholder="Search Chats"
              className="w-full bg-transparent border border-black/10 rounded-lg pl-9 pr-3 py-2 text-sm placeholder-black font-medium focus:outline-none focus:bg-white/10"
            />
          </div>

          <div className="space-y-4 mb-8">
            <div className="flex items-center gap-3 text-black font-medium cursor-pointer hover:bg-white/10 p-2 rounded">
              <Image className="w-5 h-5" /> Images
            </div>
            <div className="flex items-center gap-3 text-black font-medium cursor-pointer hover:bg-white/10 p-2 rounded">
              <FileText className="w-5 h-5" /> Documents
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            <div className="text-xs font-bold text-black/50 mb-2 uppercase">Recent</div>
            <div className="py-2 px-2 text-sm font-medium text-black truncate bg-white/20 rounded cursor-pointer">
              Current Session
            </div>
          </div>

        </div>

        {/* Main Chat Area */}
        <div className="flex-1 bg-white flex flex-col relative">

          {/* Top Bar */}
          <div className="flex justify-between items-center p-6 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <span className="font-bold text-xl">NeuroPath AI</span>
              <ArrowUp className="w-4 h-4 rotate-180 text-gray-400" />

              <div className="flex gap-4 ml-8 text-gray-500 hidden md:flex">
                <Upload className="w-5 h-5 cursor-pointer hover:text-black" />
                <HelpCircle className="w-5 h-5 cursor-pointer hover:text-black" />
                <Trash2 className="w-5 h-5 cursor-pointer hover:text-black" onClick={startNewChat} />
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="relative cursor-pointer">
                <Bell className="text-gray-500 w-6 h-6" />
              </div>

              <div className="flex flex-col items-end border-r border-gray-300 pr-6 hidden sm:flex">
                <span className="text-[#007bff] font-bold text-sm">{timeStr}</span>
                <span className="text-xs text-gray-500 font-semibold">{dateStr}</span>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                  <div className="text-sm font-bold text-gray-900">{user?.name || 'User'}</div>
                  <div className="text-xs text-gray-500">Computer Science</div>
                </div>
                <img
                  src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name || 'User'}`}
                  alt="Profile"
                  className="w-10 h-10 rounded-full bg-gray-200 border border-white shadow-sm"
                />
              </div>
            </div>
          </div>

          {/* Content Area - Scrollable */}
          <div className="flex-1 overflow-y-auto p-6 md:p-12 scroll-smooth">
            <div className="max-w-4xl mx-auto w-full h-full flex flex-col">

              {/* Empty State: Welcome Screen */}
              {messages.length === 0 ? (
                <div className="flex-1 flex flex-col justify-center animate-in fade-in duration-500">
                  <h1 className="text-5xl font-bold mb-2">Hello , <span className="font-extrabold text-[#007bff]">{user?.name || 'Student'}</span></h1>
                  <h2 className="text-4xl font-medium text-gray-900 mb-8">How can I help you today?</h2>
                  <div className="flex items-center gap-2 text-gray-400 mb-12">
                    <Plus className="w-5 h-5" /> Suggested Prompts
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
                    {[
                      { title: "Study Plan", subtitle: "Create a schedule for exams", prompt: "Create a study plan for my upcoming Data Structures exam next week." },
                      { title: "Explain Concept", subtitle: "Simplify Binary Trees", prompt: "Explain Binary Search Trees like I'm 10 years old." },
                      { title: "Debug Help", subtitle: "Find errors in my code", prompt: "I have a syntax error in my Python loop, can you help me find it?" }
                    ].map((item, i) => (
                      <div
                        key={i}
                        onClick={() => handleSendMessage(item.prompt)}
                        className="bg-[#f3f4f6] p-6 rounded-2xl h-40 flex flex-col justify-between cursor-pointer hover:bg-[#e5e7eb] hover:scale-[1.02] transition-all"
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(item.prompt)}
                      >
                        <div>
                          <h3 className="font-bold text-lg mb-1 text-gray-800">{item.title}</h3>
                          <p className="text-sm text-gray-500">{item.subtitle}</p>
                        </div>
                        <div className="flex justify-between items-center text-gray-400 text-xs">
                          <span>Prompt</span>
                          <div className="bg-white p-1 rounded-full shadow-sm">
                            <ArrowUp className="w-4 h-4 text-black rotate-45" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                /* Active Chat History */
                <div className="flex-1 flex flex-col gap-6 pb-20" role="log" aria-live="polite">
                  {messages.map((msg, idx) => (
                    <div
                      key={msg.id}
                      className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      {msg.role === 'model' && (
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center shrink-0 mt-1">
                          <Bot className="w-5 h-5 text-white" />
                        </div>
                      )}

                      <div
                        className={`
                             max-w-[80%] rounded-2xl p-4 text-base leading-relaxed shadow-sm relative group
                             ${msg.role === 'user'
                            ? 'bg-[#007bff] text-white rounded-tr-none'
                            : 'bg-[#f3f4f6] text-gray-800 rounded-tl-none border border-gray-200'}
                           `}
                      >
                        {/* TTS Button for individual messages */}
                        <button
                          onClick={() => speak(msg.text, true)}
                          className={`absolute -top-3 ${msg.role === 'user' ? '-left-3' : '-right-3'} p-1.5 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity bg-white text-[#007bff]`}
                          aria-label="Read message"
                        >
                          <Volume2 className="w-3 h-3" />
                        </button>

                        {/* Simple markdown-like rendering for bullet points */}
                        {msg.text.split('\n').map((line, i) => (
                          <p key={i} className={`min-h-[1rem] ${line.trim().startsWith('-') || line.trim().startsWith('*') ? 'ml-4' : ''}`}>
                            {line || <br />}
                          </p>
                        ))}
                      </div>

                      {msg.role === 'user' && (
                        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center shrink-0 mt-1">
                          <UserIcon className="w-5 h-5 text-gray-600" />
                        </div>
                      )}
                    </div>
                  ))}

                  {isLoading && (
                    <div className="flex gap-4 justify-start">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center shrink-0">
                        <RefreshCcw className="w-4 h-4 text-white animate-spin" />
                      </div>
                      <div className="bg-[#f3f4f6] rounded-2xl p-4 rounded-tl-none border border-gray-200 flex items-center gap-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>
          </div>

          {/* Input Bar Area */}
          <div className="p-6 bg-white sticky bottom-0 z-10">
            <div className="max-w-4xl mx-auto w-full relative">
              <div className={`border-2 transition-colors rounded-full p-2 pl-4 flex items-center bg-white shadow-xl ${isLoading ? 'border-gray-200 opacity-80' : 'border-gray-900'}`}>
                <Plus className="w-8 h-8 bg-gray-100 text-gray-600 rounded-full p-2 mr-2 cursor-pointer hover:bg-gray-200 transition-colors" />

                <input
                  type="text"
                  placeholder={isLoading ? "NeuroPath AI is thinking..." : "Message NeuroPath AI..."}
                  className="flex-1 outline-none text-lg placeholder-gray-400 bg-transparent px-2"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={isLoading}
                  aria-label="Message Input"
                />

                <div className="flex items-center gap-3 pr-2">
                  <Mic className="w-6 h-6 text-gray-400 cursor-pointer hover:text-gray-800 transition-colors" />
                  <button
                    onClick={() => handleSendMessage()}
                    disabled={!inputValue.trim() || isLoading}
                    className={`
                            w-10 h-10 rounded-full flex items-center justify-center transition-all
                            ${inputValue.trim() && !isLoading ? 'bg-black text-white hover:scale-105' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}
                          `}
                    aria-label="Send Message"
                  >
                    <ArrowUp className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="text-center mt-3 text-xs text-gray-400 font-medium">
                NeuroPath AI can make mistakes. Check important info.
              </div>
            </div>

            <div className="absolute bottom-6 right-8 hidden xl:block">
              <HelpCircle className="w-10 h-10 bg-black text-white rounded-full p-2 shadow-xl hover:scale-110 transition-transform cursor-pointer" />
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
