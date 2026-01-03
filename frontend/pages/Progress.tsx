import React from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { TrendingUp, Award, Zap, Target } from 'lucide-react';

export const Progress: React.FC = () => {
  return (
    <DashboardLayout>
      <div className="mb-8" onMouseEnter={() => {}}>
        <h1 className="text-3xl font-bold text-gray-900 mb-1">Your Progress</h1>
        <p className="text-gray-500 text-lg">Track your growth and milestones</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Skills Development */}
        <div className="bg-[#dbdbdb] rounded-3xl p-8">
           <div className="mb-6">
             <h2 className="text-2xl font-bold text-gray-900">Skills Development</h2>
             <p className="text-gray-600 text-sm">Track your progress across key competencies</p>
           </div>

           <div className="flex flex-col gap-8">
             {/* Skill 1 */}
             <div>
               <div className="flex justify-between mb-2">
                 <span className="font-bold text-gray-800 text-lg">Problem Solving</span>
                 <span className="text-gray-500 font-bold">75% / 90%</span>
               </div>
               <div className="w-full bg-white h-4 rounded-full overflow-hidden">
                  <div className="bg-green-500 h-full rounded-full w-[75%]"></div>
               </div>
               <div className="text-xs text-gray-500 mt-1">15% to reach your goal</div>
             </div>

             {/* Skill 2 */}
             <div>
               <div className="flex justify-between mb-2">
                 <span className="font-bold text-gray-800 text-lg">Code Comprehension</span>
                 <span className="text-gray-500 font-bold">82% / 85%</span>
               </div>
               <div className="w-full bg-white h-4 rounded-full overflow-hidden">
                  <div className="bg-green-500 h-full rounded-full w-[82%]"></div>
               </div>
               <div className="text-xs text-gray-500 mt-1">3% to reach your goal</div>
             </div>

              {/* Skill 3 */}
              <div>
               <div className="flex justify-between mb-2">
                 <span className="font-bold text-gray-800 text-lg">Algorithm Design</span>
                 <span className="text-gray-500 font-bold">68% / 80%</span>
               </div>
               <div className="w-full bg-white h-4 rounded-full overflow-hidden">
                  <div className="bg-green-500 h-full rounded-full w-[68%]"></div>
               </div>
               <div className="text-xs text-gray-500 mt-1">12% to reach your goal</div>
             </div>

              {/* Skill 4 */}
              <div>
               <div className="flex justify-between mb-2">
                 <span className="font-bold text-gray-800 text-lg">Debugging Skills</span>
                 <span className="text-gray-500 font-bold">71% / 85%</span>
               </div>
               <div className="w-full bg-white h-4 rounded-full overflow-hidden">
                  <div className="bg-green-500 h-full rounded-full w-[71%]"></div>
               </div>
               <div className="text-xs text-gray-500 mt-1">14% to reach your goal</div>
             </div>
           </div>
        </div>

        {/* Recent Achievements */}
        <div className="bg-[#dbdbdb] rounded-3xl p-8">
           <div className="mb-6">
             <h2 className="text-2xl font-bold text-gray-900">Recent Achievements</h2>
             <p className="text-gray-600 text-sm">Celebrate your learning milestones</p>
           </div>

           <div className="flex flex-col gap-4">
              
              {/* Card 1 */}
              <div className="bg-[#93c5fd] rounded-xl p-6 flex items-center gap-6 shadow-sm">
                 <div className="bg-transparent">
                   <Award className="w-12 h-12 text-black" />
                 </div>
                 <div>
                   <h3 className="text-xl font-bold text-gray-900">Fast Learner</h3>
                   <p className="text-gray-700 text-sm mt-1">Completed 5 modules in one week</p>
                   <div className="text-xs text-gray-600 mt-2 font-medium">2 Days Ago</div>
                 </div>
              </div>

               {/* Card 2 */}
               <div className="bg-[#93c5fd] rounded-xl p-6 flex items-center gap-6 shadow-sm">
                 <div className="bg-transparent">
                   <Zap className="w-12 h-12 text-black" fill="transparent" />
                 </div>
                 <div>
                   <h3 className="text-xl font-bold text-gray-900">Consistency Champion</h3>
                   <p className="text-gray-700 text-sm mt-1">10-day learning streak</p>
                   <div className="text-xs text-gray-600 mt-2 font-medium">Today</div>
                 </div>
              </div>

               {/* Card 3 */}
               <div className="bg-[#93c5fd] rounded-xl p-6 flex items-center gap-6 shadow-sm">
                 <div className="bg-transparent">
                   {/* Using a circle text mock */}
                   <Target className="w-12 h-12 text-black" />
                 </div>
                 <div>
                   <h3 className="text-xl font-bold text-gray-900">Problem Solver</h3>
                   <p className="text-gray-700 text-sm mt-1">Solved 50 practice problems</p>
                   <div className="text-xs text-gray-600 mt-2 font-medium">1 week ago</div>
                 </div>
              </div>

           </div>
        </div>

      </div>
    </DashboardLayout>
  );
};