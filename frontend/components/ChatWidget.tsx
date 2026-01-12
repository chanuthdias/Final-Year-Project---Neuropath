
import React, { useState, useRef, useEffect } from 'react';
import { useStore } from '../store';
import { Bot, X, Send, RefreshCcw, Minimize2 } from 'lucide-react';
import { speak } from '../utils/speech';
import { MessageBubble, ChatAction } from './MessageBubble';

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp?: string;
}

export const ChatWidget: React.FC = () => {
  const {
    isChatWidgetOpen, toggleChatWidget, user, isTTSEnabled, theme,
    accessibilitySettings, pathVector, mood, lastCompletionEvent,
    dashboardStats
  } = useStore();

  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Track last known completion event to prevent duplicate praises
  const prevCompletionEvent = useRef(lastCompletionEvent);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading, isChatWidgetOpen]);

  // Initial Greeting
  useEffect(() => {
    if (isChatWidgetOpen && messages.length === 0) {
      setMessages([{
        id: 'init',
        role: 'model',
        text: `Hi ${user?.name || 'there'}! I'm NeuroPath AI. How can I help you with your studies today?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    }
  }, [isChatWidgetOpen]);

  // --- Feature: Burnout Predictor (Gentle Check-in) ---
  useEffect(() => {
    // Logic: If study time is low compared to average, and it's late in the day (simulated check)
    // Check only once per session load or when stats significantly change
    if (dashboardStats.avgFocusTime > 0 && dashboardStats.focusTimeToday < dashboardStats.avgFocusTime * 0.3) {
      // Add a small delay to not bombard immediately
      const timer = setTimeout(() => {
        const alreadyChecked = messages.some(m => m.text.includes("studied less today"));
        if (!alreadyChecked) {
          const checkInMsg: Message = {
            id: 'burnout-check',
            role: 'model',
            text: "I noticed you've studied a bit less today than usual. No pressure at all, but checking in - is everything okay? Remember to take breaks if you're feeling overwhelmed.",
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          };
          setMessages(prev => [...prev, checkInMsg]);
        }
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [dashboardStats.focusTimeToday]);

  // --- Feature: Positive Reinforcement Loop ---
  useEffect(() => {
    // Check if a new completion event occurred
    if (lastCompletionEvent > prevCompletionEvent.current) {
      prevCompletionEvent.current = lastCompletionEvent;
      triggerPraiseGenerator();
    }
  }, [lastCompletionEvent]);

  const triggerPraiseGenerator = async () => {
    // 1. Construct prompt for praise
    const prompt = `
        The user just completed a learning module! 
        User's current mood: ${mood || 'Neutral'}.
        User's neuro-profile: ${user?.neuroType || 'General'}.
        
        Generate a short, enthusiastic, 1-sentence praise message. 
        If the mood is "Tired" or "Stressed", be extra gentle and encouraging.
        If "Happy" or "Great", be high energy.
        Mention their consistency if applicable.
      `;

    // 2. Call API (hidden from user chat history until response)
    try {
      const response = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }]
        }),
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
          const praiseMsg: Message = {
            id: `praise-${Date.now()}`,
            role: 'model',
            text: "🎉 " + fullText, // Add emoji for flair
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          };
          setMessages(prev => [...prev, praiseMsg]);
          // Voice it aloud optionally
          if (isTTSEnabled) speak(fullText, true);

          // Ensure chat is open so they see it (optional, maybe intrusive?)
          // if (!isChatWidgetOpen) toggleChatWidget(); 
        }
      }
    } catch (e) {
      console.error("Failed to generate praise", e);
    }
  };

  const handleSendMessage = async (text: string = inputValue) => {
    if (!text.trim()) return;

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: Message = { id: Date.now().toString(), role: 'user', text: text, timestamp };

    // ADHD Mode: Automatically append instructions
    const isADHD = theme.name === 'ADHD' || accessibilitySettings.profile === 'ADHD';
    let promptForBackend = text;
    if (isADHD) {
      promptForBackend += " (Keep concise, under 100 words)";
    }

    // Prepare history
    const historyPayload = messages.filter(m => m.id !== 'init').map(msg => ({
      role: msg.role,
      parts: [{ text: msg.text }]
    }));

    historyPayload.push({
      role: 'user',
      parts: [{ text: promptForBackend }]
    });

    // --- Feature: Mood-based Gemini Tone ---
    // Construct system context from PathVector AND Mood
    const moodInstruction = mood
      ? `User is feeling ${mood}. Adjust your tone accordingly (e.g., if tired, be encouraging and simple; if happy, be energetic).`
      : '';

    const systemContext = `
      Adaptive Profile:
      - Pacing Preference: ${pathVector.pacing > 0.6 ? 'Fast, concise' : 'Normal, detailed'}
      - Math Support: ${pathVector.math_support > 0.5 ? 'High (Visual)' : 'Standard'}
      - Sensory Load: ${pathVector.sensory_load < 0.4 ? 'Low (Calm)' : 'Standard'}
      ${moodInstruction}
    `;

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      const modelMsgId = (Date.now() + 1).toString();
      setMessages(prev => [...prev, { id: modelMsgId, role: 'model', text: '', timestamp: '' }]);

      const response = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: historyPayload, systemContext: systemContext }),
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

      if (fullText && isTTSEnabled) {
        speak(fullText, true);
      }

    } catch (error) {
      console.error("Chat Error:", error);
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: "I'm having trouble connecting right now.", timestamp: new Date().toLocaleTimeString() }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAction = (action: ChatAction, text: string) => {
    let prompt = "";
    switch (action) {
      case 'simplify':
        prompt = "Simplify the previous answer like I'm 12 years old.";
        break;
      case 'shorter':
        prompt = "Summarize the previous answer into bullet points.";
        break;
      case 'examples':
        prompt = "Give me 3 real-world examples related to that.";
        break;
      case 'quiz':
        prompt = "Quiz me on the previous topic with 3 questions.";
        break;
    }
    if (prompt) handleSendMessage(prompt);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <>
      {/* Floating Action Button */}
      <button
        id="chat-widget-btn"
        onClick={toggleChatWidget}
        className={`
            fixed bottom-6 right-6 z-[60] w-14 h-14 rounded-full shadow-xl flex items-center justify-center transition-all duration-300 hover:scale-105 hover:shadow-2xl
            ${isChatWidgetOpen ? 'bg-red-500 rotate-90' : 'bg-[#007bff]'}
        `}
        aria-label={isChatWidgetOpen ? "Close Chat" : "Open Chat Assistant"}
      >
        {isChatWidgetOpen ? <X className="text-white w-7 h-7" /> : <Bot className="text-white w-7 h-7" />}
      </button>

      {/* Chat Window */}
      {isChatWidgetOpen && (
        <div className="fixed bottom-24 right-6 w-[90vw] md:w-[400px] h-[550px] bg-white rounded-2xl shadow-2xl z-[50] flex flex-col overflow-hidden animate-in slide-in-from-bottom-10 fade-in duration-300 border border-gray-100 ring-1 ring-black/5">

          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-4 flex justify-between items-center text-white shrink-0 shadow-sm">
            <div className="flex items-center gap-2">
              <div className="bg-white/20 p-1.5 rounded-lg">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="font-bold text-sm block leading-none mb-0.5">NeuroPath AI</span>
                <span className="text-[10px] text-blue-100 opacity-90">Assistant</span>
              </div>
            </div>
            <button onClick={toggleChatWidget} aria-label="Minimize Chat" className="hover:bg-white/10 p-1.5 rounded-lg transition-colors">
              <Minimize2 className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 bg-slate-50">
            {messages.map((msg) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                onAction={msg.role === 'model' ? handleAction : undefined}
              />
            ))}

            {isLoading && (
              <div className="flex gap-2 justify-start items-center">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shrink-0 shadow-sm">
                  <RefreshCcw className="w-3 h-3 text-white animate-spin" />
                </div>
                <div className="bg-white border border-gray-100 p-3 rounded-2xl rounded-tl-sm flex gap-1 shadow-sm">
                  <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '100ms' }}></div>
                  <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '200ms' }}></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 bg-white border-t border-gray-100 shrink-0">
            <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-full px-3 py-2 focus-within:ring-2 focus-within:ring-blue-100 focus-within:border-blue-400 transition-all">
              <input
                type="text"
                className="flex-1 bg-transparent outline-none text-sm text-gray-800 placeholder-gray-400"
                placeholder="Type a message..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
                aria-label="Chat Input"
              />
              <button
                onClick={() => handleSendMessage()}
                disabled={!inputValue.trim() || isLoading}
                className={`p-2 rounded-full transition-all ${inputValue.trim() ? 'bg-[#007bff] text-white shadow-md' : 'bg-gray-200 text-gray-400'}`}
                aria-label="Send Message"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="text-[10px] text-center text-gray-400 mt-2">AI can be inaccurate.</div>
          </div>

        </div>
      )}
    </>
  );
};
