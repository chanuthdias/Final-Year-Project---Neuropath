import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useStore } from '../store';
import { Bot, X, Send, RefreshCcw, Minimize2, History, Trash2, Plus, ChevronLeft, Pencil } from 'lucide-react';
import { speak } from '../utils/speech';
import { MessageBubble, ChatAction } from './MessageBubble';
import { api } from '../utils/api';

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp?: string;
}

interface ChatSession {
  sessionId: string;
  title: string;
  messages: Message[];
  updatedAt?: string;
}

// Keys for localStorage persistence
const LS_CURRENT_MESSAGES = 'neuroPath_currentChatMessages';
const LS_CURRENT_SESSION_ID = 'neuroPath_currentChatSessionId';
const LS_CHAT_SESSIONS = 'neuroPath_chatSessions';

export const ChatWidget: React.FC = () => {
  const {
    isChatWidgetOpen, toggleChatWidget, user, isTTSEnabled, theme,
    accessibilitySettings, pathVector, mood, lastCompletionEvent,
    dashboardStats
  } = useStore();

  // Load messages from localStorage on mount (survives tab switches)
  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const saved = localStorage.getItem(LS_CURRENT_MESSAGES);
      if (saved) return JSON.parse(saved);
    } catch { }
    return [];
  });
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [chatSessions, setChatSessions] = useState<ChatSession[]>(() => {
    try {
      const saved = localStorage.getItem(LS_CHAT_SESSIONS);
      if (saved) return JSON.parse(saved);
    } catch { }
    return [];
  });
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(() => {
    return localStorage.getItem(LS_CURRENT_SESSION_ID);
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const prevCompletionEvent = useRef(lastCompletionEvent);

  const upsertSessionLocal = (session: ChatSession) => {
    setChatSessions(prev => {
      const updated = [session, ...prev.filter(s => s.sessionId !== session.sessionId)].slice(0, 30);
      localStorage.setItem(LS_CHAT_SESSIONS, JSON.stringify(updated));
      return updated;
    });
  };

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading, isChatWidgetOpen]);

  // Persist messages to localStorage on EVERY change
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem(LS_CURRENT_MESSAGES, JSON.stringify(messages));
    }
  }, [messages]);

  // Persist session ID
  useEffect(() => {
    if (currentSessionId) {
      localStorage.setItem(LS_CURRENT_SESSION_ID, currentSessionId);
    } else {
      localStorage.removeItem(LS_CURRENT_SESSION_ID);
    }
  }, [currentSessionId]);

  // On first open — add greeting if empty
  useEffect(() => {
    if (isChatWidgetOpen && messages.length === 0) {
      const greeting: Message = {
        id: 'init',
        role: 'model',
        text: `Hi ${user?.name || 'there'}! I'm NeuroPath AI, adapted for your ${user?.neuroType || 'learning'} profile. How can I help you today?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages([greeting]);
    }
    if (isChatWidgetOpen) {
      loadChatHistoryFromDB();
    }
  }, [isChatWidgetOpen]);

  // Burnout check
  useEffect(() => {
    if (dashboardStats.avgFocusTime > 0 && dashboardStats.focusTimeToday < dashboardStats.avgFocusTime * 0.3) {
      const timer = setTimeout(() => {
        const alreadyChecked = messages.some(m => m.text.includes("studied a bit less"));
        if (!alreadyChecked) {
          setMessages(prev => [...prev, {
            id: 'burnout-check', role: 'model',
            text: "I noticed you've studied a bit less today than usual. No pressure — is everything okay?",
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }]);
        }
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [dashboardStats.focusTimeToday]);

  // Positive reinforcement
  useEffect(() => {
    if (lastCompletionEvent > prevCompletionEvent.current) {
      prevCompletionEvent.current = lastCompletionEvent;
      triggerPraiseGenerator();
    }
  }, [lastCompletionEvent]);

  const loadChatHistoryFromDB = async () => {
    try {
      const sessions = await api.getChatHistory();
      if (sessions && sessions.length > 0) {
        const mergedMap = new Map<string, ChatSession>();
        [...chatSessions, ...sessions].forEach((session: ChatSession) => {
          if (session?.sessionId) mergedMap.set(session.sessionId, session);
        });
        const merged = Array.from(mergedMap.values()).sort((a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime());
        setChatSessions(merged);
        localStorage.setItem(LS_CHAT_SESSIONS, JSON.stringify(merged));
      }
    } catch (e) { }
  };

  const saveToDB = useCallback(async (msgs: Message[], forcedTitle?: string) => {
    if (msgs.length <= 1) return;
    const title = forcedTitle || chatSessions.find(s => s.sessionId === currentSessionId)?.title || msgs.find(m => m.role === 'user')?.text?.slice(0, 50) || 'Chat Session';
    try {
      const res = await api.saveChatSession(currentSessionId, msgs, title);
      const resolvedId = res.sessionId || currentSessionId || Date.now().toString();
      if (resolvedId !== currentSessionId) setCurrentSessionId(resolvedId);
      upsertSessionLocal({ sessionId: resolvedId, title, messages: msgs, updatedAt: new Date().toISOString() });
    } catch (e) {
      const fallbackId = currentSessionId || Date.now().toString();
      if (!currentSessionId) setCurrentSessionId(fallbackId);
      upsertSessionLocal({ sessionId: fallbackId, title, messages: msgs, updatedAt: new Date().toISOString() });
    }
  }, [currentSessionId, chatSessions]);

  const loadSession = (session: ChatSession) => {
    setMessages(session.messages);
    setCurrentSessionId(session.sessionId);
    setShowHistory(false);
    localStorage.setItem(LS_CURRENT_MESSAGES, JSON.stringify(session.messages));
    localStorage.setItem(LS_CURRENT_SESSION_ID, session.sessionId);
  };

  const renameSession = async (session: ChatSession) => {
    const title = window.prompt('Rename chat', session.title);
    if (!title || title.trim() === session.title) return;
    const updatedSession = { ...session, title: title.trim(), updatedAt: new Date().toISOString() };
    upsertSessionLocal(updatedSession);
    try { await api.saveChatSession(session.sessionId, session.messages, title.trim()); } catch { }
  };

  const deleteSession = async (sessionId: string) => {
    try { await api.deleteChatSession(sessionId); } catch { }
    const updated = chatSessions.filter(s => s.sessionId !== sessionId);
    setChatSessions(updated);
    localStorage.setItem(LS_CHAT_SESSIONS, JSON.stringify(updated));
    if (currentSessionId === sessionId) startNewChat();
  };

  const startNewChat = () => {
    if (messages.length > 1) {
      const title = chatSessions.find(s => s.sessionId === currentSessionId)?.title || messages.find(m => m.role === 'user')?.text?.slice(0, 50) || 'Chat Session';
      const archivedId = currentSessionId || Date.now().toString();
      upsertSessionLocal({ sessionId: archivedId, title, messages, updatedAt: new Date().toISOString() });
      saveToDB(messages, title);
    }
    const greeting: Message = {
      id: `init-${Date.now()}`,
      role: 'model',
      text: `Hi ${user?.name || 'there'}! Starting a fresh conversation. How can I help?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages([greeting]);
    setCurrentSessionId(null);
    setShowHistory(false);
    localStorage.setItem(LS_CURRENT_MESSAGES, JSON.stringify([greeting]));
    localStorage.removeItem(LS_CURRENT_SESSION_ID);
  };

  const triggerPraiseGenerator = async () => {
    const prompt = `The user just completed a learning module! Mood: ${mood || 'Neutral'}. Profile: ${user?.neuroType || 'General'}. Give 1 short praise sentence.`;
    try {
      const response = await fetch('/api/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
        body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }] }),
      });
      if (response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let fullText = '';
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          fullText += decoder.decode(value, { stream: true });
        }
        if (fullText) {
          setMessages(prev => [...prev, {
            id: `praise-${Date.now()}`, role: 'model', text: "🎉 " + fullText,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }]);
          if (isTTSEnabled) speak(fullText, true);
        }
      }
    } catch (e) { }
  };

  const handleSendMessage = async (text: string = inputValue) => {
    if (!text.trim()) return;
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: Message = { id: Date.now().toString(), role: 'user', text, timestamp };

    const neuroType = user?.neuroType || accessibilitySettings.profile || 'General';
    let promptForBackend = text;
    if (neuroType === 'ADHD') promptForBackend += " (Keep concise, under 100 words)";
    if (neuroType === 'Dyslexia') promptForBackend += " (Use simple words, short sentences)";
    if (neuroType === 'ASD') promptForBackend += " (Be literal and precise, avoid idioms)";

    const historyPayload = messages.filter(m => m.id !== 'init').map(msg => ({
      role: msg.role, parts: [{ text: msg.text }]
    }));
    historyPayload.push({ role: 'user', parts: [{ text: promptForBackend }] });

    const moodInstruction = mood ? `User is feeling ${mood}. Adjust tone accordingly.` : '';
    const systemContext = `NeuroType: ${neuroType}. Pacing: ${pathVector.pacing > 0.6 ? 'Fast, concise' : 'Detailed'}. Sensory: ${pathVector.sensory_load < 0.4 ? 'Low (Calm)' : 'Standard'}. ${moodInstruction}`;

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInputValue('');
    setIsLoading(true);

    try {
      const modelMsgId = (Date.now() + 1).toString();
      setMessages(prev => [...prev, { id: modelMsgId, role: 'model', text: '', timestamp: '' }]);
      const response = await fetch('/api/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
        body: JSON.stringify({ contents: historyPayload, systemContext }),
      });
      if (!response.ok) throw new Error("Connection failed");
      if (!response.body) throw new Error("No body");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullText = '';
      let done = false;
      while (!done) {
        const { value, done: d } = await reader.read();
        done = d;
        if (value) {
          fullText += decoder.decode(value, { stream: true });
          setMessages(prev => prev.map(msg => msg.id === modelMsgId ? { ...msg, text: fullText, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) } : msg));
        }
      }
      if (fullText && isTTSEnabled) speak(fullText, true);

      // Save to DB after every complete exchange
      const finalMessages = [...updatedMessages, { id: modelMsgId, role: 'model' as const, text: fullText, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }];
      saveToDB(finalMessages);

    } catch (error) {
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: "I'm having trouble connecting right now.", timestamp: new Date().toLocaleTimeString() }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAction = (action: ChatAction, text: string) => {
    const prompts: Record<string, string> = {
      simplify: "Simplify the previous answer like I'm 12 years old.",
      shorter: "Summarize the previous answer into bullet points.",
      examples: "Give me 3 real-world examples related to that.",
      quiz: "Quiz me on the previous topic with 3 questions.",
    };
    if (prompts[action]) handleSendMessage(prompts[action]);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); }
  };

  return (
    <>
      <button
        id="chat-widget-btn"
        onClick={toggleChatWidget}
        className="fixed z-[60] w-12 h-12 sm:w-14 sm:h-14 rounded-full shadow-xl flex items-center justify-center transition-all duration-300 hover:scale-105"
        style={{ backgroundColor: isChatWidgetOpen ? '#EF4444' : theme.highlight, bottom: 'calc(1.5rem + env(safe-area-inset-bottom, 0px))', right: '1.5rem' }}
      >
        {isChatWidgetOpen ? <X className="text-white w-6 h-6 sm:w-7 sm:h-7" /> : <Bot className="text-white w-6 h-6 sm:w-7 sm:h-7" />}
      </button>

      {isChatWidgetOpen && (
        <div className="fixed right-2 sm:right-6 w-[calc(100vw-1rem)] sm:w-[90vw] md:w-[420px] h-[65vh] sm:h-[70vh] max-h-[620px] rounded-2xl shadow-2xl z-[50] flex flex-col overflow-hidden animate-in slide-in-from-bottom-10 fade-in duration-300 border ring-1 ring-black/5" style={{ backgroundColor: theme.cardBg, borderColor: theme.progressTrack, bottom: 'calc(5rem + env(safe-area-inset-bottom, 0px))' }}>

          {/* Header */}
          <div className="p-4 flex justify-between items-center text-white shrink-0 shadow-sm" style={{ background: `linear-gradient(135deg, ${theme.highlight}, ${theme.highlight}dd)` }}>
            <div className="flex items-center gap-2">
              <div className="bg-white/20 p-1.5 rounded-lg"><Bot className="w-5 h-5 text-white" /></div>
              <div>
                <span className="font-bold text-sm block leading-none mb-0.5">NeuroPath AI</span>
                <span className="text-[10px] opacity-80">{user?.neuroType || 'General'} Mode</span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => setShowHistory(!showHistory)} className="hover:bg-white/10 p-1.5 rounded-lg transition-colors" title="Chat History"><History className="w-4 h-4" /></button>
              <button onClick={startNewChat} className="hover:bg-white/10 p-1.5 rounded-lg transition-colors" title="New Chat"><Plus className="w-4 h-4" /></button>
              <button onClick={toggleChatWidget} className="hover:bg-white/10 p-1.5 rounded-lg transition-colors"><Minimize2 className="w-4 h-4" /></button>
            </div>
          </div>

          {showHistory ? (
            <div className="flex-1 overflow-y-auto" style={{ backgroundColor: theme.mainBg }}>
              <div className="p-3 border-b flex items-center gap-2" style={{ borderColor: theme.progressTrack }}>
                <button onClick={() => setShowHistory(false)} className="p-1 rounded hover:bg-gray-100"><ChevronLeft className="w-4 h-4" /></button>
                <h3 className="font-bold text-sm" style={{ color: theme.primaryText }}>Previous Chats</h3>
              </div>
              {chatSessions.length === 0 ? (
                <div className="p-8 text-center text-sm" style={{ color: theme.secondaryText }}>No saved chats yet</div>
              ) : chatSessions.map(session => (
                <div key={session.sessionId} className="p-3 border-b cursor-pointer hover:opacity-80 flex justify-between items-center group" style={{ borderColor: theme.progressTrack + '40' }} onClick={() => loadSession(session)}>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate" style={{ color: theme.primaryText }}>{session.title}</div>
                    <div className="text-[10px]" style={{ color: theme.secondaryText }}>{session.messages?.length || 0} messages</div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={(e) => { e.stopPropagation(); renameSession(session); }} className="p-1 rounded opacity-0 group-hover:opacity-100 hover:text-blue-500"><Pencil className="w-3.5 h-3.5" /></button>
                    <button onClick={(e) => { e.stopPropagation(); deleteSession(session.sessionId); }} className="p-1 rounded opacity-0 group-hover:opacity-100 hover:text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto p-4" style={{ backgroundColor: theme.mainBg }}>
                {messages.map((msg) => (
                  <MessageBubble key={msg.id} message={msg} onAction={msg.role === 'model' ? handleAction : undefined} />
                ))}
                {isLoading && (
                  <div className="flex gap-2 justify-start items-center">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm" style={{ background: `linear-gradient(135deg, ${theme.highlight}, ${theme.highlight}dd)` }}>
                      <RefreshCcw className="w-3 h-3 text-white animate-spin" />
                    </div>
                    <div className="border p-3 rounded-2xl rounded-tl-sm flex gap-1 shadow-sm" style={{ backgroundColor: theme.cardBg, borderColor: theme.progressTrack }}>
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '100ms' }}></div>
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '200ms' }}></div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              <div className="p-3 border-t shrink-0" style={{ backgroundColor: theme.cardBg, borderColor: theme.progressTrack }}>
                <div className="flex items-center gap-2 border rounded-full px-3 py-2" style={{ backgroundColor: theme.mainBg, borderColor: theme.progressTrack }}>
                  <input type="text" className="flex-1 bg-transparent outline-none text-sm placeholder-gray-400" style={{ color: theme.primaryText }} placeholder="Type a message..." value={inputValue} onChange={(e) => setInputValue(e.target.value)} onKeyDown={handleKeyDown} disabled={isLoading} />
                  <button onClick={() => handleSendMessage()} disabled={!inputValue.trim() || isLoading} className="p-2 rounded-full transition-all" style={{ backgroundColor: inputValue.trim() ? theme.highlight : theme.progressTrack, color: inputValue.trim() ? 'white' : theme.secondaryText }}>
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="text-[10px] text-center mt-2" style={{ color: theme.secondaryText }}>AI can be inaccurate.</div>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
};