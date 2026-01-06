
import React, { useState, useRef, useEffect } from 'react';
import { useStore } from '../store';
import { Bot, X, Send, RefreshCcw, Volume2, User as UserIcon, Minimize2 } from 'lucide-react';
import { speak } from '../utils/speech';
import { marked } from 'marked';
import DOMPurify from 'dompurify';

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
}

export const ChatWidget: React.FC = () => {
  const { isChatWidgetOpen, toggleChatWidget, user, isTTSEnabled } = useStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading, isChatWidgetOpen]);

  // Initial Greeting when opened first time
  useEffect(() => {
    if (isChatWidgetOpen && messages.length === 0) {
        setMessages([{
            id: 'init',
            role: 'model',
            text: `Hi ${user?.name || 'there'}! I'm NeuroPath AI. How can I help you with your studies today?`
        }]);
    }
  }, [isChatWidgetOpen]);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const text = inputValue;
    const userMsg: Message = { id: Date.now().toString(), role: 'user', text: text };
    
    // Prepare history
    const historyPayload = messages.filter(m => m.id !== 'init').map(msg => ({
      role: msg.role,
      parts: [{ text: msg.text }]
    }));
    
    historyPayload.push({
      role: 'user',
      parts: [{ text: text }]
    });

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      const modelMsgId = (Date.now() + 1).toString();
      setMessages(prev => [...prev, { id: modelMsgId, role: 'model', text: '' }]);

      const response = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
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

      if (fullText && isTTSEnabled) {
        speak(fullText, true);
      }

    } catch (error) {
      console.error("Chat Error:", error);
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: "I'm having trouble connecting right now." }]);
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

  const renderMarkdown = (text: string) => {
    const rawHtml = marked.parse(text) as string;
    const cleanHtml = DOMPurify.sanitize(rawHtml);
    return { __html: cleanHtml };
  };

  return (
    <>
      {/* Floating Action Button */}
      <button 
        onClick={toggleChatWidget}
        className={`
            fixed bottom-6 right-6 z-50 w-16 h-16 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-110
            ${isChatWidgetOpen ? 'bg-red-500 rotate-90' : 'bg-[#007bff]'}
        `}
        aria-label={isChatWidgetOpen ? "Close Chat" : "Open Chat Assistant"}
      >
        {isChatWidgetOpen ? <X className="text-white w-8 h-8" /> : <Bot className="text-white w-8 h-8" />}
      </button>

      {/* Chat Window */}
      {isChatWidgetOpen && (
        <div className="fixed bottom-24 right-6 w-[90vw] md:w-[400px] h-[500px] bg-white rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden animate-in slide-in-from-bottom-10 fade-in duration-300 border border-gray-100">
           
           {/* Header */}
           <div className="bg-[#007bff] p-4 flex justify-between items-center text-white shrink-0">
              <div className="flex items-center gap-2">
                 <Bot className="w-6 h-6" />
                 <span className="font-bold text-lg">NeuroPath AI</span>
              </div>
              <button onClick={toggleChatWidget} className="hover:bg-blue-600 p-1 rounded">
                 <Minimize2 className="w-5 h-5" />
              </button>
           </div>

           {/* Messages */}
           <div className="flex-1 overflow-y-auto p-4 bg-gray-50 space-y-4">
              {messages.map((msg) => (
                  <div key={msg.id} className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                     {msg.role === 'model' && (
                        <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center shrink-0 text-white text-xs">AI</div>
                     )}
                     
                     <div className={`
                        max-w-[80%] p-3 rounded-2xl text-sm relative group
                        ${msg.role === 'user' ? 'bg-[#007bff] text-white rounded-tr-none' : 'bg-white border border-gray-200 text-gray-800 rounded-tl-none'}
                     `}>
                        {msg.role === 'model' && (
                             <button
                               onClick={() => speak(msg.text, true)}
                               className="absolute -top-2 -right-2 bg-white text-[#007bff] rounded-full p-1 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity z-10"
                            >
                               <Volume2 className="w-3 h-3" />
                            </button>
                        )}

                        {msg.role === 'model' ? (
                            <div className="markdown-content text-sm" dangerouslySetInnerHTML={renderMarkdown(msg.text)} />
                        ) : (
                            <p className="whitespace-pre-wrap">{msg.text}</p>
                        )}
                     </div>

                     {msg.role === 'user' && (
                        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center shrink-0">
                           <UserIcon className="w-4 h-4 text-gray-500" />
                        </div>
                     )}
                  </div>
              ))}
              {isLoading && (
                  <div className="flex gap-2 justify-start">
                     <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center shrink-0 text-white text-xs">
                        <RefreshCcw className="w-3 h-3 animate-spin" />
                     </div>
                     <div className="bg-white border border-gray-200 p-3 rounded-2xl rounded-tl-none flex gap-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '100ms'}}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '200ms'}}></div>
                     </div>
                  </div>
              )}
              <div ref={messagesEndRef} />
           </div>

           {/* Input */}
           <div className="p-3 bg-white border-t border-gray-100 shrink-0">
              <div className="flex items-center gap-2 bg-gray-100 rounded-full px-4 py-2">
                 <input 
                    type="text"
                    className="flex-1 bg-transparent outline-none text-sm text-gray-800"
                    placeholder="Ask a question..."
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={isLoading}
                 />
                 <button 
                    onClick={handleSendMessage}
                    disabled={!inputValue.trim() || isLoading}
                    className={`p-2 rounded-full ${inputValue.trim() ? 'bg-[#007bff] text-white' : 'bg-gray-300 text-gray-500'}`}
                 >
                    <Send className="w-4 h-4" />
                 </button>
              </div>
           </div>

        </div>
      )}
    </>
  );
};
