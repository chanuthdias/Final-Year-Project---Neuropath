// import React, { useEffect, useState } from 'react';
// import { Button } from './UI';
// import { Coffee, Wind } from 'lucide-react';
// import { speak } from '../utils/speech';
// import { useStore } from '../store';

// interface MicroBreakProps {
//   onComplete: () => void;
// }

// export const MicroBreak: React.FC<MicroBreakProps> = ({ onComplete }) => {
//   const [timeLeft, setTimeLeft] = useState(15);
//   const { isTTSEnabled } = useStore();

//   useEffect(() => {
//     speak("Let's take a micro break. Breathe in... and breathe out.", isTTSEnabled);
//   }, []);

//   useEffect(() => {
//     if (timeLeft > 0) {
//       const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
//       return () => clearTimeout(timer);
//     }
//   }, [timeLeft]);

//   return (
//     <div className="fixed inset-0 bg-blue-50/95 z-50 flex flex-col items-center justify-center p-6 animate-in fade-in duration-500">
//       <div className="bg-white p-8 rounded-[30px] shadow-2xl max-w-md w-full text-center flex flex-col items-center">
//         <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mb-6 animate-pulse">
//           <Wind className="w-10 h-10 text-[#007bff]" />
//         </div>
        
//         <h2 className="text-3xl font-bold text-gray-900 mb-2">Micro Break</h2>
//         <p className="text-gray-500 mb-8 text-lg">
//           Take a deep breath and relax your eyes.
//         </p>

//         <div className="text-4xl font-mono font-bold text-[#007bff] mb-8">
//           00:{timeLeft < 10 ? `0${timeLeft}` : timeLeft}
//         </div>

//         <Button 
//           onPress={onComplete}
//           className="w-full"
//         >
//           {timeLeft === 0 ? "Continue Quiz" : "Skip Break"}
//         </Button>
//       </div>
//     </div>
//   );
// };