
import React, { useState } from 'react';
import { Search, Bell, Flame, Sliders, Sun, Volume2, Moon, EyeOff } from 'lucide-react';
import { useStore } from '../store';
import { FocusTimer } from './FocusTimer';
import { FairnessWidget } from './FairnessWidget';

export const TopHeader: React.FC = () => {
  const { user, dashboardStats, accessibilitySettings, updateAccessibilitySetting, toggleQuietMode } = useStore();
  const [showSensoryTools, setShowSensoryTools] = useState(false);
  const date = new Date();
  const timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  const dateStr = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  return (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 relative">
      {/* Search Bar */}
      <div className="bg-white rounded-full flex items-center px-4 py-3 shadow-sm w-full md:w-1/3 border border-gray-100">
        <Search className="text-gray-400 w-5 h-5 mr-3" />
        <input
          type="text"
          placeholder="Search your course here...."
          className="bg-transparent outline-none w-full text-gray-600 placeholder-gray-400"
        />
      </div>

      {/* Center - Tools (Focus Timer + Fairness Widget) */}
      <div className="hidden lg:flex items-center gap-3">
        <FocusTimer />
        <div id="fairness-widget-btn">
          <FairnessWidget variant="header" />
        </div>
      </div>

      {/* Right Header Actions */}
      <div className="flex items-center gap-4 self-end md:self-auto">

        {/* Sensory Tools Button */}
        <div className="relative">
          <button
            id="sensory-tools-btn"
            onClick={() => setShowSensoryTools(!showSensoryTools)}
            className={`p-2.5 rounded-full shadow-sm border transition-all ${accessibilitySettings.isQuietMode ? 'bg-indigo-100 text-indigo-700 border-indigo-200' : 'bg-white text-gray-500 border-gray-100 hover:text-[#007bff]'}`}
            title="Sensory Tools & Mods"
          >
            <Sliders className="w-5 h-5" />
          </button>

          {/* Sensory Tools Popover */}
          {showSensoryTools && (
            <div className="absolute right-0 top-14 w-72 bg-white rounded-2xl shadow-xl border border-gray-100 p-5 z-50 animate-in fade-in slide-in-from-top-2">
              <div className="flex justify-between items-center mb-4">
                <h4 className="font-bold text-gray-800 text-sm">Sensory Tools</h4>
                <span className="text-[10px] text-gray-400 bg-gray-100 px-2 py-0.5 rounded">MODS</span>
              </div>

              {/* Quiet Mode Toggle */}
              <button
                onClick={toggleQuietMode}
                className={`w-full flex items-center justify-between p-3 rounded-xl mb-4 transition-colors ${accessibilitySettings.isQuietMode ? 'bg-indigo-50 border border-indigo-100' : 'bg-gray-50 border border-gray-100 hover:bg-gray-100'}`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${accessibilitySettings.isQuietMode ? 'bg-indigo-200 text-indigo-700' : 'bg-gray-200 text-gray-500'}`}>
                    <Moon className="w-4 h-4" />
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-bold text-gray-800">Quiet Mode</div>
                    <div className="text-[10px] text-gray-500">Mutes sound, dims screen</div>
                  </div>
                </div>
                <div className={`w-10 h-5 rounded-full relative transition-colors ${accessibilitySettings.isQuietMode ? 'bg-indigo-500' : 'bg-gray-300'}`}>
                  <div className={`absolute top-1 w-3 h-3 rounded-full bg-white transition-all ${accessibilitySettings.isQuietMode ? 'left-6' : 'left-1'}`}></div>
                </div>
              </button>

              {/* Brightness Control */}
              <div className="mb-4">
                <div className="flex justify-between text-xs text-gray-500 mb-1 font-medium">
                  <span className="flex items-center gap-1"><Sun className="w-3 h-3" /> Brightness</span>
                  <span>{accessibilitySettings.brightness}%</span>
                </div>
                <input
                  type="range" min="50" max="120"
                  value={accessibilitySettings.brightness}
                  onChange={(e) => updateAccessibilitySetting({ brightness: parseInt(e.target.value) })}
                  className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#007bff]"
                />
              </div>

              {/* Volume Control */}
              <div className="mb-2">
                <div className="flex justify-between text-xs text-gray-500 mb-1 font-medium">
                  <span className="flex items-center gap-1"><Volume2 className="w-3 h-3" /> App Volume</span>
                  <span>{Math.round(accessibilitySettings.appVolume * 100)}%</span>
                </div>
                <input
                  type="range" min="0" max="1" step="0.1"
                  value={accessibilitySettings.appVolume}
                  onChange={(e) => updateAccessibilitySetting({ appVolume: parseFloat(e.target.value) })}
                  className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#007bff]"
                />
              </div>
            </div>
          )}
        </div>

        <div className="w-px h-8 bg-gray-200 mx-1"></div>

        {/* Daily Streak Counter */}
        <div className="flex items-center gap-1 bg-orange-50 px-3 py-1.5 rounded-full border border-orange-100 hidden sm:flex" title="Current Day Streak">
          <Flame className="w-5 h-5 text-orange-500 fill-orange-500 animate-pulse" />
          <span className="font-bold text-orange-600">{dashboardStats.learningStreak}</span>
        </div>

        <div className="relative cursor-pointer">
          <Bell className="text-gray-500 w-6 h-6" />
          <div className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border border-white"></div>
        </div>

        <div className="flex flex-col items-end border-r border-gray-300 pr-6 hidden md:flex">
          <span className="text-[#007bff] font-bold text-sm">{timeStr}</span>
          <span className="text-xs text-gray-500 font-semibold">{dateStr}</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right hidden lg:block">
            <div className="text-sm font-bold text-gray-900">{user?.name || 'User'}</div>
            <div className="text-xs text-gray-500">Student</div>
          </div>
          <img
            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name || 'User'}`}
            alt="Profile"
            className="w-10 h-10 rounded-full bg-gray-200 border border-white shadow-sm"
          />
        </div>
      </div>
    </div>
  );
};
