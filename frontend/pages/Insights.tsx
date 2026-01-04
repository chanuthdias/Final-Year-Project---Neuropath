import React from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { Button } from '../components/UI';
import { Search, Image, FileText, Send, Mic, ArrowUp, Edit, Trash2, Upload, Pin, HelpCircle, Plus, LayoutDashboard, Target, TrendingUp, BookOpen, Book, Settings, LogOut, Bell, Brain } from 'lucide-react';
import { useStore } from '../store';
import { Sidebar } from '../components/Sidebar';
import { TopHeader } from '../components/TopHeader';

export const Insights: React.FC = () => {
  const { user } = useStore();
  const date = new Date();
  const timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  const dateStr = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  // Custom layout for Insights to match image exactly (nested sidebar)
  return (
    <div className="min-h-screen bg-[#FFFFFF] flex">
      <Sidebar />

      {/* Inner Container: Replaces main content area with a 2-column layout */}
      <div className="flex-1 flex overflow-hidden h-screen rounded-tr-[40px]">

        {/* Inner Sidebar - Chat List */}
        <div className="w-80 bg-[rgba(0,128,254,0.5)] flex flex-col p-4 border-r border-blue-300 rounded-tr-[40px]">

          <div className="flex items-center gap-2 mb-6 text-black font-bold text-lg px-2">
            {/* Left Brain Icon */}
            <div className="flex items-center gap-2 px-2">
              <div className="w-8 h-8 bg-[#007bff] rounded-[5px] flex items-center justify-center shadow-md">
                <Brain className="text-white w-5 h-5" />
              </div>
            </div>

            {/* Text */}
            <span>New Chat</span>

            {/* Edit Icon */}
            <Edit className="ml-auto w-5 h-5 cursor-pointer" />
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
            <div className="text-xs font-bold text-black/50 mb-2 uppercase">Your Chats</div>
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="py-2 px-2 text-sm font-medium text-black truncate hover:bg-white/10 rounded cursor-pointer">
                Chat 1 - Something on chat...
              </div>
            ))}
          </div>

        </div>

        {/* Main Chat Area */}
        <div className="flex-1 bg-white flex flex-col p-6">

          {/* Top Bar (Simplified version of TopHeader for this view) */}
          <div className="flex justify-between items-center mb-8">
            <div className="flex items-center gap-2">
              <span className="font-bold text-xl">Select a model</span>
              <ArrowUp className="w-4 h-4 rotate-180" />

              <div className="flex gap-4 ml-8 text-gray-500">
                <Upload className="w-5 h-5 cursor-pointer hover:text-black" />
                <HelpCircle className="w-5 h-5 cursor-pointer hover:text-black" />
                <Trash2 className="w-5 h-5 cursor-pointer hover:text-black" />
                <Upload className="w-5 h-5 rotate-90 cursor-pointer hover:text-black" />
                <Pin className="w-5 h-5 cursor-pointer hover:text-black" />
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="relative cursor-pointer">
                <Bell className="text-gray-500 w-6 h-6" />
              </div>

              <div className="flex flex-col items-end border-r border-gray-300 pr-6">
                <span className="text-[#007bff] font-bold text-sm">{timeStr}</span>
                <span className="text-xs text-gray-500 font-semibold">{dateStr}</span>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                  <div className="text-sm font-bold text-gray-900">{user?.name || 'User'}</div>
                  <div className="text-xs text-gray-500">Computer Science</div>
                </div>
                <img
                  src="https://api.dicebear.com/7.x/avataaars/svg?seed=User"
                  alt="Profile"
                  className="w-10 h-10 rounded-full bg-gray-200 border border-white shadow-sm"
                />
              </div>
            </div>
          </div>

          {/* Welcome Area */}
          <div className="flex-1 flex flex-col justify-center max-w-5xl mx-auto w-full">
            <h1 className="text-5xl font-bold mb-2">Hello, <span className="font-extrabold">{user?.name || 'User'}</span></h1>
            <h2 className="text-4xl font-medium text-gray-900 mb-2">How can I help you today ?</h2>
            <div className="flex items-center gap-2 text-gray-400 mb-12">
              <Plus className="w-5 h-5" /> Suggested
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-[#e5e5e5] p-6 rounded-2xl h-40 flex flex-col justify-between cursor-pointer hover:bg-gray-300 transition-colors">
                  <div>
                    <h3 className="font-bold text-lg mb-1">Give me ideas</h3>
                    <p className="text-sm text-gray-600">for what to do with my lessons</p>
                  </div>
                  <div className="flex justify-between items-center text-gray-500 text-xs">
                    <span>Prompt</span>
                    <ArrowUp className="w-4 h-4" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Input Bar */}
          <div className="max-w-4xl mx-auto w-full mb-4 relative">
            <div className="border-2 border-black rounded-full p-2 pl-6 flex items-center bg-white shadow-lg">
              <Plus className="w-6 h-6 bg-black text-white rounded-full p-1 mr-4 cursor-pointer" />
              <input
                type="text"
                placeholder="Send a Message"
                className="flex-1 outline-none text-lg placeholder-gray-800"
              />
              <div className="flex items-center gap-4 pr-4">
                <Mic className="w-6 h-6 cursor-pointer" />
                <ArrowUp className="w-8 h-8 bg-black text-white rounded-full p-2 cursor-pointer" />
              </div>
            </div>
          </div>

          <div className="absolute bottom-4 right-8">
            <HelpCircle className="w-8 h-8 bg-black text-white rounded-full p-1 shadow-lg" />
          </div>

        </div>

      </div>
    </div>
  );
};