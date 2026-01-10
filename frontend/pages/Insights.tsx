
import React, { useState, useRef, useEffect } from 'react';
import { Search, Image, FileText, Mic, ArrowUp, Edit, Trash2, Upload, HelpCircle, Plus, Bell, User as UserIcon, Maximize2, Minimize2, RefreshCcw, Eraser } from 'lucide-react';
import { useStore } from '../store';
import { Sidebar } from '../components/Sidebar';
import { speak } from '../utils/speech';
import { MessageBubble } from '../components/MessageBubble';

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp?: string;
}

export const Insights: React.FC = () => {
  const { user, isTTSEnabled, theme, accessibilitySettings } = useStore();
  const date = new Date();
  const timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  const dateStr = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  // Chat State
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isFocusMode, setIsFocusMode] = useState(false);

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

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: Message = { id: Date.now().toString(), role: 'user', text: text, timestamp };

    // ADHD Mode: Automatically append instructions to keep it short
    const isADHD = theme.name === 'ADHD' || accessibilitySettings.profile === 'adhd';
    let promptForBackend = text;
    if (isADHD) {
      promptForBackend += " (Note: Please keep your answer concise, under 150 words, and structure it with short paragraphs or bullet points for easier reading.)";
    }

    // Prepare history for backend
    const historyPayload = messages.map(msg => ({
      role: msg.role,
      parts: [{ text: msg.text }]
    }));

    // Add current message to payload with potential ADHD modifier
    historyPayload.push({
      role: 'user',
      parts: [{ text: promptForBackend }]
    });

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Create a placeholder for the model response
      const modelMsgId = (Date.now() + 1).toString();
      setMessages(prev => [...prev, { id: modelMsgId, role: 'model', text: '', timestamp: '' }]);

      // Call Backend Proxy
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
            msg.id === modelMsgId ? { ...msg, text: fullText, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) } : msg
          ));
        }
      }

      // Auto-speak the response if TTS is enabled globally
      if (fullText && isTTSEnabled) {
        speak(fullText, true);
      }

    } catch (error) {
      console.error("Chat Error:", error);
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: "I'm having trouble connecting to the server right now. Please try again in a moment.", timestamp: new Date().toLocaleTimeString() }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSimplify = (originalText: string) => {
    const prompt = `Can you rewrite the following explanation to be much shorter, simpler, and easier to understand? \n\n"${originalText.substring(0, 500)}..."`;
    handleSendMessage(prompt);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="min-h-screen bg-[#e5e5e5] flex transition-all duration-500">

      {/* Conditionally render sidebar based on Focus Mode */}
      {!isFocusMode && <Sidebar />}

      {/* Inner Container */}
      <div className="flex-1 flex overflow-hidden h-screen relative">

        {/* Inner Sidebar - Chat List (Hide in Focus Mode) */}
        {!isFocusMode && (
          <div className="w-80 bg-[#7fbaff] flex flex-col p-4 border-r border-blue-300 hidden xl:flex">
            {/* Existing sidebar content */}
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
        )}

        {/* Main Chat Area */}
        <div className="flex-1 bg-[#f8fafc] flex flex-col relative">

          {/* Top Bar */}
          <div className={`flex justify-between items-center p-4 md:p-6 border-b border-gray-100 bg-white shadow-sm z-20 ${isFocusMode ? 'sticky top-0' : ''}`}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-lg">AI</span>
              </div>
              <div>
                <span className="font-bold text-lg md:text-xl text-slate-800 block leading-tight">NeuroPath AI</span>
                <span className="text-xs text-slate-500 font-medium">Always here to help</span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Focus Mode Toggle */}
              <button
                onClick={() => setIsFocusMode(!isFocusMode)}
                className={`
                        flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold transition-all
                        ${isFocusMode ? 'bg-purple-100 text-purple-700 ring-2 ring-purple-500' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}
                    `}
                title={isFocusMode ? "Exit Focus Mode" : "Enter Focus Mode"}
              >
                {isFocusMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                <span className="hidden md:inline">{isFocusMode ? "Exit Focus" : "Focus Mode"}</span>
              </button>

              <div className="h-6 w-px bg-gray-200 hidden md:block"></div>

              <button onClick={startNewChat} className="text-gray-400 hover:text-red-500 transition-colors p-2" title="Clear Chat">
                <Eraser className="w-5 h-5" />
              </button>

              {!isFocusMode && (
                <div className="flex items-center gap-3 hidden md:flex">
                  <div className="text-right">
                    <div className="text-sm font-bold text-gray-900">{user?.name || 'User'}</div>
                    <div className="text-xs text-gray-500">Student</div>
                  </div>
                  <img
                    src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name || 'User'}`}
                    alt="Profile"
                    className="w-10 h-10 rounded-full bg-gray-100 border border-white shadow-sm"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Content Area - Scrollable */}
          <div className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth bg-[#f8fafc]">
            <div className="max-w-3xl mx-auto w-full h-full flex flex-col">

              {messages.length === 0 ? (
                <div className="flex-1 flex flex-col justify-center items-center text-center animate-in fade-in duration-500">
                  <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mb-6">
                    <span className="text-4xl">👋</span>
                  </div>
                  <h1 className="text-3xl md:text-4xl font-bold mb-3 text-slate-800">Hello, <span className="text-[#007bff]">{user?.name || 'Student'}</span></h1>
                  <p className="text-lg text-slate-500 mb-8 max-w-md">I'm your learning assistant. I can help explain topics, create study plans, or debug code.</p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-2xl">
                    {[
                      { title: "Study Plan", prompt: "Create a study plan for my upcoming Data Structures exam next week." },
                      { title: "Explain Concept", prompt: "Explain Binary Search Trees like I'm 10 years old." },
                      { title: "Debug Help", prompt: "I have a syntax error in my Python loop, can you help me find it?" },
                      { title: "Simplify Text", prompt: "I have a complex paragraph I need simplified." }
                    ].map((item, i) => (
                      <button
                        key={i}
                        onClick={() => handleSendMessage(item.prompt)}
                        className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-blue-300 hover:scale-[1.02] transition-all text-left"
                      >
                        <div className="font-bold text-slate-700 mb-1">{item.title}</div>
                        <div className="text-xs text-slate-400 truncate">{item.prompt}</div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex-1 pb-20 pt-4" role="log" aria-live="polite">
                  {messages.map((msg, idx) => (
                    <MessageBubble
                      key={msg.id}
                      message={msg}
                      onSimplify={msg.role === 'model' ? handleSimplify : undefined}
                    />
                  ))}

                  {isLoading && (
                    <div className="flex w-full mb-6 justify-start animate-pulse">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shrink-0 mr-3 mt-1 opacity-70">
                        <RefreshCcw className="w-4 h-4 text-white animate-spin" />
                      </div>
                      <div className="bg-white border border-gray-100 rounded-[20px] rounded-tl-sm p-4 shadow-sm flex items-center gap-1.5 h-12">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                        <span className="ml-2 text-xs text-gray-400 font-medium">Gemini is thinking...</span>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>
          </div>

          {/* Input Bar Area */}
          <div className="p-4 md:p-6 bg-white border-t border-gray-100 sticky bottom-0 z-10">
            <div className="max-w-3xl mx-auto w-full relative">
              <div className={`
                    border-2 transition-all rounded-[24px] p-2 pl-4 flex items-center bg-gray-50 
                    ${isLoading ? 'border-gray-100 opacity-80' : 'border-gray-200 focus-within:border-[#007bff] focus-within:bg-white focus-within:shadow-lg'}
                  `}>
                <Plus className="w-8 h-8 text-gray-400 p-1.5 cursor-pointer hover:bg-gray-200 rounded-full transition-colors mr-2" />

                <input
                  type="text"
                  placeholder={isLoading ? "Please wait..." : "Ask anything..."}
                  className="flex-1 outline-none text-base bg-transparent px-2 py-2 text-slate-700 placeholder-slate-400"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={isLoading}
                  aria-label="Message Input"
                />

                <div className="flex items-center gap-2 pr-2">
                  <Mic className="w-8 h-8 text-gray-400 p-1.5 cursor-pointer hover:bg-gray-200 rounded-full transition-colors" />
                  <button
                    onClick={() => handleSendMessage()}
                    disabled={!inputValue.trim() || isLoading}
                    className={`
                            w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-sm
                            ${inputValue.trim() && !isLoading ? 'bg-[#007bff] text-white hover:bg-blue-600 hover:scale-105' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}
                          `}
                    aria-label="Send Message"
                  >
                    <ArrowUp className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="text-center mt-3 text-[10px] text-gray-400 font-medium">
                NeuroPath AI can make mistakes. Please check important info.
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
