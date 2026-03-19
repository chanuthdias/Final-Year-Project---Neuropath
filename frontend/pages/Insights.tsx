
import React, { useState, useRef, useEffect } from 'react';
import { Search, Mic, ArrowUp, Edit, Trash2, Plus, Maximize2, Minimize2, RefreshCcw, Eraser, MessageSquare, MicOff, Activity, Headphones, X } from 'lucide-react';
import { useStore } from '../store';
import { Sidebar } from '../components/Sidebar';
import { speak } from '../utils/speech';
import { MessageBubble, ChatAction } from '../components/MessageBubble';
import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp?: string;
}

export const Insights: React.FC = () => {
  const { user, isTTSEnabled, theme, accessibilitySettings, isDictating, setIsDictating, mood } = useStore();

  // Chat State
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [aiProvider, setAiProvider] = useState<'gemini' | 'groq' | 'huggingface'>('gemini');
  const [availableProviders, setAvailableProviders] = useState<any[]>([]);

  // Load available AI providers
  useEffect(() => {
    const loadProviders = async () => {
      try {
        const data = await (await fetch('/api/ai/providers', { credentials: 'include' })).json();
        setAvailableProviders(data.providers || []);
      } catch {}
    };
    loadProviders();
  }, []);

  // Live API State
  const [isLiveActive, setIsLiveActive] = useState(false);
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const [liveVolume, setLiveVolume] = useState(0); // For visualizer
  const liveSessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const inputSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const audioQueueRef = useRef<AudioBufferSourceNode[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const startNewChat = () => {
    setMessages([]);
    setInputValue('');
  };

  // --- Live API Handlers ---

  const stopLiveSession = () => {
    if (liveSessionRef.current) {
      // Close session if method available or just cleanup refs
      // liveSessionRef.current.close(); 
    }

    // Stop Audio Context & Processor
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (inputSourceRef.current) {
      inputSourceRef.current.disconnect();
      inputSourceRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    // Stop queued audio
    audioQueueRef.current.forEach(source => source.stop());
    audioQueueRef.current = [];

    setIsLiveActive(false);
    setIsLiveConnected(false);
    setLiveVolume(0);
  };

  const startLiveSession = async () => {
    setIsLiveActive(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass({ sampleRate: 16000 }); // Input sample rate
      const outputCtx = new AudioContextClass({ sampleRate: 24000 }); // Output sample rate
      audioContextRef.current = outputCtx;
      nextStartTimeRef.current = 0;

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const source = ctx.createMediaStreamSource(stream);
      inputSourceRef.current = (source as any);

      // Worklet/ScriptProcessor setup
      const processor = ctx.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } }
          },
          systemInstruction: `You are NeuroPath AI, an empathetic learning companion for a student with ${user?.neuroType || 'general'} needs. Current mood: ${mood || 'neutral'}. Be concise, encouraging, and clear.`,
        },
        callbacks: {
          onopen: () => {
            console.log("Live Session Connected");
            setIsLiveConnected(true);

            // Start streaming input
            processor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              // Calculate volume for visualizer
              let sum = 0;
              for (let i = 0; i < inputData.length; i++) sum += inputData[i] * inputData[i];
              setLiveVolume(Math.sqrt(sum / inputData.length) * 5); // Scale up

              const pcmBlob = createBlob(inputData);
              sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob }));
            };
            source.connect(processor);
            processor.connect(ctx.destination);
          },
          onmessage: async (msg: LiveServerMessage) => {
            const audioData = msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (audioData) {
              await playAudioChunk(audioData, outputCtx);
            }

            const interrupted = msg.serverContent?.interrupted;
            if (interrupted) {
              audioQueueRef.current.forEach(s => s.stop());
              audioQueueRef.current = [];
              nextStartTimeRef.current = 0;
            }
          },
          onclose: () => {
            console.log("Live Session Closed");
            stopLiveSession();
          },
          onerror: (err) => {
            console.error("Live Session Error", err);
            stopLiveSession();
          }
        }
      });

      liveSessionRef.current = sessionPromise;

    } catch (e) {
      console.error("Failed to start live session", e);
      setIsLiveActive(false);
      alert("Could not start Live Voice Mode. Please check microphone permissions.");
    }
  };

  // Helpers for Audio Processing
  function createBlob(data: Float32Array) {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
      int16[i] = data[i] * 32768;
    }
    return {
      data: btoa(String.fromCharCode(...new Uint8Array(int16.buffer))),
      mimeType: 'audio/pcm;rate=16000',
    };
  }

  async function playAudioChunk(base64: string, ctx: AudioContext) {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    const dataInt16 = new Int16Array(bytes.buffer);
    const buffer = ctx.createBuffer(1, dataInt16.length, 24000);
    const channelData = buffer.getChannelData(0);
    for (let i = 0; i < channelData.length; i++) {
      channelData[i] = dataInt16[i] / 32768.0;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);

    const now = ctx.currentTime;
    const startTime = Math.max(now, nextStartTimeRef.current);
    source.start(startTime);
    nextStartTimeRef.current = startTime + buffer.duration;

    audioQueueRef.current.push(source);
    source.onended = () => {
      audioQueueRef.current = audioQueueRef.current.filter(s => s !== source);
    };
  }

  // --- Dictation Logic (Fallback/Standard) ---
  const toggleDictation = () => {
    // @ts-ignore
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      alert("Speech recognition not supported in this browser.");
      return;
    }

    if (isDictating) {
      setIsDictating(false);
    } else {
      setIsDictating(true);
      const recognition = new Recognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          setInputValue(prev => prev + finalTranscript + ' ');
        }
      };
      recognition.onerror = () => setIsDictating(false);
      recognition.onend = () => { if (isDictating) setIsDictating(false); };
      recognition.start();
    }
  };

  const handleSendMessage = async (text: string = inputValue) => {
    if (!text.trim()) return;
    if (isDictating) toggleDictation();

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: Message = { id: Date.now().toString(), role: 'user', text: text, timestamp };

    const neuroType = user?.neuroType || accessibilitySettings.profile || 'General';
    let promptForBackend = text;
    if (neuroType === 'ADHD') promptForBackend += " (Keep concise, under 100 words, bullet points)";
    else if (neuroType === 'Dyslexia') promptForBackend += " (Use simple words, short sentences)";
    else if (neuroType === 'ASD') promptForBackend += " (Be literal and precise, avoid idioms)";
    else if (neuroType === 'Dyspraxia') promptForBackend += " (Use numbered steps)";
    else if (neuroType === 'Dyscalculia') promptForBackend += " (Avoid raw numbers, use visual analogies)";

    const historyPayload = messages.map(msg => ({
      role: msg.role,
      parts: [{ text: msg.text }]
    }));
    historyPayload.push({ role: 'user', parts: [{ text: promptForBackend }] });

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      const modelMsgId = (Date.now() + 1).toString();
      setMessages(prev => [...prev, { id: modelMsgId, role: 'model', text: '', timestamp: '' }]);

      let neuroInstruction = '';
      if (neuroType === 'ADHD') neuroInstruction = 'Explain in short, punchy bullet points.';
      else if (neuroType === 'ASD') neuroInstruction = 'Be literal and precise. Step-by-step.';
      else if (neuroType === 'Dyslexia') neuroInstruction = 'Simple vocabulary. Bold key terms.';
      else if (neuroType === 'Dyspraxia') neuroInstruction = 'Numbered steps. Suggest shortcuts.';
      else if (neuroType === 'Dyscalculia') neuroInstruction = 'Visual analogies for math.';
      const systemContext = `Mood: ${mood || 'neutral'}. NeuroType: ${neuroType}. ${neuroInstruction}`;

      if (aiProvider === 'groq' || aiProvider === 'huggingface') {
        // Use alternative AI provider (non-streaming)
        try {
          const history = messages.map(m => ({ role: m.role, text: m.text }));
          const data = await (await fetch('/api/ai/chat', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
            body: JSON.stringify({ message: promptForBackend, provider: aiProvider, history }),
          })).json();
          const fullText = data.response || 'No response received.';
          setMessages(prev => prev.map(msg => msg.id === modelMsgId ? { ...msg, text: fullText, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) } : msg));
          if (isTTSEnabled) speak(fullText, true);
        } catch (e) {
          setMessages(prev => prev.map(msg => msg.id === modelMsgId ? { ...msg, text: `${aiProvider} is unavailable. Try switching to Gemini.`, timestamp } : msg));
        }
      } else {
        // Use Gemini (streaming)
        const response = await fetch('/api/chat', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
          body: JSON.stringify({ contents: historyPayload, systemContext }),
        });

        if (!response.body) throw new Error("No response body");
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let fullText = '';
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          fullText += decoder.decode(value, { stream: true });
          setMessages(prev => prev.map(msg => msg.id === modelMsgId ? { ...msg, text: fullText, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) } : msg));
        }

        if (fullText && isTTSEnabled) speak(fullText, true);
      }

    } catch (error) {
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: "Connection error.", timestamp: new Date().toLocaleTimeString() }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAction = (action: ChatAction, text: string) => {
    let prompt = "";
    switch (action) {
      case 'simplify': prompt = "Simplify that like I'm 12."; break;
      case 'shorter': prompt = "Summarize that into bullet points."; break;
      case 'examples': prompt = "Give 3 examples."; break;
      case 'quiz': prompt = "Quiz me on this."; break;
    }
    if (prompt) handleSendMessage(prompt);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // --- Live Mode Interface ---
  if (isLiveActive) {
    return (
      <div className="fixed inset-0 z-[200] bg-black/90 flex flex-col items-center justify-center text-white animate-in fade-in duration-500">
        <div className="absolute top-6 right-6">
          <button onClick={stopLiveSession} className="p-3 bg-gray-800 rounded-full hover:bg-gray-700 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex flex-col items-center gap-8">
          <div className={`relative w-48 h-48 rounded-full flex items-center justify-center transition-all duration-100 ${isLiveConnected ? 'bg-blue-600/20' : 'bg-gray-800'}`}>
            {isLiveConnected && (
              <>
                <div className="absolute inset-0 rounded-full border-2 border-blue-500 animate-ping opacity-20"></div>
                <div className="absolute inset-0 rounded-full bg-blue-500 blur-3xl opacity-20 animate-pulse"></div>
              </>
            )}

            {/* Visualizer Orb */}
            <div
              className="w-32 h-32 bg-gradient-to-br from-blue-400 to-purple-600 rounded-full shadow-[0_0_50px_rgba(59,130,246,0.5)] transition-transform duration-75 ease-linear flex items-center justify-center"
              style={{ transform: `scale(${1 + Math.min(0.5, liveVolume)})` }}
            >
              <Headphones className="w-12 h-12 text-white" />
            </div>
          </div>

          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">NeuroPath Live</h2>
            <p className="text-blue-200 text-lg animate-pulse">
              {isLiveConnected ? "Listening..." : "Connecting..."}
            </p>
          </div>

          <div className="flex gap-4 mt-8">
            <button onClick={stopLiveSession} className="px-8 py-3 bg-red-600 hover:bg-red-700 rounded-full font-bold transition-all shadow-lg">
              End Session
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex transition-all duration-500">
      {!isFocusMode && <Sidebar />}

      <div className="flex-1 flex overflow-hidden h-screen relative">
        {/* Chat History Sidebar */}
        {!isFocusMode && (
          <div className="w-80 flex flex-col p-4 border-r hidden xl:flex" style={{ backgroundColor: theme.sidebarBg, borderColor: theme.progressTrack }}>
            <div onClick={startNewChat} className="flex items-center gap-2 mb-6 text-black font-bold text-lg px-2 cursor-pointer hover:opacity-80 transition-opacity">
              <div className="w-6 h-6 rounded-full flex items-center justify-center" style={{ backgroundColor: theme.highlight }}><Plus className="w-4 h-4 text-white" /></div>
              New Chat
              <Edit className="ml-auto w-5 h-5 opacity-50" />
            </div>
            <div className="mb-6 relative">
              <Search className="absolute left-3 top-2.5 text-black w-4 h-4" />
              <input type="text" placeholder="Search Chats" className="w-full bg-transparent border border-black/10 rounded-lg pl-9 pr-3 py-2 text-sm placeholder-black font-medium focus:outline-none focus:bg-white/10" />
            </div>
            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
              <div className="space-y-2">
                {messages.filter(m => m.role === 'user').slice().reverse().map((msg) => (
                  <div key={msg.id} className="p-3 bg-white/20 hover:bg-white/30 rounded-lg cursor-pointer transition-colors group">
                    <div className="flex items-center gap-2 text-black font-medium text-sm mb-1">
                      <MessageSquare className="w-3.5 h-3.5 opacity-60" />
                      <span className="truncate">{msg.text}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col relative" style={{ backgroundColor: theme.cardBg }}>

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
              {/* Live Mode Trigger */}
              <button
                onClick={startLiveSession}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-red-500 to-pink-600 text-white rounded-full shadow-md hover:shadow-lg hover:scale-105 transition-all"
              >
                <Activity className="w-4 h-4 animate-pulse" />
                <span className="text-sm font-bold">Live Voice</span>
              </button>

              <div className="h-6 w-px bg-gray-200 hidden md:block"></div>

              {/* AI Provider Selector */}
              <select
                value={aiProvider}
                onChange={(e) => setAiProvider(e.target.value as any)}
                className="px-3 py-1.5 rounded-full text-sm font-semibold border border-gray-200 bg-white text-gray-700 cursor-pointer hover:border-blue-300 transition-colors"
                title="Select AI Provider"
              >
                <option value="gemini">🤖 Gemini</option>
                <option value="groq">⚡ Groq (Llama)</option>
                <option value="huggingface">🤗 HuggingFace</option>
              </select>

              <button onClick={() => setIsFocusMode(!isFocusMode)} className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold transition-all ${isFocusMode ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'}`}>
                {isFocusMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth" style={{ backgroundColor: theme.mainBg }}>
            <div className="max-w-3xl mx-auto w-full h-full flex flex-col">
              {messages.length === 0 ? (
                <div className="flex-1 flex flex-col justify-center items-center text-center animate-in fade-in duration-500">
                  <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mb-6 text-4xl">👋</div>
                  <h1 className="text-3xl font-bold mb-3 text-slate-800">Hello, <span className="text-[#007bff]">{user?.name || 'Student'}</span></h1>
                  <p className="text-lg text-slate-500 mb-8 max-w-md">I'm your learning assistant. I can help explain topics, create study plans, or debug code.</p>
                </div>
              ) : (
                <div className="flex-1 pb-20 pt-4">
                  {messages.map((msg) => (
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

          <div className="p-4 md:p-6 bg-white border-t border-gray-100 sticky bottom-0 z-10">
            <div className="max-w-3xl mx-auto w-full relative">
              <div className={`border-2 transition-all rounded-[24px] p-2 pl-4 flex items-center bg-gray-50 ${isLoading ? 'border-gray-100 opacity-80' : 'border-gray-200 focus-within:border-[#007bff]'}`}>
                <input
                  type="text"
                  placeholder={isDictating ? "Listening..." : "Ask anything..."}
                  className="flex-1 outline-none text-base bg-transparent px-2 py-2 text-slate-700"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={isLoading}
                />
                <div className="flex items-center gap-2 pr-2">
                  <button onClick={toggleDictation} className={`p-1.5 rounded-full transition-colors ${isDictating ? 'bg-red-100 text-red-500 animate-pulse' : 'hover:bg-gray-200 text-gray-400'}`}>
                    {isDictating ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                  </button>
                  <button onClick={() => handleSendMessage()} disabled={!inputValue.trim() || isLoading} className="w-10 h-10 rounded-full text-white flex items-center justify-center" style={{ backgroundColor: theme.highlight }}>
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
