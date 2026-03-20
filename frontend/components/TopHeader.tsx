import React, { useState, useEffect, useRef } from 'react';
import { Search, Bell, Flame, Sliders, Sun, Volume2, Moon, EyeOff, X, Check, CheckCheck, Clock, Menu } from 'lucide-react';
import { useStore } from '../store';
import { FocusTimer } from './FocusTimer';
import { FairnessWidget } from './FairnessWidget';
import { api } from '../utils/api';

export const TopHeader: React.FC = () => {
  const { user, dashboardStats, accessibilitySettings, updateAccessibilitySetting, toggleQuietMode, theme, setLessonSearchQuery, setScreen, toggleSidebar } = useStore();
  const [showSensoryTools, setShowSensoryTools] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const notifRef = useRef<HTMLDivElement>(null);

  const date = new Date();
  const timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  const dateStr = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  // Fetch notifications
  useEffect(() => {
    const fetchNotifs = async () => {
      try {
        const notifs = await api.getNotifications();
        setNotifications(notifs);
        const countData = await api.getUnreadNotificationCount();
        setUnreadCount(countData.count);
      } catch (e) {
        // Fallback local notifications
        setNotifications([
          { id: '1', title: 'Welcome!', message: 'Start your learning journey today.', type: 'info', read: false, createdAt: new Date().toISOString() },
          { id: '2', title: 'Daily Goal', message: `Your daily goal is ${dashboardStats.dailyGoalTarget} lessons.`, type: 'success', read: false, createdAt: new Date().toISOString() },
        ]);
        setUnreadCount(2);
      }
    };
    fetchNotifs();
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLessonSearchQuery(searchQuery.trim());
      setScreen('my-lessons');
      setSearchQuery('');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.markAllNotificationsRead();
    } catch (e) { /* fallback */ }
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  const handleMarkRead = async (id: string) => {
    try {
      await api.markNotificationRead(id);
    } catch (e) { /* fallback */ }
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const getTimeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 mb-6 sm:mb-8 relative pt-3 sm:pt-4 px-2 sm:px-4">
      <div className="flex items-center gap-3 lg:hidden no-print">
        <button onClick={toggleSidebar} className="p-2 rounded-xl border bg-white shadow-sm" aria-label="Open menu">
          <Menu className="w-5 h-5" />
        </button>
      </div>
      {/* Search Bar */}
      <form onSubmit={handleSearch} className="rounded-full flex items-center px-3 sm:px-4 py-2.5 sm:py-3 shadow-sm w-full md:w-1/3 border" style={{ backgroundColor: theme.cardBg, borderColor: theme.progressTrack }}>
        <Search className="w-5 h-5 mr-3" style={{ color: theme.secondaryText }} />
        <input
          type="text"
          placeholder="Search courses ..."
          className="bg-transparent outline-none w-full placeholder-gray-400"
          style={{ color: theme.primaryText }}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        {searchQuery && (
          <button type="button" onClick={() => setSearchQuery('')} className="p-1">
            <X className="w-4 h-4 text-gray-400" />
          </button>
        )}
      </form>

      {/* Center - Tools */}
      <div className="hidden lg:flex items-center gap-3">
        <FocusTimer />
        <div id="fairness-widget-btn">
          <FairnessWidget variant="header" />
        </div>
      </div>

      {/* Right Header Actions */}
      <div className="flex items-center gap-2 sm:gap-4 self-end md:self-auto">

        {/* Sensory Tools Button */}
        <div className="relative">
          <button
            id="sensory-tools-btn"
            onClick={() => setShowSensoryTools(!showSensoryTools)}
            className={`p-2.5 rounded-full shadow-sm border transition-all`}
            style={{
              backgroundColor: accessibilitySettings.isQuietMode ? theme.highlight + '20' : theme.cardBg,
              borderColor: theme.progressTrack,
              color: accessibilitySettings.isQuietMode ? theme.highlight : theme.secondaryText
            }}
            title="Sensory Tools & Mods"
          >
            <Sliders className="w-5 h-5" />
          </button>

          {showSensoryTools && (
            <div className="absolute right-0 top-14 w-72 rounded-2xl shadow-xl border p-5 z-50 animate-in fade-in slide-in-from-top-2" style={{ backgroundColor: theme.cardBg, borderColor: theme.progressTrack }}>
              <div className="flex justify-between items-center mb-4">
                <h4 className="font-bold text-sm" style={{ color: theme.primaryText }}>Sensory Tools</h4>
                <span className="text-[10px] px-2 py-0.5 rounded" style={{ backgroundColor: theme.highlight + '15', color: theme.highlight }}>MODS</span>
              </div>

              <button
                onClick={toggleQuietMode}
                className="w-full flex items-center justify-between p-3 rounded-xl mb-4 transition-colors border"
                style={{
                  backgroundColor: accessibilitySettings.isQuietMode ? theme.highlight + '10' : theme.mainBg,
                  borderColor: accessibilitySettings.isQuietMode ? theme.highlight + '30' : theme.progressTrack
                }}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full" style={{ backgroundColor: accessibilitySettings.isQuietMode ? theme.highlight + '20' : theme.progressTrack, color: accessibilitySettings.isQuietMode ? theme.highlight : theme.secondaryText }}>
                    <Moon className="w-4 h-4" />
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-bold" style={{ color: theme.primaryText }}>Quiet Mode</div>
                    <div className="text-[10px]" style={{ color: theme.secondaryText }}>Mutes sound, dims screen</div>
                  </div>
                </div>
                <div className="w-10 h-5 rounded-full relative transition-colors" style={{ backgroundColor: accessibilitySettings.isQuietMode ? theme.highlight : theme.progressTrack }}>
                  <div className={`absolute top-1 w-3 h-3 rounded-full bg-white transition-all ${accessibilitySettings.isQuietMode ? 'left-6' : 'left-1'}`}></div>
                </div>
              </button>

              <div className="mb-4">
                <div className="flex justify-between text-xs mb-1 font-medium" style={{ color: theme.secondaryText }}>
                  <span className="flex items-center gap-1"><Sun className="w-3 h-3" /> Brightness</span>
                  <span>{accessibilitySettings.brightness}%</span>
                </div>
                <input
                  type="range" min="50" max="120"
                  value={accessibilitySettings.brightness}
                  onChange={(e) => updateAccessibilitySetting({ brightness: parseInt(e.target.value) })}
                  className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  style={{ accentColor: theme.highlight }}
                />
              </div>

              <div className="mb-2">
                <div className="flex justify-between text-xs mb-1 font-medium" style={{ color: theme.secondaryText }}>
                  <span className="flex items-center gap-1"><Volume2 className="w-3 h-3" /> App Volume</span>
                  <span>{Math.round(accessibilitySettings.appVolume * 100)}%</span>
                </div>
                <input
                  type="range" min="0" max="1" step="0.1"
                  value={accessibilitySettings.appVolume}
                  onChange={(e) => updateAccessibilitySetting({ appVolume: parseFloat(e.target.value) })}
                  className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  style={{ accentColor: theme.highlight }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="w-px h-8 bg-gray-200 mx-1"></div>

        {/* Daily Streak */}
        <div className="flex items-center gap-1 px-3 py-1.5 rounded-full border hidden sm:flex" style={{ backgroundColor: theme.highlight + '10', borderColor: theme.highlight + '20' }} title="Current Day Streak">
          <Flame className="w-5 h-5 animate-pulse" style={{ color: theme.highlight, fill: theme.highlight }} />
          <span className="font-bold" style={{ color: theme.highlight }}>{dashboardStats.learningStreak}</span>
        </div>

        {/* Notification Bell with Panel */}
        <div className="relative" ref={notifRef}>
          <button
            className="relative cursor-pointer p-2 rounded-full hover:bg-gray-100 transition-colors"
            onClick={() => setShowNotifications(!showNotifications)}
            title="Notifications"
          >
            <Bell className="w-6 h-6" style={{ color: theme.secondaryText }} />
            {unreadCount > 0 && (
              <div className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] rounded-full flex items-center justify-center text-[10px] font-bold text-white px-1" style={{ backgroundColor: '#EF4444' }}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </div>
            )}
          </button>

          {/* Notifications Panel */}
          {showNotifications && (
            <div className="absolute right-0 top-12 w-80 md:w-96 rounded-2xl shadow-2xl border z-50 overflow-hidden animate-in fade-in slide-in-from-top-2" style={{ backgroundColor: theme.cardBg, borderColor: theme.progressTrack }}>
              {/* Header */}
              <div className="p-4 border-b flex justify-between items-center" style={{ borderColor: theme.progressTrack }}>
                <h3 className="font-bold" style={{ color: theme.primaryText }}>Notifications</h3>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <button
                      onClick={handleMarkAllRead}
                      className="text-xs font-medium px-2 py-1 rounded-lg hover:opacity-80"
                      style={{ color: theme.highlight, backgroundColor: theme.highlight + '10' }}
                    >
                      <CheckCheck className="w-3 h-3 inline mr-1" />Mark all read
                    </button>
                  )}
                  <button onClick={() => setShowNotifications(false)} className="p-1 rounded-lg hover:bg-gray-100">
                    <X className="w-4 h-4" style={{ color: theme.secondaryText }} />
                  </button>
                </div>
              </div>

              {/* Notification List */}
              <div className="max-h-[400px] overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center" style={{ color: theme.secondaryText }}>
                    <Bell className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    <p className="text-sm">No notifications yet</p>
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className="p-4 border-b cursor-pointer hover:opacity-90 transition-all flex gap-3"
                      style={{
                        borderColor: theme.progressTrack + '60',
                        backgroundColor: notif.read ? 'transparent' : theme.highlight + '05',
                      }}
                      onClick={() => handleMarkRead(notif.id)}
                    >
                      {/* Unread dot */}
                      <div className="mt-1.5 shrink-0">
                        {!notif.read ? (
                          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: theme.highlight }}></div>
                        ) : (
                          <div className="w-2.5 h-2.5 rounded-full bg-transparent"></div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start">
                          <h4 className={`text-sm ${notif.read ? 'font-medium' : 'font-bold'}`} style={{ color: theme.primaryText }}>
                            {notif.title}
                          </h4>
                          <span className="text-[10px] shrink-0 ml-2" style={{ color: theme.secondaryText }}>
                            {getTimeAgo(notif.createdAt)}
                          </span>
                        </div>
                        <p className="text-xs mt-0.5 leading-relaxed" style={{ color: theme.secondaryText }}>{notif.message}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col items-end border-r pr-6 hidden md:flex" style={{ borderColor: theme.progressTrack }}>
          <span className="font-bold text-sm" style={{ color: theme.highlight }}>{timeStr}</span>
          <span className="text-xs font-semibold" style={{ color: theme.secondaryText }}>{dateStr}</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right hidden lg:block">
            <div className="text-sm font-bold" style={{ color: theme.primaryText }}>{user?.name || 'User'}</div>
            <div className="text-xs" style={{ color: theme.secondaryText }}>Student</div>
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