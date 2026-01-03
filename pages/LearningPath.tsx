import React from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { Button } from '../components/UI';
import { CheckCircle, Circle, Lock, Play } from 'lucide-react';

export const LearningPath: React.FC = () => {
  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-1">Your Learning Journey</h1>
        <p className="text-gray-500 text-lg">A personalized path adapted to your cognitive strengths and learning pace</p>
      </div>

      <div className="relative pl-6">
        {/* Vertical Line */}
        <div className="absolute left-[34px] top-6 bottom-12 w-0.5 bg-gray-400"></div>

        {/* Item 1 */}
        <div className="mb-8 relative z-10">
          <div className="flex gap-8">
             <div className="pt-2">
                <div className="bg-white rounded-full p-1 shadow-sm">
                    <CheckCircle className="w-10 h-10 text-green-500 fill-white" />
                </div>
             </div>
             
             <div className="flex-1 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <h3 className="text-xl font-bold text-gray-900">Foundations of Programming</h3>
                        <p className="text-gray-500 text-sm">8 of 8 modules completed</p>
                    </div>
                    <span className="bg-green-200 text-green-700 px-4 py-1 rounded-full text-xs font-bold">Beginner</span>
                </div>
                
                <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden mb-6">
                    <div className="bg-green-500 h-full rounded-full w-full"></div>
                </div>

                <div className="flex justify-end">
                    <Button variant="primary" className="!py-2 !px-4 text-sm flex items-center gap-2">
                        <span className="text-white">Restart</span>
                    </Button>
                </div>
             </div>
          </div>
        </div>

         {/* Item 2 */}
         <div className="mb-8 relative z-10">
          <div className="flex gap-8">
             <div className="pt-2">
                <div className="bg-white rounded-full p-1 shadow-sm">
                     <div className="w-10 h-10 rounded-full border-4 border-[#007bff] bg-white flex items-center justify-center">
                        <div className="w-4 h-4 bg-[#007bff] rounded-full"></div>
                     </div>
                </div>
             </div>
             
             <div className="flex-1 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <h3 className="text-xl font-bold text-gray-900">Data Structures Fundamentals</h3>
                        <p className="text-gray-500 text-sm">8 of 12 modules completed</p>
                    </div>
                    <span className="bg-yellow-100 text-yellow-700 px-4 py-1 rounded-full text-xs font-bold">Intermediate</span>
                </div>
                
                <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden mb-6">
                    <div className="bg-green-500 h-full rounded-full w-[66%]"></div>
                </div>

                <div className="flex justify-end">
                    <Button variant="primary" className="!py-2 !px-4 text-sm flex items-center gap-2">
                        <Play size={16} fill="white" /> Continue
                    </Button>
                </div>
             </div>
          </div>
        </div>

        {/* Item 3 */}
        <div className="mb-8 relative z-10">
          <div className="flex gap-8">
             <div className="pt-2">
                <div className="bg-white rounded-full p-1 shadow-sm">
                     <div className="w-10 h-10 rounded-full border-4 border-[#007bff] bg-white"></div>
                </div>
             </div>
             
             <div className="flex-1 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <h3 className="text-xl font-bold text-gray-900">Algorithm Design & Analysis</h3>
                        <p className="text-gray-500 text-sm">0 of 10 modules completed</p>
                    </div>
                    <span className="bg-yellow-100 text-yellow-700 px-4 py-1 rounded-full text-xs font-bold">Intermediate</span>
                </div>
                
                <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden mb-6">
                    <div className="bg-gray-300 h-full rounded-full w-0"></div>
                </div>

                <div className="flex justify-end">
                    <Button variant="primary" className="!py-2 !px-4 text-sm flex items-center gap-2">
                        <Play size={16} fill="white" /> Continue
                    </Button>
                </div>
             </div>
          </div>
        </div>

         {/* Item 4 */}
         <div className="mb-8 relative z-10">
          <div className="flex gap-8">
             <div className="pt-2">
                <div className="bg-transparent p-1">
                     <Lock className="w-10 h-10 text-gray-400" />
                </div>
             </div>
             
             <div className="flex-1 bg-gray-200/50 rounded-2xl p-6 shadow-inner border border-gray-200">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <h3 className="text-xl font-bold text-gray-600">Advanced Problem Solving I</h3>
                        <p className="text-gray-400 text-sm">0 of 15 modules completed</p>
                    </div>
                    <span className="bg-red-100 text-red-700 px-4 py-1 rounded-full text-xs font-bold">Advanced</span>
                </div>
             </div>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
};