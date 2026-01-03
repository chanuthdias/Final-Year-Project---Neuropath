import React from 'react';
import { useStore } from '../store';
import { DashboardLayout } from '../components/DashboardLayout';
import { X, ShieldCheck, Search, ZoomIn, MousePointer2, Type } from 'lucide-react';
import { Button } from '../components/UI';

export const Settings: React.FC = () => {
  const { setScreen } = useStore();

  const SliderGroup = ({ label, value, color = "bg-[#007bff]" }: { label: string, value: number, color?: string }) => (
    <div className="mb-6">
        <div className="flex justify-between font-bold text-black mb-2 uppercase text-sm">
            <span>{label}</span>
            <span>{value} %</span>
        </div>
        <div className="w-full bg-white h-3 rounded-full relative flex items-center">
            <div className={`${color} h-3 rounded-l-full`} style={{ width: `${value}%` }}></div>
            <div className="w-6 h-6 bg-white rounded-full border border-gray-200 absolute shadow-md cursor-pointer" style={{ left: `calc(${value}% - 12px)` }}></div>
        </div>
    </div>
  );

  return (
    <DashboardLayout hideHeader>
        {/* We simulate the "Overlay" or "Tab" look by using a full page but with the specific design */}
        <div className="h-full flex flex-col">
            
            {/* Header of the Settings Panel */}
            <div className="bg-[#007bff] p-4 flex justify-between items-center text-white rounded-t-xl lg:rounded-none">
                <span className="text-xl font-medium">Adjust Your Path</span>
                <X className="w-6 h-6 cursor-pointer" onClick={() => setScreen('dashboard')} />
            </div>

            {/* Content Area */}
            <div className="bg-[#dbdbdb] flex-1 p-6 relative">
                
                {/* Fairlearn Badge */}
                <div className="bg-[#86efac] border border-green-400 rounded-lg p-3 flex items-center gap-3 mb-8 shadow-sm">
                    <ShieldCheck className="w-8 h-8 text-green-700" />
                    <div>
                        <div className="font-bold text-green-900 text-lg">Fairlearn status Approved</div>
                        <div className="text-green-700 text-xs font-bold">Bias Check Passed</div>
                    </div>
                </div>

                {/* Sliders */}
                <div className="mb-8">
                    <SliderGroup label="AUDIO" value={30} />
                    <SliderGroup label="PACING" value={50} />
                    <SliderGroup label="NAV AIDS" value={73} />
                    <SliderGroup label="MATH SUPPORT" value={46} />
                    <SliderGroup label="SENSORY" value={96} />
                </div>

                {/* Content Toggles */}
                <div className="mb-8">
                    <div className="text-lg font-medium text-black mb-4">Content</div>
                    <div className="flex gap-4">
                        <div className="bg-white rounded-xl w-24 h-24 flex flex-col items-center justify-center cursor-pointer shadow-sm hover:bg-gray-50 border-2 border-transparent hover:border-blue-500">
                             <ZoomIn className="w-6 h-6 mb-2" />
                             <span className="text-xs font-bold text-center">Bigger Text</span>
                        </div>
                        <div className="bg-white rounded-xl w-24 h-24 flex flex-col items-center justify-center cursor-pointer shadow-sm hover:bg-gray-50 border-2 border-transparent hover:border-blue-500">
                             <MousePointer2 className="w-6 h-6 mb-2" />
                             <span className="text-xs font-bold text-center">Bigger Cursor</span>
                        </div>
                        <div className="bg-white rounded-xl w-24 h-24 flex flex-col items-center justify-center cursor-pointer shadow-sm hover:bg-gray-50 border-2 border-[#007bff]">
                             <Type className="w-6 h-6 mb-2 text-[#007bff]" />
                             <span className="text-xs font-bold text-center text-[#007bff]">Dyslexia Text</span>
                        </div>
                    </div>
                </div>

                {/* Background blurred Dashboard Placeholder for visual effect (optional, maybe too complex to fake exactly) */}
                {/* Instead, we just put the Save button at the bottom right as floating or fixed */}
                
                <div className="absolute bottom-8 right-8">
                    <Button className="!bg-[#007bff] !rounded-full !px-8 !py-3 shadow-xl">
                        Re-audit & Save
                    </Button>
                </div>
            </div>
        </div>
    </DashboardLayout>
  );
};