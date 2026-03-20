import React, { useState, useEffect, useRef } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { Button } from '../components/UI';
import {
   Play, CheckSquare, ArrowLeft, Search, Youtube, RefreshCcw,
   BookOpen, Clock, PlusCircle, AlertCircle, Heart, CheckCircle,
   List, Save, Zap, WifiOff, Star, Maximize2, Minimize2,
   Brain, FileText, Share2, MoreVertical, X, Filter, Bookmark, Captions
} from 'lucide-react';
import { useStore, Lesson } from '../store';
import { speak } from '../utils/speech';
import { api } from '../utils/api';
import { renderMarkdown } from '../utils/textFormatting';
import { PopQuizModal } from '../components/PopQuizModal';

export const MyLessons: React.FC = () => {
   const {
      setScreen, isTTSEnabled, googleAccessToken, lessonSearchQuery, setLessonSearchQuery,
      addToPath, activeCourse, startedCourses, selectedSubjects, extraLearningComments,
      navigatedFromResume, acknowledgeResumeNavigation, showNotification, isOffline,
      savedLessons, toggleSavedLesson, lessonNotes, updateLessonNote, completeLesson,
      rateLesson, theme, accessibilitySettings, user,
      trackVideoSelection, pathVector, bookmarks, toggleBookmark, currentScreen,
      isPopQuizOpen, struggleDetected, struggleType, videoProgress, updateVideoProgress
   } = useStore();

   // --- Search & Library State ---
   const [query, setQuery] = useState('');
   const [videos, setVideos] = useState<Lesson[]>([]);
   const [selectedVideo, setSelectedVideo] = useState<Lesson | null>(null);
   const [isLoading, setIsLoading] = useState(false);
   const [searchError, setSearchError] = useState<string | null>(null);
   const [durationFilter, setDurationFilter] = useState<'all' | 'short' | 'medium' | 'long'>('all');
   const [showBookmarksOnly, setShowBookmarksOnly] = useState(false);

   // --- Video Workspace State ---
   const [activeTab, setActiveTab] = useState<'ai' | 'notes' | 'info' | 'transcript'>('ai');
   const [isFocusMode, setIsFocusMode] = useState(false);
   const [aiChatInput, setAiChatInput] = useState('');
   const [aiMessages, setAiMessages] = useState<{ role: 'user' | 'model', text: string }[]>([]);
   const [isAiThinking, setIsAiThinking] = useState(false);
   const [relatedVideos, setRelatedVideos] = useState<Lesson[]>([]);
   const [isRelatedLoading, setIsRelatedLoading] = useState(false);
   const [rating, setRating] = useState(0);

   // Transcript State
   const [transcriptData, setTranscriptData] = useState<{ time: string, seconds: number, text: string }[]>([]);
   const [resumeSeconds, setResumeSeconds] = useState(0);

   const messagesEndRef = useRef<HTMLDivElement>(null);
   const playerHostRef = useRef<HTMLDivElement>(null);
   const playerRef = useRef<any>(null);
   const progressTimerRef = useRef<number | null>(null);
   const [playerReady, setPlayerReady] = useState(false);

   // Struggle Detection -> Auto Pause
   useEffect(() => {
      if (struggleDetected && selectedVideo) {
         // Attempt to pause video using postMessage to YouTube IFrame
         try { playerRef.current?.pauseVideo?.(); } catch { }
      }
   }, [struggleDetected, selectedVideo]);

   // Voice Control Listener
   useEffect(() => {
      const handleVoiceAction = (e: any) => {
         if (!selectedVideo) return;
         const type = e.detail?.type;

         if (type === 'rewind') {
            // Without the full YT Player API object, we can't reliably get current time to subtract 30s.
            // However, we can simulate a "restart" or handle it if we had the player instance.
            // For this implementation, we'll try a generic seek command to 0 if "rewind" implies start over in this limited context, 
            // OR simpler: just acknowledge we received it.
            // If we wanted to restart:
            // iframeRef.current?.contentWindow?.postMessage('{"event":"command","func":"seekTo","args":[0, true]}', '*');

            // Better UX for demo: notify user
            showNotification("Rewind command received (Mock)", "info");
         }

         if (type === 'next-video') {
            if (relatedVideos.length > 0) {
               handleVideoSelect(relatedVideos[0]);
               showNotification("Playing next related video", "success");
            } else {
               showNotification("No related videos to play next", "info");
            }
         }

         if (type === 'open-notes') {
            setActiveTab('notes');
            showNotification("Switched to Notes tab", "success");
         }
      };

      window.addEventListener('voice-action', handleVoiceAction);
      return () => window.removeEventListener('voice-action', handleVoiceAction);
   }, [selectedVideo, relatedVideos]);

   // --- Initial Setup & Offline Logic ---
   useEffect(() => {
      if (currentScreen === 'saved-lessons') {
         setVideos(savedLessons);
         setSearchError(savedLessons.length === 0 ? "You haven't saved any lessons yet." : null);
         return;
      }

      if (isOffline) {
         if (savedLessons.length > 0) {
            setVideos(savedLessons);
            setSearchError(null);
         } else {
            setVideos([]);
            setSearchError("No saved lessons available offline.");
         }
      }
   }, [isOffline, savedLessons, currentScreen]);


   useEffect(() => {
      const saved = localStorage.getItem('neuroPath_currentLesson');
      if (saved && !selectedVideo) {
         try { setSelectedVideo(JSON.parse(saved)); } catch { }
      }
   }, []);

   useEffect(() => {
      if (selectedVideo) localStorage.setItem('neuroPath_currentLesson', JSON.stringify(selectedVideo));
      else localStorage.removeItem('neuroPath_currentLesson');
   }, [selectedVideo]);

   useEffect(() => {
      if (navigatedFromResume) {
         acknowledgeResumeNavigation();
      }
   }, [navigatedFromResume, acknowledgeResumeNavigation]);

   useEffect(() => {
      if (navigatedFromResume || isOffline || selectedVideo || currentScreen === 'saved-lessons') return;

      if (lessonSearchQuery) {
         setQuery(lessonSearchQuery);
         handleSearchInternal(lessonSearchQuery);
         setLessonSearchQuery('');
         return;
      }

      if (selectedSubjects.length > 0 || extraLearningComments || activeCourse) {
         const pathTerms = [
            activeCourse?.title,
            ...selectedSubjects.slice(0, 3),
            extraLearningComments,
         ].filter(Boolean).join(' ');
         const constructedQuery = `${pathTerms} course tutorial`.trim();
         setQuery(constructedQuery);
         handleSearchInternal(constructedQuery);
         return;
      }

      if (videos.length === 0) {
         handleSearchInternal("Science Technology Education");
      }
   }, [lessonSearchQuery, selectedSubjects, extraLearningComments, activeCourse?.id, navigatedFromResume, isOffline, currentScreen]);

   useEffect(() => {
      if (selectedVideo && !isOffline) {
         fetchRelatedVideos(selectedVideo);
         // Initial AI Message for context
         setAiMessages([{
            role: 'model',
            text: `I'm ready to help you with **"${selectedVideo.title}"**. You can ask me to summarize it, quiz you, or explain complex terms.`
         }]);

         // Simulate Transcript Generation (Mock)
         generateMockTranscript(selectedVideo);
      }
   }, [selectedVideo, isOffline]);

   useEffect(() => {
      return () => {
         if (progressTimerRef.current) window.clearInterval(progressTimerRef.current);
      };
   }, []);

   const formatTime = (totalSeconds: number) => {
      const mins = Math.floor(totalSeconds / 60);
      const secs = Math.floor(totalSeconds % 60);
      return `${mins}:${secs.toString().padStart(2, '0')}`;
   };

   const persistProgress = async (videoId: string, seconds: number, title?: string) => {
      updateVideoProgress(videoId, seconds);
      try { await api.saveVideoProgress(videoId, seconds, title); } catch { }
   };

   const seekToTimestamp = (seconds: number) => {
      try { playerRef.current?.seekTo?.(seconds, true); } catch { }
   };

   useEffect(() => {
      if (!selectedVideo) return;
      let cancelled = false;
      (async () => {
         try {
            const remote = await api.getVideoProgress(selectedVideo.id).catch(() => null);
            const local = videoProgress[selectedVideo.id] || 0;
            const next = Math.max(local, Number(remote?.timestamp || 0));
            if (!cancelled) setResumeSeconds(next);
         } catch {
            if (!cancelled) setResumeSeconds(videoProgress[selectedVideo.id] || 0);
         }
      })();
      return () => { cancelled = true; };
   }, [selectedVideo?.id]);

   useEffect(() => {
      if (!selectedVideo || !playerHostRef.current) return;
      let cancelled = false;

      const mountPlayer = () => {
         const YT = (window as any).YT;
         if (!YT?.Player || !playerHostRef.current || cancelled) return;
         playerHostRef.current.innerHTML = '<div id="neuroPath-yt-player"></div>';
         if (progressTimerRef.current) window.clearInterval(progressTimerRef.current);
         playerRef.current = new YT.Player('neuroPath-yt-player', {
            width: '100%',
            height: '100%',
            videoId: selectedVideo.id,
            playerVars: { playsinline: 1, rel: 0 },
            events: {
               onReady: () => {
                  setPlayerReady(true);
                  const iframe = playerRef.current?.getIframe?.();
                  if (iframe) {
                     iframe.style.width = '100%';
                     iframe.style.height = '100%';
                     iframe.style.position = 'absolute';
                     iframe.style.inset = '0';
                  }
                  const initial = resumeSeconds || 0;
                  if (initial > 0) {
                     try { playerRef.current?.seekTo?.(initial, true); } catch { }
                  }
                  const duration = Number(playerRef.current?.getDuration?.() || 0);
                  generateMockTranscript(selectedVideo, duration);
               },
               onStateChange: (event: any) => {
                  const state = event.data;
                  if (state === YT.PlayerState.PLAYING) {
                     if (progressTimerRef.current) window.clearInterval(progressTimerRef.current);
                     progressTimerRef.current = window.setInterval(() => {
                        const current = Number(playerRef.current?.getCurrentTime?.() || 0);
                        persistProgress(selectedVideo.id, current, selectedVideo.title);
                     }, 5000);
                  }
                  if (state === YT.PlayerState.PAUSED) {
                     const current = Number(playerRef.current?.getCurrentTime?.() || 0);
                     persistProgress(selectedVideo.id, current, selectedVideo.title);
                  }
                  if (state === YT.PlayerState.ENDED) {
                     persistProgress(selectedVideo.id, Number(playerRef.current?.getDuration?.() || 0), selectedVideo.title);
                     completeLesson(selectedVideo.id);
                  }
               }
            }
         });
      };

      const ensureApi = () => {
         const w = window as any;
         if (w.YT?.Player) { mountPlayer(); return; }
         const existing = document.getElementById('youtube-iframe-api');
         if (!existing) {
            const script = document.createElement('script');
            script.id = 'youtube-iframe-api';
            script.src = 'https://www.youtube.com/iframe_api';
            document.body.appendChild(script);
         }
         const prior = w.onYouTubeIframeAPIReady;
         w.onYouTubeIframeAPIReady = () => { if (typeof prior === 'function') prior(); mountPlayer(); };
      };

      setPlayerReady(false);
      ensureApi();
      return () => {
         cancelled = true;
         try {
            const current = Number(playerRef.current?.getCurrentTime?.() || 0);
            if (selectedVideo) persistProgress(selectedVideo.id, current, selectedVideo.title);
            playerRef.current?.destroy?.();
         } catch { }
         if (progressTimerRef.current) window.clearInterval(progressTimerRef.current);
      };
   }, [selectedVideo?.id, resumeSeconds]);

   useEffect(() => {
      const onVisibility = () => {
         if (document.hidden && selectedVideo) {
            try {
               const current = Number(playerRef.current?.getCurrentTime?.() || 0);
               persistProgress(selectedVideo.id, current, selectedVideo.title);
            } catch { }
         }
      };
      document.addEventListener('visibilitychange', onVisibility);
      return () => document.removeEventListener('visibilitychange', onVisibility);
   }, [selectedVideo]);


   const generateMockTranscript = (video: Lesson, durationSeconds?: number) => {
      const descLines = video.description.split('.').filter(l => l.trim().length > 5);
      const lines = descLines.length > 0 ? descLines : [
         'Introduction to the lesson and learning goals',
         'Core concepts explained with examples',
         'Important details to remember while studying',
         'Summary and next steps for practice'
      ];
      const total = Math.max(durationSeconds || 0, lines.length * 45, 180);
      const step = Math.max(15, Math.floor(total / Math.max(lines.length, 1)));
      const mock = lines.map((line, i) => ({
         seconds: Math.min(total, i * step),
         time: formatTime(Math.min(total, i * step)),
         text: line.trim().replace(/\.$/, '') + '.'
      }));
      setTranscriptData(mock);
   };

   // --- API Calls ---
   const fetchRelatedVideos = async (video: Lesson) => {
      setIsRelatedLoading(true);
      try {
         const searchTerm = `${video.channelTitle} ${video.title.split(' ').slice(0, 3).join(' ')} tutorial`;
         const results = await api.searchYouTube(searchTerm, user?.neuroType || undefined);
         setRelatedVideos(results.filter((v: Lesson) => v.id !== video.id));
      } catch (err) {
         console.error("Failed to fetch related", err);
      } finally {
         setIsRelatedLoading(false);
      }
   };

   // Educational content resources from Wikipedia, OpenStax, MIT, arXiv, OER
   const [educationalResources, setEducationalResources] = useState<any>(null);

   const handleSearchInternal = async (searchQuery: string) => {
      if (!searchQuery.trim() || isOffline) return;
      setIsLoading(true);
      setSearchError(null);
      if (!activeCourse) setSelectedVideo(null);
      try {
         // Fetch YouTube videos AND educational content in parallel
         const [ytResults, contentResults] = await Promise.all([
            api.searchYouTube(searchQuery, user?.neuroType || undefined).catch(() => []),
            api.searchContent(searchQuery, undefined, 3).catch(() => null),
         ]);
         if ((!ytResults || ytResults.length === 0) && !contentResults) {
            setSearchError("No videos found for that topic — try a different search!");
         }
         setVideos(ytResults || []);
         setEducationalResources(contentResults?.results || null);
         setSelectedVideo(null);
      } catch (error) {
         setSearchError("We're having trouble finding content right now — try a different topic!");
         showNotification("Search is temporarily unavailable", "info");
      } finally {
         setIsLoading(false);
      }
   };

   const handleSearch = (e: React.FormEvent) => {
      e.preventDefault();
      handleSearchInternal(query);
   };

   // --- AI Logic ---
   const callGemini = async (prompt: string, hidden = false) => {
      if (!selectedVideo) return;
      if (!hidden) {
         setAiMessages(prev => [...prev, { role: 'user', text: prompt }]);
      }
      setIsAiThinking(true);

      const context = `
        Current Video Context:
        Title: ${selectedVideo.title}
        Channel: ${selectedVideo.channelTitle}
        Description: ${selectedVideo.description}
        User NeuroType: ${user?.neuroType || 'General'}
      `;

      // Construct system context from PathVector
      const systemContext = `
        Adaptive Profile:
        - Pacing Preference: ${pathVector.pacing > 0.6 ? 'Fast, concise, bullet points' : 'Detailed, slow, explanatory'}
        - Math Support: ${pathVector.math_support > 0.5 ? 'High (Use visual examples)' : 'Standard'}
        - Sensory Load: ${pathVector.sensory_load < 0.4 ? 'Low (Avoid metaphor overload)' : 'Standard'}
      `;

      try {
         const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
               contents: [{ role: 'user', parts: [{ text: context + "\nUser Request: " + prompt }] }],
               systemContext: systemContext
            }),
         });

         const reader = response.body?.getReader();
         const decoder = new TextDecoder();
         let fullText = '';

         // Add placeholder
         setAiMessages(prev => [...prev, { role: 'model', text: '' }]);

         while (true) {
            const { done, value } = await reader!.read();
            if (done) break;
            fullText += decoder.decode(value, { stream: true });
            setAiMessages(prev => {
               const newArr = [...prev];
               newArr[newArr.length - 1].text = fullText;
               return newArr;
            });
         }
         if (isTTSEnabled) speak(fullText, true);

      } catch (e) {
         setAiMessages(prev => [...prev, { role: 'model', text: "I'm having trouble connecting right now." }]);
      } finally {
         setIsAiThinking(false);
      }
   };

   const handleAiAction = (type: 'summary' | 'quiz' | 'simplify' | 'why') => {
      switch (type) {
         case 'summary': callGemini("Summarize this video lesson in simple bullet points."); break;
         case 'quiz': callGemini("Create a quick 3-question quiz based on this video's topic."); break;
         case 'simplify': callGemini("Explain the main concept of this video like I'm 10 years old."); break;
         case 'why': callGemini(`Why is this video good for someone with ${user?.neuroType || 'my learning style'}?`); break;
      }
   };

   // --- Handlers ---
   const handleVideoSelect = (video: Lesson) => {
      trackVideoSelection(); // Track for auto-adaption
      localStorage.setItem('neuroPath_currentLesson', JSON.stringify(video));
      setSelectedVideo(video);
      setRating(0);
      setIsFocusMode(false);
      setActiveTab('ai');
      speak(`Opening ${video.title}`, isTTSEnabled);
      window.scrollTo({ top: 0, behavior: 'smooth' });
   };

   const handleAddToPath = () => {
      if (!selectedVideo || selectedCourse) return;
      addToPath({
         id: selectedVideo.id,
         title: selectedVideo.title,
         description: selectedVideo.description,
         thumbnail: selectedVideo.thumbnail,
         channelTitle: selectedVideo.channelTitle,
         publishTime: selectedVideo.publishTime,
         progress: 0,
         totalModules: 1,
         completedModules: 0,
         startedAt: new Date().toISOString(),
         sourceType: 'selected',
         selectedByUser: true,
      });
      showNotification("Added to learning path", "success");
   };

   // --- Render Helpers ---
   const isSaved = selectedVideo && savedLessons.some(l => l.id === selectedVideo.id);
   const selectedCourse = selectedVideo ? startedCourses.find(c => c.id === selectedVideo.id) : null;
   const isCompleted = !!selectedCourse && (selectedCourse.progress || 0) >= 100;

   // Fake duration for demo
   const getDuration = (id: string) => {
      const hash = id.charCodeAt(0) % 3;
      if (hash === 0) return "4:20";
      if (hash === 1) return "12:45";
      return "25:30";
   };

   // Filter Logic
   const sourceVideos = showBookmarksOnly
      ? Array.from(new Map([...videos, ...savedLessons].filter(v => bookmarks.includes(v.id)).map(v => [v.id, v])).values())
      : videos;

   const filteredVideos = sourceVideos.filter(v => {
      if (durationFilter === 'all') return true;
      const d = getDuration(v.id);
      const mins = parseInt(d.split(':')[0]);
      if (durationFilter === 'short') return mins < 5;
      if (durationFilter === 'medium') return mins >= 5 && mins < 20;
      if (durationFilter === 'long') return mins >= 20;
      return true;
   });

   // --- LAYOUT 1: LIBRARY VIEW ---
   if (!selectedVideo) {
      return (
         <DashboardLayout>
            {isPopQuizOpen && <PopQuizModal topic="General Knowledge" />}

            <div className="max-w-7xl mx-auto w-full">
               {/* Search Header */}
               <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8">
                  <div className="flex items-center gap-3 flex-wrap">
                     <h1 className="text-3xl font-bold text-gray-900">
                        {currentScreen === 'saved-lessons' ? 'Saved Lessons' : 'Library'}
                     </h1>
                     {currentScreen !== 'saved-lessons' && <Button variant="secondary" onPress={() => { localStorage.setItem('neuroPath_openPathGenerator', 'true'); setScreen('dashboard'); }} className="!rounded-full !py-2 !px-4 text-sm">Change Path</Button>}
                  </div>

                  {currentScreen !== 'saved-lessons' && (
                     <form onSubmit={handleSearch} className="relative w-full md:w-1/2">
                        <input
                           type="text"
                           value={query}
                           onChange={(e) => setQuery(e.target.value)}
                           placeholder={isOffline ? "Search saved lessons..." : "Search for topics..."}
                           className="w-full bg-white border border-gray-200 rounded-full py-3 pl-12 pr-4 shadow-sm focus:ring-2 focus:ring-[#007bff] focus:border-transparent outline-none"
                           aria-label="Search Lessons"
                        />
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                     </form>
                  )}
               </div>

               {/* Filters */}
               <div className="flex flex-wrap gap-2 mb-8 items-center">
                  <div className="mr-4 flex items-center gap-2">
                     <Button
                        variant={showBookmarksOnly ? 'primary' : 'secondary'}
                        onPress={() => setShowBookmarksOnly(!showBookmarksOnly)}
                        className="!py-1.5 !px-4 text-sm gap-2 !rounded-full"
                     >
                        <Bookmark className="w-4 h-4" /> Bookmarked
                     </Button>
                  </div>
                  <div className="h-6 w-px bg-gray-300 mx-2 hidden md:block"></div>
                  <Button variant={durationFilter === 'all' ? 'primary' : 'secondary'} onPress={() => setDurationFilter('all')} className="!py-1.5 !px-4 text-sm whitespace-nowrap">All</Button>
                  <Button variant={durationFilter === 'short' ? 'primary' : 'secondary'} onPress={() => setDurationFilter('short')} className="!py-1.5 !px-4 text-sm whitespace-nowrap">&lt; 5m</Button>
                  <Button variant={durationFilter === 'medium' ? 'primary' : 'secondary'} onPress={() => setDurationFilter('medium')} className="!py-1.5 !px-4 text-sm whitespace-nowrap">5-20m</Button>
                  <Button variant={durationFilter === 'long' ? 'primary' : 'secondary'} onPress={() => setDurationFilter('long')} className="!py-1.5 !px-4 text-sm whitespace-nowrap">&gt; 20m</Button>
               </div>

               {/* Active Course Banner */}
               {activeCourse && !isLoading && !showBookmarksOnly && currentScreen !== 'saved-lessons' && (
                  <div className="mb-10 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-6 text-white shadow-lg flex justify-between items-center relative overflow-hidden">
                     <div className="relative z-10">
                        <div className="text-blue-200 text-sm font-bold uppercase tracking-wider mb-1">Next Lesson</div>
                        <h2 className="text-2xl font-bold mb-2">{activeCourse.title}</h2>
                        <div className="flex items-center gap-4 text-sm">
                           <span className="bg-white/20 px-2 py-1 rounded">Module {activeCourse.completedModules + 1}</span>
                           <span>{activeCourse.channelTitle}</span>
                        </div>
                     </div>
                     <Button onPress={() => {
                        const v: Lesson = { ...activeCourse, description: activeCourse.description || 'Resume...', publishTime: activeCourse.publishTime || new Date().toISOString() };
                        localStorage.setItem('neuroPath_currentLesson', JSON.stringify(v));
                        setSelectedVideo(v);
                     }} className="!bg-white !text-blue-700 relative z-10">Start Now</Button>
                     <div className="absolute right-0 top-0 h-full w-1/3 bg-white/5 skew-x-12"></div>
                  </div>
               )}

               {/* Loading / Error */}
               {isLoading && <div className="text-center py-20"><RefreshCcw className="w-8 h-8 animate-spin mx-auto text-blue-500" /></div>}
               {searchError && <div className="text-center py-20 text-red-500 flex flex-col items-center"><AlertCircle className="mb-2" />{searchError}</div>}

               {/* Video Grid */}
               {!isLoading && !searchError && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                     {filteredVideos.map((video) => {
                        const isBookmarked = bookmarks.includes(video.id);
                        return (
                           <div key={video.id} className="group bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full overflow-hidden cursor-pointer" onClick={() => handleVideoSelect(video)}>
                              <div className="relative aspect-video">
                                 <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                 <div className="absolute bottom-2 right-2 bg-black/70 text-white text-[10px] px-1.5 py-0.5 rounded font-bold">
                                    {getDuration(video.id)}
                                 </div>
                                 <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                                    <div className="w-10 h-10 bg-white/90 rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transform scale-75 group-hover:scale-100 transition-all">
                                       <Play className="w-4 h-4 text-blue-600 ml-0.5" fill="currentColor" />
                                    </div>
                                 </div>
                                 <button
                                    onClick={(e) => { e.stopPropagation(); toggleBookmark(video.id); }}
                                    className="absolute top-2 right-2 p-1.5 bg-white/90 rounded-full hover:scale-110 transition-transform shadow-sm"
                                    title={isBookmarked ? "Remove Bookmark" : "Bookmark Lesson"}
                                 >
                                    <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-blue-600 text-blue-600' : 'text-gray-400'}`} />
                                 </button>
                              </div>
                              <div className="p-4 flex flex-col flex-1">
                                 <h3 className="font-bold text-gray-900 line-clamp-2 mb-1 group-hover:text-blue-600 transition-colors">{video.title}</h3>
                                 <div className="text-xs text-gray-500 mb-3">{video.channelTitle}</div>
                                 <div className="mt-auto flex justify-between items-center">
                                    <button
                                       onClick={(e) => { e.stopPropagation(); toggleSavedLesson(video); }}
                                       className="text-gray-400 hover:text-red-500 transition-colors"
                                       title="Save to Library"
                                    >
                                       <Heart className={`w-4 h-4 ${savedLessons.some(l => l.id === video.id) ? 'fill-red-500 text-red-500' : ''}`} />
                                    </button>
                                    <div className="text-[10px] bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                                       {video.id.charCodeAt(0) % 2 === 0 ? 'CC' : 'HD'}
                                    </div>
                                 </div>
                              </div>
                           </div>
                        )
                     })}
                  </div>
               )}

               {/* Educational Resources from Wikipedia, OpenStax, MIT OCW, arXiv, OER */}
               {educationalResources && !selectedVideo && (
                  <div className="mt-10">
                     <h2 className="text-2xl font-bold text-gray-900 mb-6">📚 Educational Resources</h2>
                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {/* Wikipedia */}
                        {(educationalResources.wikipedia || []).map((item: any) => (
                           <a key={item.id} href={item.url} target="_blank" rel="noopener noreferrer" className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-lg transition-all p-4 flex flex-col gap-2 group">
                              <div className="flex items-center gap-2 mb-1">
                                 <span className="bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded-full">Wikipedia</span>
                              </div>
                              <h3 className="font-bold text-gray-900 line-clamp-2 group-hover:text-blue-600">{item.title}</h3>
                              <p className="text-xs text-gray-500 line-clamp-3">{item.description}</p>
                           </a>
                        ))}
                        {/* OpenStax */}
                        {(educationalResources.openstax || []).map((item: any) => (
                           <a key={item.id} href={item.url} target="_blank" rel="noopener noreferrer" className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-lg transition-all p-4 flex flex-col gap-2 group">
                              <div className="flex items-center gap-2 mb-1">
                                 <span className="bg-orange-100 text-orange-700 text-[10px] font-bold px-2 py-0.5 rounded-full">OpenStax</span>
                              </div>
                              <h3 className="font-bold text-gray-900 line-clamp-2 group-hover:text-orange-600">{item.title}</h3>
                              <p className="text-xs text-gray-500 line-clamp-3">{item.description}</p>
                           </a>
                        ))}
                        {/* MIT OCW */}
                        {(educationalResources.mit_ocw || []).map((item: any) => (
                           <a key={item.id} href={item.url} target="_blank" rel="noopener noreferrer" className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-lg transition-all p-4 flex flex-col gap-2 group">
                              <div className="flex items-center gap-2 mb-1">
                                 <span className="bg-red-100 text-red-700 text-[10px] font-bold px-2 py-0.5 rounded-full">MIT OCW</span>
                              </div>
                              <h3 className="font-bold text-gray-900 line-clamp-2 group-hover:text-red-600">{item.title}</h3>
                              <p className="text-xs text-gray-500 line-clamp-3">{item.description}</p>
                           </a>
                        ))}
                        {/* arXiv */}
                        {(educationalResources.arxiv || []).map((item: any) => (
                           <a key={item.id} href={item.url} target="_blank" rel="noopener noreferrer" className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-lg transition-all p-4 flex flex-col gap-2 group">
                              <div className="flex items-center gap-2 mb-1">
                                 <span className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full">arXiv</span>
                              </div>
                              <h3 className="font-bold text-gray-900 line-clamp-2 group-hover:text-green-600">{item.title}</h3>
                              <p className="text-xs text-gray-500 line-clamp-3">{item.description}</p>
                           </a>
                        ))}
                        {/* OER Commons */}
                        {(educationalResources.oer_commons || []).map((item: any) => (
                           <a key={item.id} href={item.url} target="_blank" rel="noopener noreferrer" className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-lg transition-all p-4 flex flex-col gap-2 group">
                              <div className="flex items-center gap-2 mb-1">
                                 <span className="bg-purple-100 text-purple-700 text-[10px] font-bold px-2 py-0.5 rounded-full">OER Commons</span>
                              </div>
                              <h3 className="font-bold text-gray-900 line-clamp-2 group-hover:text-purple-600">{item.title}</h3>
                              <p className="text-xs text-gray-500 line-clamp-3">{item.description}</p>
                           </a>
                        ))}
                     </div>
                  </div>
               )}
            </div>
         </DashboardLayout>
      );
   }

   // --- LAYOUT 2: VIDEO WORKSPACE ---
   return (
      <div className={`fixed inset-0 bg-[#f8fafc] z-[100] flex flex-col ${isFocusMode ? 'bg-black' : ''} transition-colors duration-500`}>

         {/* Render Quiz Modal if triggered */}
         {isPopQuizOpen && selectedVideo && <PopQuizModal topic={selectedVideo.title} />}

         {/* Header (Hidden in Focus Mode) */}
         {!isFocusMode && (
            <div className="bg-white border-b px-3 sm:px-4 py-3 flex justify-between items-center shadow-sm shrink-0 gap-2">
               <button onClick={() => setSelectedVideo(null)} className="flex items-center gap-1 sm:gap-2 text-gray-600 hover:text-black shrink-0" aria-label="Back to Library">
                  <ArrowLeft className="w-5 h-5" /> <span className="font-bold text-sm sm:text-base hidden sm:inline">Back to {currentScreen === 'saved-lessons' ? 'Saved Lessons' : 'Library'}</span>
                  <span className="font-bold text-sm sm:hidden">Back</span>
               </button>
               <div className="font-bold text-sm sm:text-lg truncate max-w-[120px] sm:max-w-md flex-1 text-center">{selectedVideo.title}{resumeSeconds > 0 && <span className="ml-2 text-xs text-blue-500 font-medium hidden sm:inline">Resume at {formatTime(resumeSeconds)}</span>}</div>
               <div className="flex gap-2 shrink-0">
                  <Button variant="ghost" onPress={() => setIsFocusMode(true)} className="!p-2 text-gray-500 hover:text-blue-600" title="Focus Mode" aria-label="Enter Focus Mode">
                     <Maximize2 className="w-5 h-5" />
                  </Button>
               </div>
            </div>
         )}

         {/* Main Workspace */}
         <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">

            {/* Left Column: Video Player */}
            <div className={`flex-1 flex flex-col ${isFocusMode ? 'justify-center bg-black' : 'bg-gray-100 p-4 lg:p-6'} overflow-y-auto`}>
               <div className={`relative w-full ${isFocusMode ? 'h-full max-h-screen' : 'h-[34vh] min-h-[260px] sm:h-[42vh] lg:h-[calc(100vh-210px)] lg:min-h-[520px] bg-black rounded-xl shadow-lg overflow-hidden'}`}>
                  <div ref={playerHostRef} className="absolute inset-0 w-full h-full" />

                  {/* Focus Mode Exit Overlay */}
                  {!playerReady && <div className="absolute inset-0 flex items-center justify-center text-white/80 text-sm">Loading lesson player...</div>}

                  {isFocusMode && (
                     <button
                        onClick={() => setIsFocusMode(false)}
                        className="absolute top-4 right-4 bg-white/10 hover:bg-white/20 text-white p-2 rounded-full backdrop-blur-md transition-all"
                        aria-label="Exit Focus Mode"
                     >
                        <Minimize2 className="w-6 h-6" />
                     </button>
                  )}
               </div>

               {/* Video Controls / Metadata (Hidden in Focus Mode) */}
               {!isFocusMode && (
                  <div className="mt-4 flex flex-col gap-4">
                     <div className="flex flex-wrap justify-between items-center bg-white p-3 sm:p-4 rounded-xl shadow-sm gap-2">
                        <div className="flex flex-wrap gap-2">
                           <Button
                              onPress={() => completeLesson(selectedVideo.id)}
                              variant={isCompleted ? 'primary' : 'outline'}
                              className={`!py-2 !px-3 sm:!px-4 gap-1 sm:gap-2 text-sm ${isCompleted ? '!bg-green-500 !border-green-500' : ''}`}
                           >
                              <CheckCircle className="w-4 h-4" /> <span className="hidden sm:inline">{isCompleted ? 'Completed' : 'Mark Complete'}</span><span className="sm:hidden">{isCompleted ? 'Done' : 'Complete'}</span>
                           </Button>
                           <Button variant="secondary" onPress={handleAddToPath} className="!py-2 !px-3 sm:!px-4 gap-1 sm:gap-2 text-sm" isDisabled={!!selectedCourse}><PlusCircle className="w-4 h-4" /> <span className="hidden sm:inline">{selectedCourse ? 'Already in Path' : 'Add to Path'}</span><span className="sm:hidden">{selectedCourse ? 'Added' : 'Add'}</span></Button>
                           <button onClick={() => toggleBookmark(selectedVideo.id, selectedVideo)} className={`p-2 rounded-lg border ${bookmarks.includes(selectedVideo.id) ? 'bg-blue-50 border-blue-200 text-blue-600' : 'border-gray-200 hover:bg-gray-50'}`}>
                              <Bookmark className={`w-5 h-5 ${bookmarks.includes(selectedVideo.id) ? 'fill-blue-600' : ''}`} />
                           </button>
                        </div>
                        <div className="flex items-center gap-1">
                           {[1, 2, 3, 4, 5].map(s => (
                              <button
                                 key={s}
                                 aria-label={`Rate ${s} stars`}
                                 onClick={() => { setRating(s); rateLesson(selectedVideo.id, s); }}
                              >
                                 <Star className={`w-5 h-5 cursor-pointer ${rating >= s ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                              </button>
                           ))}
                        </div>
                     </div>

                     {/* Speed Recommendation */}
                     <div className="bg-blue-50 border border-blue-100 p-3 rounded-lg text-sm text-blue-800 flex items-center gap-2">
                        <Zap className="w-4 h-4" />
                        <span className="font-bold">Optimization Tip:</span>
                        {theme.name === 'ADHD' ? ' Try watching at 1.25x speed for better engagement.' : ' Pause frequently to take notes.'}
                     </div>
                  </div>
               )}
            </div>

            {/* Right Column: Tools Panel (Hidden in Focus Mode) */}
            {!isFocusMode && (
               <div className="w-full lg:w-[400px] bg-white border-l border-gray-200 flex flex-col shadow-xl z-20">

                  {/* Tabs */}
                  <div className="flex border-b border-gray-100">
                     <button
                        onClick={() => setActiveTab('ai')}
                        className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 border-b-2 transition-colors ${activeTab === 'ai' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:bg-gray-50'}`}
                     >
                        <Brain className="w-4 h-4" /> AI Tutor
                     </button>
                     <button
                        onClick={() => setActiveTab('transcript')}
                        className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 border-b-2 transition-colors ${activeTab === 'transcript' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:bg-gray-50'}`}
                     >
                        <Captions className="w-4 h-4" /> Text
                     </button>
                     <button
                        onClick={() => setActiveTab('notes')}
                        className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 border-b-2 transition-colors ${activeTab === 'notes' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:bg-gray-50'}`}
                     >
                        <FileText className="w-4 h-4" /> Notes
                     </button>
                     <button
                        onClick={() => setActiveTab('info')}
                        className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 border-b-2 transition-colors ${activeTab === 'info' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:bg-gray-50'}`}
                     >
                        <List className="w-4 h-4" /> Up Next
                     </button>
                  </div>

                  {/* Tab Content */}
                  <div className="flex-1 overflow-y-auto p-4 bg-gray-50/50">

                     {/* AI TAB */}
                     {activeTab === 'ai' && (
                        <div className="flex flex-col h-full">
                           <div className="grid grid-cols-2 gap-2 mb-4">
                              <button onClick={() => handleAiAction('summary')} className="p-2 bg-purple-100 text-purple-700 rounded-lg text-xs font-bold hover:bg-purple-200 transition-colors text-left">📝 Summarize</button>
                              <button onClick={() => handleAiAction('quiz')} className="p-2 bg-emerald-100 text-emerald-700 rounded-lg text-xs font-bold hover:bg-emerald-200 transition-colors text-left">❓ Quiz Me</button>
                              <button onClick={() => handleAiAction('simplify')} className="p-2 bg-amber-100 text-amber-700 rounded-lg text-xs font-bold hover:bg-amber-200 transition-colors text-left">✨ Simplify</button>
                              <button onClick={() => handleAiAction('why')} className="p-2 bg-blue-100 text-blue-700 rounded-lg text-xs font-bold hover:bg-blue-200 transition-colors text-left">🎯 Why this?</button>
                           </div>

                           <div className="flex-1 overflow-y-auto space-y-3 mb-4 pr-2 custom-scrollbar">
                              {aiMessages.map((msg, i) => (
                                 <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-white border border-gray-200 text-gray-800 rounded-tl-none shadow-sm'}`}>
                                       {msg.role === 'model' ? (
                                          <div className="markdown-content" dangerouslySetInnerHTML={renderMarkdown(msg.text)} />
                                       ) : msg.text}
                                    </div>
                                 </div>
                              ))}
                              {isAiThinking && (
                                 <div className="flex justify-start">
                                    <div className="bg-white border p-3 rounded-2xl rounded-tl-none shadow-sm flex gap-1">
                                       <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                                       <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                       <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                                    </div>
                                 </div>
                              )}
                              <div ref={messagesEndRef} />
                           </div>

                           <div className="relative">
                              <input
                                 type="text"
                                 placeholder="Ask about the video..."
                                 className="w-full bg-white border border-gray-300 rounded-full py-2.5 pl-4 pr-10 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                                 value={aiChatInput}
                                 onChange={(e) => setAiChatInput(e.target.value)}
                                 onKeyDown={(e) => { if (e.key === 'Enter') { callGemini(aiChatInput); setAiChatInput(''); } }}
                                 aria-label="AI Chat Input"
                              />
                              <button
                                 onClick={() => { callGemini(aiChatInput); setAiChatInput(''); }}
                                 className="absolute right-1.5 top-1.5 p-1.5 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:opacity-50"
                                 disabled={!aiChatInput.trim() || isAiThinking}
                                 aria-label="Send AI Message"
                              >
                                 <ArrowLeft className="w-3 h-3 rotate-90" />
                              </button>
                           </div>
                        </div>
                     )}

                     {/* TRANSCRIPT TAB */}
                     {activeTab === 'transcript' && (
                        <div className="h-full flex flex-col">
                           <h3 className="text-sm font-bold text-gray-700 mb-2 flex justify-between items-center">
                              <span>Transcript</span>
                              <span className="text-[10px] text-gray-400 font-normal">Auto-generated</span>
                           </h3>
                           <div className="flex-1 overflow-y-auto space-y-2 pr-2">
                              {transcriptData.map((line, idx) => (
                                 <div key={idx} onClick={() => seekToTimestamp(line.seconds)} className="flex gap-3 p-2 hover:bg-white rounded-lg cursor-pointer group transition-colors">
                                    <span className="text-xs text-blue-500 font-mono mt-0.5">{line.time}</span>
                                    <p className="text-sm text-gray-700 leading-snug group-hover:text-black">{line.text}</p>
                                 </div>
                              ))}
                              {transcriptData.length === 0 && (
                                 <div className="text-center py-10 text-gray-400 text-sm">
                                    Generating transcript...
                                 </div>
                              )}
                           </div>
                        </div>
                     )}

                     {/* NOTES TAB */}
                     {activeTab === 'notes' && (
                        <div className="h-full flex flex-col">
                           <h3 className="text-sm font-bold text-gray-700 mb-2">My Lesson Notes</h3>
                           <textarea
                              className="flex-1 w-full p-4 border border-gray-200 rounded-xl resize-none outline-none focus:border-blue-500 text-sm leading-relaxed"
                              placeholder="Start typing notes..."
                              value={lessonNotes[selectedVideo.id] || ''}
                              onChange={(e) => updateLessonNote(selectedVideo.id, e.target.value)}
                           />
                           <div className="mt-2 text-xs text-gray-400 flex justify-end items-center gap-1">
                              <Save className="w-3 h-3" /> Auto-saved locally
                           </div>
                        </div>
                     )}

                     {/* INFO / RELATED TAB */}
                     {activeTab === 'info' && (
                        <div className="space-y-4">
                           <div className="bg-white p-4 rounded-xl border border-gray-200">
                              <h4 className="font-bold text-gray-900 mb-2">Description</h4>
                              <p className="text-xs text-gray-600 whitespace-pre-wrap leading-relaxed max-h-40 overflow-y-auto">
                                 {selectedVideo.description}
                              </p>
                              <div className="mt-3 flex gap-2">
                                 {selectedVideo.difficulty && <span className="text-[10px] bg-gray-100 px-2 py-1 rounded-full uppercase font-bold text-gray-500">{selectedVideo.difficulty}</span>}
                                 {selectedVideo.year && <span className="text-[10px] bg-gray-100 px-2 py-1 rounded-full font-bold text-gray-500">{selectedVideo.year}</span>}
                              </div>
                           </div>

                           <div>
                              <h4 className="font-bold text-gray-900 mb-3 text-sm">Up Next</h4>
                              <div className="space-y-3">
                                 {isRelatedLoading ? <div className="text-center py-4"><RefreshCcw className="w-5 h-5 animate-spin mx-auto text-gray-400" /></div> :
                                    relatedVideos.map(vid => (
                                       <div key={vid.id} className="flex gap-3 cursor-pointer hover:bg-white p-2 rounded-lg transition-colors group" onClick={() => setSelectedVideo(vid)}>
                                          <img src={vid.thumbnail} className="w-24 h-14 object-cover rounded bg-gray-200" />
                                          <div className="flex-1 min-w-0">
                                             <div className="text-xs font-bold text-gray-800 line-clamp-2 group-hover:text-blue-600">{vid.title}</div>
                                             <div className="text-[10px] text-gray-500 truncate">{vid.channelTitle}</div>
                                          </div>
                                       </div>
                                    ))
                                 }
                              </div>
                           </div>
                        </div>
                     )}

                  </div>
               </div>
            )}

         </div>
      </div>
   );
};