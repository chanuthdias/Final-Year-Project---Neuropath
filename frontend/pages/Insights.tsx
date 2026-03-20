import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Search, Mic, ArrowUp, Edit, Trash2, Plus, Maximize2, Minimize2, RefreshCcw, Eraser, MessageSquare, MicOff, Activity, Headphones, X, ChevronLeft, Clock, MoreHorizontal } from 'lucide-react';
import { useStore } from '../store';
import { Sidebar } from '../components/Sidebar';
import { speak } from '../utils/speech';
import { MessageBubble, ChatAction } from '../components/MessageBubble';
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
  createdAt?: string;
  updatedAt?: string;
}

/** Generate a short title from the first user message */
function generateTitle(messages: Message[]): string {
  const first = messages.find(m => m.role === 'user');
  if (!first) return 'New Chat';
  const text = first.text.trim();
  if (text.length <= 40) return text;
  return text.substring(0, 37) + '...';
}

/** Group sessions by time period */
function groupSessions(sessions: ChatSession[]): { label: string; items: ChatSession[] }[] {
  const now = Date.now();
  const day = 86400000;
  const groups: Record<string, ChatSession[]> = { Today: [], Yesterday: [], 'This Week': [], Earlier: [] };

  sessions.forEach(s => {
    const ts = s.updatedAt ? new Date(s.updatedAt).getTime() : (s.createdAt ? new Date(s.createdAt).getTime() : 0);
    const diff = now - ts;
    if (diff < day) groups.Today.push(s);
    else if (diff < day * 2) groups.Yesterday.push(s);
    else if (diff < day * 7) groups['This Week'].push(s);
    else groups.Earlier.push(s);
  });

  return Object.entries(groups)
    .filter(([, items]) => items.length > 0)
    .map(([label, items]) => ({ label, items }));
}

export const Insights: React.FC = () => {
  const { user, isTTSEnabled, theme, accessibilitySettings, isDictating, setIsDictating, mood, isSidebarOpen } = useStore();

  // ─── Chat Sessions State ───
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoadingSessions, setIsLoadingSessions] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showMobileSessions, setShowMobileSessions] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // ─── Chat State ───
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [aiProvider, setAiProvider] = useState<'gemini' | 'groq' | 'huggingface'>('gemini');
  const [availableProviders, setAvailableProviders] = useState<any[]>([]);

  // ─── Live API State ───
  const [isLiveActive, setIsLiveActive] = useState(false);
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const [liveVolume, setLiveVolume] = useState(0);
  const recognitionRef = useRef<any>(null);
  const micStreamRef = useRef<MediaStream | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const saveTimeoutRef = useRef<any>(null);

  // Load available AI providers
  useEffect(() => {
    const loadProviders = async () => {
      try {
        const data = await (await fetch('/api/ai/providers', { credentials: 'include' })).json();
        setAvailableProviders(data.providers || []);
      } catch { }
    };
    loadProviders();
  }, []);

  // ─── Load chat history from MongoDB on mount ───
  useEffect(() => {
    const loadHistory = async () => {
      setIsLoadingSessions(true);
      try {
        const history = await api.getChatHistory();
        const loaded: ChatSession[] = (history || []).map((h: any) => ({
          sessionId: h.sessionId,
          title: h.title || 'Untitled',
          messages: h.messages || [],
          createdAt: h.createdAt,
          updatedAt: h.updatedAt,
        }));
        setSessions(loaded);

        // If there are sessions, load the most recent one
        if (loaded.length > 0) {
          const latest = loaded[0];
          setActiveSessionId(latest.sessionId);
          setMessages(latest.messages);
        }
      } catch (e) {
        console.error('Failed to load chat history:', e);
      } finally {
        setIsLoadingSessions(false);
      }
    };
    loadHistory();
  }, []);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // ─── Save session to MongoDB (debounced) ───
  const saveSession = useCallback(async (sessionId: string | null, msgs: Message[]) => {
    if (msgs.length === 0) return;
    const title = generateTitle(msgs);
    try {
      const result = await api.saveChatSession(sessionId, msgs, title);
      const newId = result.sessionId;

      setSessions(prev => {
        const exists = prev.find(s => s.sessionId === newId);
        if (exists) {
          return prev.map(s => s.sessionId === newId
            ? { ...s, messages: msgs, title, updatedAt: new Date().toISOString() }
            : s
          );
        }
        return [{ sessionId: newId, title, messages: msgs, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, ...prev];
      });

      if (!sessionId || sessionId !== newId) {
        setActiveSessionId(newId);
      }
      return newId;
    } catch (e) {
      console.error('Failed to save session:', e);
      return sessionId;
    }
  }, []);

  const debouncedSave = useCallback((sessionId: string | null, msgs: Message[]) => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => saveSession(sessionId, msgs), 800);
  }, [saveSession]);

  // ─── Session Management ───
  const startNewChat = () => {
    setActiveSessionId(null);
    setMessages([]);
    setInputValue('');
    setShowMobileSessions(false);
  };

  const loadSession = (session: ChatSession) => {
    setActiveSessionId(session.sessionId);
    setMessages(session.messages);
    setInputValue('');
    setShowMobileSessions(false);
  };

  const deleteSession = async (sessionId: string) => {
    setDeletingId(sessionId);
    try {
      await api.deleteChatSession(sessionId);
      setSessions(prev => prev.filter(s => s.sessionId !== sessionId));
      if (activeSessionId === sessionId) {
        setActiveSessionId(null);
        setMessages([]);
      }
    } catch (e) {
      console.error('Failed to delete session:', e);
    } finally {
      setDeletingId(null);
    }
  };

  // Filter sessions by search
  const filteredSessions = searchQuery.trim()
    ? sessions.filter(s =>
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.messages.some(m => m.text.toLowerCase().includes(searchQuery.toLowerCase()))
    )
    : sessions;

  const groupedSessions = groupSessions(filteredSessions);

  // ─── Live API Handlers ───
  const stopLiveSession = () => {
    recognitionRef.current?.stop?.();
    recognitionRef.current = null;
    micStreamRef.current?.getTracks?.().forEach((track: MediaStreamTrack) => track.stop());
    micStreamRef.current = null;
    setIsLiveActive(false);
    setIsLiveConnected(false);
    setLiveVolume(0);
  };

  const startLiveSession = async () => {
    try {
      const Recognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!Recognition) throw new Error('Speech recognition not supported');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      const recognition = new Recognition();
      recognitionRef.current = recognition;
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      recognition.onstart = () => { setIsLiveActive(true); setIsLiveConnected(true); };
      recognition.onresult = (event: any) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) finalTranscript += transcript;
        }
        setLiveVolume(0.6);
        if (finalTranscript.trim()) handleSendMessage(finalTranscript.trim());
      };
      recognition.onerror = () => stopLiveSession();
      recognition.onend = () => { if (isLiveActive) stopLiveSession(); };
      recognition.start();
    } catch (e) {
      console.error('Failed to start live session', e);
      setIsLiveActive(false);
      alert('Could not start Live Voice Mode. Please allow microphone access and try again.');
    }
  };

  // ─── Dictation ───
  const toggleDictation = () => {
    const Recognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!Recognition) { alert('Speech recognition not supported in this browser.'); return; }
    if (isDictating) { setIsDictating(false); return; }
    setIsDictating(true);
    const recognition = new Recognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    recognition.onresult = (event: any) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) finalTranscript += event.results[i][0].transcript;
      }
      if (finalTranscript) setInputValue(prev => prev + finalTranscript + ' ');
    };
    recognition.onerror = () => setIsDictating(false);
    recognition.onend = () => { if (isDictating) setIsDictating(false); };
    recognition.start();
  };

  // ─── Send Message ───
  const handleSendMessage = async (text: string = inputValue) => {
    if (!text.trim()) return;
    if (isDictating) toggleDictation();

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: Message = { id: Date.now().toString(), role: 'user', text, timestamp };

    const neuroType = user?.neuroType || accessibilitySettings.profile || 'General';
    let promptForBackend = text;
    if (neuroType === 'ADHD') promptForBackend += ' (Keep concise, under 100 words, bullet points)';
    else if (neuroType === 'Dyslexia') promptForBackend += ' (Use simple words, short sentences)';
    else if (neuroType === 'ASD') promptForBackend += ' (Be literal and precise, avoid idioms)';
    else if (neuroType === 'Dyspraxia') promptForBackend += ' (Use numbered steps)';
    else if (neuroType === 'Dyscalculia') promptForBackend += ' (Avoid raw numbers, use visual analogies)';

    const historyPayload = messages.map(msg => ({
      role: msg.role,
      parts: [{ text: msg.text }],
    }));
    historyPayload.push({ role: 'user', parts: [{ text: promptForBackend }] });

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInputValue('');
    setIsLoading(true);

    try {
      const modelMsgId = (Date.now() + 1).toString();
      const withPlaceholder = [...updatedMessages, { id: modelMsgId, role: 'model' as const, text: '', timestamp: '' }];
      setMessages(withPlaceholder);

      let neuroInstruction = '';
      if (neuroType === 'ADHD') neuroInstruction = 'Explain in short, punchy bullet points.';
      else if (neuroType === 'ASD') neuroInstruction = 'Be literal and precise. Step-by-step.';
      else if (neuroType === 'Dyslexia') neuroInstruction = 'Simple vocabulary. Bold key terms.';
      else if (neuroType === 'Dyspraxia') neuroInstruction = 'Numbered steps. Suggest shortcuts.';
      else if (neuroType === 'Dyscalculia') neuroInstruction = 'Visual analogies for math.';
      const systemContext = `Mood: ${mood || 'neutral'}. NeuroType: ${neuroType}. ${neuroInstruction}`;

      let finalMessages: Message[];

      if (aiProvider === 'groq' || aiProvider === 'huggingface') {
        try {
          const history = messages.map(m => ({ role: m.role, text: m.text }));
          const data = await (await fetch('/api/ai/chat', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
            body: JSON.stringify({ message: promptForBackend, provider: aiProvider, history }),
          })).json();
          const fullText = data.response || 'No response received.';
          finalMessages = withPlaceholder.map(msg =>
            msg.id === modelMsgId ? { ...msg, text: fullText, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) } : msg
          );
          setMessages(finalMessages);
          if (isTTSEnabled) speak(fullText, true);
        } catch {
          finalMessages = withPlaceholder.map(msg =>
            msg.id === modelMsgId ? { ...msg, text: `${aiProvider} is unavailable. Try switching to Gemini.`, timestamp } : msg
          );
          setMessages(finalMessages);
        }
      } else {
        const response = await fetch('/api/chat', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
          body: JSON.stringify({ contents: historyPayload, systemContext }),
        });
        if (!response.body) throw new Error('No response body');
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let fullText = '';
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          fullText += decoder.decode(value, { stream: true });
          setMessages(prev => prev.map(msg =>
            msg.id === modelMsgId ? { ...msg, text: fullText, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) } : msg
          ));
        }
        finalMessages = withPlaceholder.map(msg =>
          msg.id === modelMsgId ? { ...msg, text: fullText, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) } : msg
        );
        setMessages(finalMessages);
        if (fullText && isTTSEnabled) speak(fullText, true);
      }

      // ── Auto-save to MongoDB after every AI response ──
      debouncedSave(activeSessionId, finalMessages!);

    } catch (error) {
      const errMsg: Message = { id: Date.now().toString(), role: 'model', text: 'Connection error.', timestamp: new Date().toLocaleTimeString() };
      const errMessages = [...updatedMessages, errMsg];
      setMessages(errMessages);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAction = (action: ChatAction, text: string) => {
    let prompt = '';
    switch (action) {
      case 'simplify': prompt = "Simplify that like I'm 12."; break;
      case 'shorter': prompt = 'Summarize that into bullet points.'; break;
      case 'examples': prompt = 'Give 3 examples.'; break;
      case 'quiz': prompt = 'Quiz me on this.'; break;
    }
    if (prompt) handleSendMessage(prompt);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); }
  };

  // ─── Live Mode Interface ───
  if (isLiveActive) {
    return (
      <div className="fixed inset-0 z-[200] bg-black/90 flex flex-col items-center justify-center text-white animate-in fade-in duration-500">
        <div className="absolute top-6 right-6">
          <button onClick={stopLiveSession} className="p-3 bg-gray-800 rounded-full hover:bg-gray-700 transition-colors"><X className="w-6 h-6" /></button>
        </div>
        <div className="flex flex-col items-center gap-8">
          <div className={`relative w-48 h-48 rounded-full flex items-center justify-center transition-all duration-100 ${isLiveConnected ? 'bg-blue-600/20' : 'bg-gray-800'}`}>
            {isLiveConnected && (
              <>
                <div className="absolute inset-0 rounded-full border-2 border-blue-500 animate-ping opacity-20"></div>
                <div className="absolute inset-0 rounded-full bg-blue-500 blur-3xl opacity-20 animate-pulse"></div>
              </>
            )}
            <div className="w-32 h-32 bg-gradient-to-br from-blue-400 to-purple-600 rounded-full shadow-[0_0_50px_rgba(59,130,246,0.5)] transition-transform duration-75 ease-linear flex items-center justify-center" style={{ transform: `scale(${1 + Math.min(0.5, liveVolume)})` }}>
              <Headphones className="w-12 h-12 text-white" />
            </div>
          </div>
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">NeuroPath Live</h2>
            <p className="text-blue-200 text-lg animate-pulse">{isLiveConnected ? 'Listening...' : 'Connecting...'}</p>
          </div>
          <div className="flex gap-4 mt-8">
            <button onClick={stopLiveSession} className="px-8 py-3 bg-red-600 hover:bg-red-700 rounded-full font-bold transition-all shadow-lg">End Session</button>
          </div>
        </div>
      </div>
    );
  }

  // ─── Sessions Panel Content (shared between desktop & mobile) ───
  const SessionsPanel = ({ mobile = false }: { mobile?: boolean }) => (
    <div className={`flex flex-col h-full ${mobile ? 'w-full' : ''}`}>
      {/* New Chat Button */}
      <div className="p-4 pb-2">
        <button
          onClick={startNewChat}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-semibold text-sm transition-all border-2 border-dashed hover:border-solid"
          style={{ borderColor: theme.highlight, color: theme.highlight, backgroundColor: theme.highlight + '08' }}
        >
          <Plus className="w-4 h-4" /> New Chat
        </button>
      </div>

      {/* Search */}
      <div className="px-4 pb-3">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4" style={{ color: theme.secondaryText }} />
          <input
            type="text"
            placeholder="Search chats..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-transparent border rounded-lg pl-9 pr-3 py-2 text-sm font-medium focus:outline-none"
            style={{ borderColor: theme.progressTrack, color: theme.primaryText }}
          />
        </div>
      </div>

      {/* Sessions List */}
      <div className="flex-1 overflow-y-auto px-3 pb-4">
        {isLoadingSessions ? (
          <div className="flex items-center justify-center py-10">
            <RefreshCcw className="w-5 h-5 animate-spin" style={{ color: theme.highlight }} />
          </div>
        ) : groupedSessions.length === 0 ? (
          <div className="text-center py-10 px-4">
            <MessageSquare className="w-8 h-8 mx-auto mb-3 opacity-30" style={{ color: theme.secondaryText }} />
            <p className="text-sm font-medium" style={{ color: theme.secondaryText }}>
              {searchQuery ? 'No matching chats found' : 'No conversations yet'}
            </p>
            <p className="text-xs mt-1" style={{ color: theme.secondaryText + 'aa' }}>
              Start a new chat to get going!
            </p>
          </div>
        ) : (
          groupedSessions.map(group => (
            <div key={group.label} className="mb-4">
              <div className="text-[10px] font-bold uppercase tracking-widest px-2 mb-2" style={{ color: theme.secondaryText + '99' }}>
                {group.label}
              </div>
              <div className="space-y-1">
                {group.items.map(session => {
                  const isActive = session.sessionId === activeSessionId;
                  return (
                    <div
                      key={session.sessionId}
                      className={`group flex items-center gap-2 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-200 ${isActive ? 'shadow-sm' : 'hover:bg-white/40'}`}
                      style={{
                        backgroundColor: isActive ? theme.highlight + '18' : 'transparent',
                        borderLeft: isActive ? `3px solid ${theme.highlight}` : '3px solid transparent',
                      }}
                      onClick={() => loadSession(session)}
                    >
                      <MessageSquare className="w-4 h-4 shrink-0 opacity-50" style={{ color: isActive ? theme.highlight : theme.secondaryText }} />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold truncate" style={{ color: isActive ? theme.highlight : theme.primaryText }}>
                          {session.title}
                        </div>
                        <div className="text-[10px] mt-0.5" style={{ color: theme.secondaryText + 'aa' }}>
                          {session.messages.length} message{session.messages.length !== 1 ? 's' : ''}
                        </div>
                      </div>
                      <button
                        onClick={e => { e.stopPropagation(); deleteSession(session.sessionId); }}
                        className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg transition-all hover:bg-red-50"
                        title="Delete chat"
                      >
                        {deletingId === session.sessionId ? (
                          <RefreshCcw className="w-3.5 h-3.5 animate-spin text-red-400" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5 text-red-400" />
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex transition-all duration-500">
      {!isFocusMode && <Sidebar />}

      <div className="flex-1 flex overflow-hidden h-screen relative">

        {/* ─── Chat History Sidebar (Desktop) ─── */}
        {!isFocusMode && (
          <div
            className="w-80 flex-col border-r hidden xl:flex"
            style={{ backgroundColor: theme.sidebarBg, borderColor: theme.progressTrack }}
          >
            <SessionsPanel />
          </div>
        )}

        {/* ─── Mobile Sessions Overlay ─── */}
        {showMobileSessions && !isFocusMode && (
          <div className="fixed inset-0 z-50 xl:hidden">
            <div className="absolute inset-0 bg-black/40" onClick={() => setShowMobileSessions(false)} />
            <div className="absolute left-0 top-0 h-full w-80 max-w-[85vw] shadow-2xl" style={{ backgroundColor: theme.sidebarBg }}>
              <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: theme.progressTrack }}>
                <span className="font-bold" style={{ color: theme.primaryText }}>Chat History</span>
                <button onClick={() => setShowMobileSessions(false)} className="p-1 rounded-lg hover:bg-black/10">
                  <X className="w-5 h-5" style={{ color: theme.secondaryText }} />
                </button>
              </div>
              <SessionsPanel mobile />
            </div>
          </div>
        )}

        {/* ─── Main Chat Area ─── */}
        <div className="flex-1 flex flex-col relative" style={{ backgroundColor: theme.cardBg }}>

          {/* Header */}
          <div className={`flex justify-between items-center p-4 md:p-6 border-b border-gray-100 bg-white shadow-sm z-20 ${isFocusMode ? 'sticky top-0' : ''}`}>
            <div className="flex items-center gap-3">
              {/* Mobile: show sessions toggle */}
              {!isFocusMode && (
                <button onClick={() => setShowMobileSessions(true)} className="xl:hidden p-2 -ml-2 rounded-lg hover:bg-gray-100 transition-colors">
                  <Clock className="w-5 h-5 text-slate-500" />
                </button>
              )}
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-lg">AI</span>
              </div>
              <div>
                <span className="font-bold text-lg md:text-xl text-slate-800 block leading-tight">NeuroPath AI</span>
                <span className="text-xs text-slate-500 font-medium">
                  {activeSessionId ? 'Continuing conversation' : 'New conversation'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 md:gap-4">
              <button onClick={startLiveSession} className="flex items-center gap-2 px-3 md:px-4 py-2 bg-gradient-to-r from-red-500 to-pink-600 text-white rounded-full shadow-md hover:shadow-lg hover:scale-105 transition-all">
                <Activity className="w-4 h-4 animate-pulse" />
                <span className="text-sm font-bold hidden sm:inline">Live Voice</span>
              </button>
              <div className="h-6 w-px bg-gray-200 hidden md:block"></div>
              <select
                value={aiProvider}
                onChange={e => setAiProvider(e.target.value as any)}
                className="px-3 py-1.5 rounded-full text-sm font-semibold border border-gray-200 bg-white text-gray-700 cursor-pointer hover:border-blue-300 transition-colors hidden sm:block"
                title="Select AI Provider"
              >
                <option value="gemini">🤖 Gemini</option>
                <option value="groq">⚡ Groq</option>
                <option value="huggingface">🤗 HF</option>
              </select>
              <button onClick={() => setIsFocusMode(!isFocusMode)} className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold transition-all ${isFocusMode ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'}`}>
                {isFocusMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth" style={{ backgroundColor: theme.mainBg }}>
            <div className="max-w-3xl mx-auto w-full h-full flex flex-col">
              {messages.length === 0 ? (
                <div className="flex-1 flex flex-col justify-center items-center text-center animate-in fade-in duration-500">
                  <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mb-6 text-4xl">👋</div>
                  <h1 className="text-3xl font-bold mb-3 text-slate-800">Hello, <span style={{ color: theme.highlight }}>{user?.name || 'Student'}</span></h1>
                  <p className="text-lg text-slate-500 mb-8 max-w-md">I'm your learning assistant. I can help explain topics, create study plans, or debug code.</p>
                  {sessions.length > 0 && (
                    <div className="w-full max-w-sm">
                      <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">Recent Conversations</p>
                      <div className="space-y-2">
                        {sessions.slice(0, 3).map(s => (
                          <button
                            key={s.sessionId}
                            onClick={() => loadSession(s)}
                            className="w-full text-left flex items-center gap-3 p-3 rounded-xl border border-gray-100 bg-white hover:border-blue-200 hover:shadow-sm transition-all"
                          >
                            <MessageSquare className="w-4 h-4 text-blue-400 shrink-0" />
                            <span className="text-sm font-medium text-slate-700 truncate">{s.title}</span>
                            <span className="text-[10px] text-slate-400 ml-auto shrink-0">{s.messages.length} msgs</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex-1 pb-20 pt-4">
                  {messages.map(msg => (
                    <MessageBubble key={msg.id} message={msg} onAction={msg.role === 'model' ? handleAction : undefined} />
                  ))}
                  {isLoading && (
                    <div className="flex w-full mb-6 justify-start animate-pulse">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shrink-0 mr-3 mt-1 opacity-70">
                        <RefreshCcw className="w-4 h-4 text-white animate-spin" />
                      </div>
                      <div className="bg-white border border-gray-100 rounded-[20px] rounded-tl-sm p-4 shadow-sm h-12 flex items-center">
                        <span className="text-xs text-gray-400 font-medium">Thinking...</span>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>
          </div>

          {/* Input */}
          <div className="p-4 md:p-6 bg-white border-t border-gray-100 sticky bottom-0 z-10">
            <div className="max-w-3xl mx-auto w-full relative">
              <div className={`border-2 transition-all rounded-[24px] p-2 pl-4 flex items-center bg-gray-50 ${isLoading ? 'border-gray-100 opacity-80' : 'border-gray-200 focus-within:border-[#007bff]'}`}>
                <input
                  type="text"
                  placeholder={isDictating ? 'Listening...' : 'Ask anything...'}
                  className="flex-1 outline-none text-base bg-transparent px-2 py-2 text-slate-700"
                  value={inputValue}
                  onChange={e => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={isLoading}
                />
                <div className="flex items-center gap-2 pr-2">
                  <button onClick={toggleDictation} className={`p-1.5 rounded-full transition-colors ${isDictating ? 'bg-red-100 text-red-500 animate-pulse' : 'hover:bg-gray-200 text-gray-400'}`}>
                    {isDictating ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                  </button>
                  <button onClick={() => handleSendMessage()} disabled={!inputValue.trim() || isLoading} className="w-10 h-10 rounded-full text-white flex items-center justify-center disabled:opacity-40" style={{ backgroundColor: theme.highlight }}>
                    <ArrowUp className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};