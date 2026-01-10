
import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { Button } from '../components/UI';
import { Play, CheckSquare, ArrowLeft, Search, Youtube, RefreshCcw, BookOpen, Clock, Calendar, PlusCircle } from 'lucide-react';
import { useStore } from '../store';
import { speak } from '../utils/speech';
import { api } from '../utils/api';

// --- Types ---
interface Lesson {
   id: string;
   title: string;
   description: string;
   thumbnail: string;
   channelTitle: string;
   publishTime: string;
}

export const MyLessons: React.FC = () => {
   const {
      setScreen,
      isTTSEnabled,
      googleAccessToken,
      lessonSearchQuery,
      setLessonSearchQuery,
      addToPath,
      activeCourse,
      startedCourses, // Added to check for existence
      selectedSubjects,
      extraLearningComments,
      navigatedFromResume,
      acknowledgeResumeNavigation
   } = useStore();

   const [query, setQuery] = useState('');
   const [videos, setVideos] = useState<Lesson[]>([]);
   const [selectedVideo, setSelectedVideo] = useState<Lesson | null>(null);
   const [isLoading, setIsLoading] = useState(false);

   // Auto-Select Logic: Only when resuming intentionally
   useEffect(() => {
      if (navigatedFromResume && activeCourse && !selectedVideo) {
         const videoFromStore: Lesson = {
            id: activeCourse.id,
            title: activeCourse.title,
            description: "Continue where you left off...",
            thumbnail: activeCourse.thumbnail,
            channelTitle: activeCourse.channelTitle,
            publishTime: new Date(activeCourse.startedAt).getFullYear().toString()
         };
         setSelectedVideo(videoFromStore);
         acknowledgeResumeNavigation(); // Reset flag so going back to search doesn't loop
      }
   }, [navigatedFromResume, activeCourse, acknowledgeResumeNavigation]);

   // Initial Auto Search Logic (only if not resuming)
   useEffect(() => {
      if (navigatedFromResume) return; // Skip search if we are about to play a video

      // 1. If we have a specific search query passed
      if (lessonSearchQuery) {
         setQuery(lessonSearchQuery);
         handleSearchInternal(lessonSearchQuery);
         setLessonSearchQuery('');
         return;
      }

      // 2. If we have selected subjects/comments, construct a query
      if (selectedSubjects.length > 0 || extraLearningComments) {
         let constructedQuery = "";

         if (extraLearningComments) {
            constructedQuery += extraLearningComments + " ";
         }

         if (selectedSubjects.length > 0) {
            constructedQuery += selectedSubjects.slice(0, 2).join(" ") + " ";
         }

         constructedQuery += "course tutorial";

         setQuery(constructedQuery.trim());
         handleSearchInternal(constructedQuery.trim());
         return;
      }

      // 3. Fallback default
      if (videos.length === 0 && !activeCourse) {
         handleSearchInternal("Science Technology Education");
      }
   }, [lessonSearchQuery, selectedSubjects, extraLearningComments, navigatedFromResume]);

   const handleSearchInternal = async (searchQuery: string) => {
      if (!searchQuery.trim()) return;
      setIsLoading(true);
      // Note: We don't clear selectedVideo here to allow searching while watching, 
      // but the UI structure toggles between view 1 and 2. 
      // If searching, we usually want to see results.
      if (!activeCourse) setSelectedVideo(null);

      try {
         let results = [];

         if (googleAccessToken) {
            const q = encodeURIComponent(`${searchQuery}`);
            const response = await fetch(
               `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=9&q=${q}&type=video`,
               {
                  headers: {
                     'Authorization': `Bearer ${googleAccessToken}`,
                     'Accept': 'application/json'
                  }
               }
            );

            if (!response.ok) {
               console.warn("Client side fetch failed, falling back to backend");
               results = await api.searchYouTube(searchQuery);
            } else {
               const data = await response.json();
               results = (data.items || []).map((item: any) => ({
                  id: item.id.videoId,
                  title: item.snippet.title,
                  description: item.snippet.description,
                  thumbnail: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.medium?.url,
                  channelTitle: item.snippet.channelTitle,
                  publishTime: item.snippet.publishTime
               }));
            }
         } else {
            results = await api.searchYouTube(searchQuery);
         }

         setVideos(results);
         setSelectedVideo(null); // Force back to list view on new search
      } catch (error) {
         console.error("Failed to search videos", error);
         setVideos([]);
      } finally {
         setIsLoading(false);
      }
   };

   const handleSearch = (e: React.FormEvent) => {
      e.preventDefault();
      speak(`Searching for ${query}`, isTTSEnabled);
      handleSearchInternal(query);
   };

   const handleVideoSelect = (video: Lesson) => {
      setSelectedVideo(video);
      speak(`Selected lesson: ${video.title}`, isTTSEnabled);
      window.scrollTo({ top: 0, behavior: 'smooth' });
   };

   const handleResumeActive = () => {
      if (!activeCourse) return;
      const videoFromStore: Lesson = {
         id: activeCourse.id,
         title: activeCourse.title,
         description: "Continue where you left off...",
         thumbnail: activeCourse.thumbnail,
         channelTitle: activeCourse.channelTitle,
         publishTime: new Date(activeCourse.startedAt).getFullYear().toString()
      };
      setSelectedVideo(videoFromStore);
   };

   const handleAddToPath = () => {
      if (!selectedVideo) return;

      addToPath({
         id: selectedVideo.id,
         title: selectedVideo.title,
         thumbnail: selectedVideo.thumbnail,
         channelTitle: selectedVideo.channelTitle,
         progress: 0,
         totalModules: 10,
         completedModules: 0,
         startedAt: new Date().toISOString()
      });

      speak("Course added to your learning path. Taking you back to search.", isTTSEnabled);

      setSelectedVideo(null);
   };

   const renderTimeline = () => (
      <div className="flex justify-between items-start relative pb-12 mt-8">
         <div className="absolute top-4 left-0 right-0 h-1 bg-green-500 z-0"></div>
         <div className="absolute top-4 right-0 w-1/3 h-1 bg-[#007bff] z-0"></div>

         <div className="relative z-10 flex flex-col items-center w-1/4">
            <div className="w-8 h-8 bg-green-500 rounded-full border-4 border-[#e5e5e5] mb-2"></div>
            <div className="bg-[#dbdbdb] p-4 rounded-xl text-center w-full shadow-sm">
               <div className="font-bold text-lg">Started</div>
               <div className="text-gray-500 text-xs">Just now</div>
            </div>
         </div>

         <div className="relative z-10 flex flex-col items-center w-1/4">
            <div className="w-8 h-8 bg-green-500 rounded-full border-4 border-[#e5e5e5] mb-2"></div>
            <div className="bg-[#dbdbdb] p-4 rounded-xl text-center w-full shadow-sm mt-12">
               <div className="font-bold text-lg">Intro Completed</div>
               <div className="text-gray-500 text-xs">Est. 15 mins</div>
            </div>
         </div>

         <div className="relative z-10 flex flex-col items-center w-1/4">
            <div className="w-8 h-8 bg-green-500 rounded-full border-4 border-[#e5e5e5] mb-2"></div>
            <div className="bg-[#dbdbdb] p-4 rounded-xl text-center w-full shadow-sm">
               <div className="font-bold text-lg">Practice</div>
               <div className="text-gray-500 text-xs">Est. 30 mins</div>
            </div>
         </div>

         <div className="relative z-10 flex flex-col items-center w-1/4">
            <div className="w-8 h-8 bg-[#007bff] rounded-full border-4 border-[#e5e5e5] mb-2"></div>
            <div className="bg-[#dbdbdb] p-4 rounded-xl text-center w-full shadow-sm mt-12">
               <div className="font-bold text-lg">Certification</div>
               <div className="text-gray-500 text-xs">Upon Completion</div>
            </div>
         </div>
      </div>
   );

   return (
      <DashboardLayout>
         {/* Breadcrumb / Back Navigation */}
         <div className="flex items-center gap-4 mb-6 cursor-pointer" onClick={() => {
            if (selectedVideo) setSelectedVideo(null); // Go back to search
            else setScreen('dashboard'); // Go to dashboard
         }}>
            <ArrowLeft className="text-black w-6 h-6" />
            <span className="font-bold text-lg">
               {selectedVideo ? 'Back to Search' : 'Back to Dashboard'}
            </span>
         </div>

         {/* VIEW 1: Search & Results */}
         {!selectedVideo ? (
            <div className="max-w-6xl mx-auto w-full">
               <div className="text-center mb-10">
                  <h1 className="text-4xl font-bold text-black mb-3">Your Personalized Library</h1>
                  <p className="text-gray-500 text-lg">Curated content based on your selected subjects and interests.</p>
               </div>

               <form onSubmit={handleSearch} className="max-w-2xl mx-auto mb-12 relative">
                  <div className="relative group">
                     <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search for lessons..."
                        className="w-full bg-white border-2 border-gray-200 rounded-full py-4 pl-14 pr-32 text-lg outline-none focus:border-[#007bff] focus:ring-4 focus:ring-blue-100 transition-all shadow-lg shadow-blue-500/10"
                     />
                     <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 w-6 h-6" />

                     <Button
                        type="submit"
                        isDisabled={isLoading || !query.trim()}
                        className="absolute right-2 top-2 bottom-2 !rounded-full !px-6"
                     >
                        {isLoading ? <RefreshCcw className="animate-spin" /> : 'Search'}
                     </Button>
                  </div>
               </form>

               {/* Active Course Resume Banner */}
               {activeCourse && !isLoading && (
                  <div className="max-w-4xl mx-auto mb-12 p-4 bg-white border border-blue-100 rounded-xl shadow-sm flex flex-col md:flex-row justify-between items-center gap-4 animate-in fade-in slide-in-from-top-4">
                     <div className="flex items-center gap-4 w-full md:w-auto">
                        <div className="w-20 h-12 bg-gray-200 rounded overflow-hidden shrink-0">
                           <img src={activeCourse.thumbnail} alt={activeCourse.title} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1">
                           <div className="font-bold text-sm text-gray-900 line-clamp-1">Continue: {activeCourse.title}</div>
                           <div className="text-xs text-gray-500 flex items-center gap-2">
                              <span className="text-[#007bff] font-bold">{activeCourse.progress}% Complete</span>
                              <span>• {activeCourse.channelTitle}</span>
                           </div>
                        </div>
                     </div>
                     <Button variant="outline" onPress={handleResumeActive} className="!py-2 !px-4 text-sm whitespace-nowrap !rounded-lg w-full md:w-auto">
                        Resume Course
                     </Button>
                  </div>
               )}

               {isLoading && (
                  <div className="flex flex-col items-center justify-center py-20">
                     <div className="w-12 h-12 border-4 border-blue-200 border-t-[#007bff] rounded-full animate-spin mb-4"></div>
                     <p className="text-gray-500 font-medium">Curating your learning path...</p>
                  </div>
               )}

               {!isLoading && videos.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
                     {videos.map((video, idx) => (
                        <div
                           key={idx}
                           onClick={() => handleVideoSelect(video)}
                           className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 cursor-pointer group flex flex-col h-full"
                        >
                           <div className="relative aspect-video overflow-hidden">
                              <img
                                 src={video.thumbnail}
                                 alt={video.title}
                                 className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                                 <div className="w-12 h-12 bg-white/90 rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transform scale-75 group-hover:scale-100 transition-all duration-300">
                                    <Play className="w-5 h-5 text-[#007bff] ml-1" fill="currentColor" />
                                 </div>
                              </div>
                           </div>

                           <div className="p-5 flex flex-col flex-1">
                              <h3 className="font-bold text-lg text-gray-900 mb-2 line-clamp-2 leading-tight">
                                 {video.title}
                              </h3>
                              <p className="text-sm text-gray-500 mb-4 line-clamp-2">
                                 {video.description || "No description available."}
                              </p>

                              <div className="mt-auto flex items-center justify-between text-xs font-medium text-gray-400">
                                 <div className="flex items-center gap-1">
                                    <Youtube className="w-4 h-4 text-red-500" />
                                    {video.channelTitle}
                                 </div>
                                 <div>{video.publishTime ? new Date(video.publishTime).getFullYear() : 'Recent'}</div>
                              </div>
                           </div>
                        </div>
                     ))}
                  </div>
               )}
            </div>
         ) : (
            /* VIEW 2: Detail View */
            <div className="animate-in fade-in slide-in-from-right-8 duration-500">
               <div className="flex flex-col md:flex-row justify-between items-start mb-6 gap-4">
                  <div>
                     <h1 className="text-2xl md:text-4xl font-bold text-black mb-2 leading-tight">{selectedVideo.title}</h1>
                     <p className="text-gray-500 text-lg max-w-3xl line-clamp-2">{selectedVideo.description}</p>
                  </div>

                  {/* Conditionally Render Add Button: Only if NOT in path */}
                  {!startedCourses.some(c => c.id === selectedVideo.id) && (
                     <Button
                        onPress={handleAddToPath}
                        className="!bg-[#007bff] hover:!bg-blue-600 !px-8 !py-4 !rounded-full text-lg shadow-xl shadow-blue-500/30 whitespace-nowrap flex items-center gap-2"
                     >
                        <PlusCircle className="w-5 h-5 text-white" />
                        Add to Learning Path
                     </Button>
                  )}
               </div>

               <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">

                  {/* Main Video Area */}
                  <div className="lg:col-span-2">
                     <div className="bg-black rounded-3xl border-2 border-gray-300 shadow-lg overflow-hidden aspect-video flex items-center justify-center relative mb-6">
                        <iframe
                           width="100%"
                           height="100%"
                           src={`https://www.youtube.com/embed/${selectedVideo.id}`}
                           title="YouTube video player"
                           frameBorder="0"
                           allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                           allowFullScreen
                        ></iframe>
                     </div>

                     <div className="flex gap-4">
                        <Button fullWidth className="!bg-[#d946ef] hover:!bg-[#c026d3] !text-white !text-lg !py-4 rounded-xl shadow-none">
                           Mark as Complete
                        </Button>
                        <Button variant="secondary" className="!bg-white !text-gray-700 !py-4 rounded-xl shadow-none aspect-square flex items-center justify-center">
                           <BookOpen />
                        </Button>
                     </div>
                  </div>

                  {/* Sidebar Info */}
                  <div className="space-y-6">

                     {/* What you'll learn */}
                     <div className="bg-[#dbdbdb] rounded-2xl p-6">
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">What you'll learn</h2>
                        <div className="space-y-4">
                           <div className="flex items-start gap-3">
                              <div className="bg-gray-600 p-1 rounded mt-1"><CheckSquare className="w-3 h-3 text-white" /></div>
                              <span className="text-sm text-gray-700 font-medium">Core concepts of {selectedVideo.title.split(' ')[0] || 'this topic'}</span>
                           </div>
                           <div className="flex items-start gap-3">
                              <div className="bg-gray-600 p-1 rounded mt-1"><CheckSquare className="w-3 h-3 text-white" /></div>
                              <span className="text-sm text-gray-700 font-medium">Practical applications and examples</span>
                           </div>
                           <div className="flex items-start gap-3">
                              <div className="bg-gray-600 p-1 rounded mt-1"><CheckSquare className="w-3 h-3 text-white" /></div>
                              <span className="text-sm text-gray-700 font-medium">Best practices for this subject</span>
                           </div>
                        </div>
                     </div>

                     {/* Course Includes */}
                     <div className="bg-[#dbdbdb] rounded-2xl p-6">
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">Course Includes</h2>
                        <ul className="space-y-3 text-sm font-medium text-black">
                           <li className="flex items-center gap-2"><Play className="w-4 h-4" /> Comprehensive Video Lesson</li>
                           <li className="flex items-center gap-2"><BookOpen className="w-4 h-4" /> Auto-generated transcripts</li>
                           <li className="flex items-center gap-2"><Clock className="w-4 h-4" /> Self-paced learning</li>
                           <li className="flex items-center gap-2"><Calendar className="w-4 h-4" /> Lifetime access</li>
                        </ul>
                     </div>

                  </div>
               </div>

               <hr className="border-gray-400 mb-8" />

               {/* Timeline */}
               {renderTimeline()}
            </div>
         )}
      </DashboardLayout>
   );
};
