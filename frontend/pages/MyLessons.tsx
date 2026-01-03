import React from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { Button } from '../components/UI';
import { Play, CheckSquare, ArrowLeft } from 'lucide-react';
import { useStore } from '../store';

export const MyLessons: React.FC = () => {
  const { setScreen } = useStore();

  return (
    <DashboardLayout>
       <div className="flex items-center gap-4 mb-6 cursor-pointer" onClick={() => setScreen('dashboard')}>
          <ArrowLeft className="text-black w-6 h-6" />
          <span className="font-bold text-lg">Back to Path</span>
       </div>

       <h1 className="text-4xl font-bold text-black mb-2">Introduction to Python Variables</h1>
       <p className="text-gray-500 text-lg mb-8">Master in Python Variables that can help you learn programming fundamentals</p>

       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          
          {/* Main Video Area */}
          <div className="lg:col-span-2">
             <div className="bg-white rounded-3xl border-2 border-gray-300 p-2 shadow-sm relative overflow-hidden aspect-video flex items-center justify-center group cursor-pointer mb-6">
                {/* Mock Video Thumbnail */}
                <div className="absolute inset-0 bg-[#a5b4fc] flex items-center justify-center">
                    <div className="flex items-center gap-8 opacity-90">
                       <div className="text-9xl font-bold text-gray-700/20">PYTHON</div>
                    </div>
                     {/* Decorative Elements matching image roughly */}
                     <div className="absolute left-10 top-10 text-9xl text-blue-900/10 font-black">PY</div>
                     <div className="absolute right-0 bottom-0 w-1/2 h-full bg-gradient-to-l from-[#818cf8]/50 to-transparent"></div>
                     <img src="https://upload.wikimedia.org/wikipedia/commons/c/c3/Python-logo-notext.svg" className="absolute left-20 top-20 w-32 h-32 opacity-80" alt="Python" />
                </div>
                
                <div className="w-20 h-20 bg-black/60 rounded-full flex items-center justify-center backdrop-blur-sm z-10 group-hover:scale-110 transition-transform">
                   <Play className="w-10 h-10 text-white ml-2" fill="white" />
                </div>
                
                <div className="absolute bottom-10 left-0 right-0 text-center font-bold text-3xl text-gray-800 drop-shadow-md">
                   Preview this course
                </div>
             </div>

             <Button fullWidth className="!bg-[#d946ef] hover:!bg-[#c026d3] !text-white !text-xl !py-4 rounded-xl shadow-none">
                Complete Lesson & Next
             </Button>
          </div>

          {/* Sidebar Info */}
          <div className="space-y-6">
             
             {/* What you'll learn */}
             <div className="bg-[#dbdbdb] rounded-2xl p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">What you'll learn</h2>
                <div className="space-y-4">
                   <div className="flex items-start gap-3">
                      <div className="bg-gray-600 p-1 rounded mt-1"><CheckSquare className="w-3 h-3 text-white" /></div>
                      <span className="text-sm text-gray-700 font-medium">Have complete understanding of python variables</span>
                   </div>
                   <div className="flex items-start gap-3">
                      <div className="bg-gray-600 p-1 rounded mt-1"><CheckSquare className="w-3 h-3 text-white" /></div>
                      <span className="text-sm text-gray-700 font-medium">Apply best practice and techniques to make better variable declerations</span>
                   </div>
                   <div className="flex items-start gap-3">
                      <div className="bg-gray-600 p-1 rounded mt-1"><CheckSquare className="w-3 h-3 text-white" /></div>
                      <span className="text-sm text-gray-700 font-medium">Learn all the types of python variables</span>
                   </div>
                   <div className="flex items-start gap-3">
                      <div className="bg-gray-600 p-1 rounded mt-1"><CheckSquare className="w-3 h-3 text-white" /></div>
                      <span className="text-sm text-gray-700 font-medium">The use of each variable and when and where to use it</span>
                   </div>
                </div>
             </div>

             {/* Course Includes */}
             <div className="bg-[#dbdbdb] rounded-2xl p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Course Includes</h2>
                <ul className="space-y-3 list-disc pl-5 text-sm font-medium text-black">
                   <li>11 hours on-demand videos</li>
                   <li>2 downloadable resources</li>
                   <li>Full lifetime access</li>
                   <li>Access on mobile and TV</li>
                   <li>Certificate of Completion</li>
                </ul>
             </div>

          </div>
       </div>
       
       <hr className="border-gray-400 mb-8" />

       {/* Timeline Footer */}
       <div className="flex justify-between items-start relative pb-12">
           <div className="absolute top-4 left-0 right-0 h-1 bg-green-500 z-0"></div>
           {/* Masking the line for unfinished parts would be needed in real app, here simplified */}
           <div className="absolute top-4 right-0 w-1/3 h-1 bg-[#007bff] z-0"></div>

           {/* Step 1 */}
           <div className="relative z-10 flex flex-col items-center w-1/4">
               <div className="w-8 h-8 bg-green-500 rounded-full border-4 border-[#e5e5e5] mb-2"></div>
               <div className="bg-[#dbdbdb] p-4 rounded-xl text-center w-full shadow-sm">
                   <div className="font-bold text-lg">Started</div>
                   <div className="text-gray-500 text-xs">9.15 AM, December 1, 2024</div>
               </div>
           </div>

           {/* Step 2 */}
           <div className="relative z-10 flex flex-col items-center w-1/4">
               <div className="w-8 h-8 bg-green-500 rounded-full border-4 border-[#e5e5e5] mb-2"></div>
               <div className="bg-[#dbdbdb] p-4 rounded-xl text-center w-full shadow-sm mt-12">
                   <div className="font-bold text-lg">Lesson 1 Completed</div>
                   <div className="text-gray-500 text-xs">4.30 PM, December 2, 2024</div>
               </div>
           </div>

           {/* Step 3 */}
           <div className="relative z-10 flex flex-col items-center w-1/4">
               <div className="w-8 h-8 bg-green-500 rounded-full border-4 border-[#e5e5e5] mb-2"></div>
               <div className="bg-[#dbdbdb] p-4 rounded-xl text-center w-full shadow-sm">
                   <div className="font-bold text-lg">Lesson 2 Completed</div>
                   <div className="text-gray-500 text-xs">3.20 PM, December 5, 2024</div>
               </div>
           </div>

           {/* Step 4 */}
           <div className="relative z-10 flex flex-col items-center w-1/4">
               <div className="w-8 h-8 bg-[#007bff] rounded-full border-4 border-[#e5e5e5] mb-2"></div>
               <div className="bg-[#dbdbdb] p-4 rounded-xl text-center w-full shadow-sm mt-12">
                   <div className="font-bold text-lg">Lesson 3 Completing</div>
                   <div className="text-gray-500 text-xs">Ongoing ...</div>
               </div>
           </div>

       </div>
    </DashboardLayout>
  );
};