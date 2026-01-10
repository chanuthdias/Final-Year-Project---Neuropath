
import React from 'react';
import { useStore } from '../store';
import { Download, X } from 'lucide-react';
import { Button } from './UI';

export const PWAInstallPrompt: React.FC = () => {
  const { pwaPrompt, setPwaPrompt } = useStore();

  if (!pwaPrompt) return null;

  const handleInstall = () => {
    pwaPrompt.prompt();
    pwaPrompt.userChoice.then((choiceResult: any) => {
      if (choiceResult.outcome === 'accepted') {
        console.log('User accepted the install prompt');
      } else {
        console.log('User dismissed the install prompt');
      }
      setPwaPrompt(null);
    });
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[100] p-4 animate-in slide-in-from-bottom-full duration-500">
      <div className="bg-[#0f172a] text-white rounded-2xl shadow-2xl p-4 md:p-6 max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 border border-slate-700">
        <div className="flex items-center gap-4">
           <div className="bg-[#007bff] p-3 rounded-xl">
               <Download className="w-6 h-6 text-white" />
           </div>
           <div>
               <h3 className="font-bold text-lg">Install NeuroPath App</h3>
               <p className="text-slate-400 text-sm">Add to your home screen for offline access and better performance.</p>
           </div>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
            <Button 
                variant="ghost" 
                onPress={() => setPwaPrompt(null)}
                className="!text-slate-400 hover:!text-white"
            >
                Not Now
            </Button>
            <Button 
                onPress={handleInstall}
                className="!bg-[#007bff] !text-white flex-1 md:flex-none whitespace-nowrap"
            >
                Install App
            </Button>
        </div>
      </div>
    </div>
  );
};
