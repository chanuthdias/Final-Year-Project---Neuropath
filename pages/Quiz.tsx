import React, { useEffect, useState } from 'react';
import { useStore } from '../store';
import { Button } from '../components/UI';
import { QUESTIONS } from '../data/questions';
import { Brain, Volume2, VolumeX, ArrowRight, ArrowLeft, CheckCircle2, Circle } from 'lucide-react';
import { speak } from '../utils/speech';
// import { MicroBreak } from '../components/MicroBreak';

export const Quiz: React.FC = () => {
  const { 
    currentQuestionIndex, 
    answers, 
    setAnswer, 
    nextQuestion, 
    prevQuestion, 
    setScreen,
    isTTSEnabled,
    toggleTTS
  } = useStore();

  const [showBreak, setShowBreak] = useState(false);

  const question = QUESTIONS[currentQuestionIndex];
  const totalQuestions = QUESTIONS.length;
  const progressPct = Math.round(((currentQuestionIndex) / totalQuestions) * 100);

  // Trigger TTS on question change
  useEffect(() => {
    if (!showBreak && question) {
      // Small delay to allow transition
      const timer = setTimeout(() => {
        speak(`Question ${question.id}. ${question.text}. Options are: ${question.options.join(', ')}`, isTTSEnabled);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [currentQuestionIndex, isTTSEnabled, showBreak]);

  // Handle Next Logic (including breaks)
  const handleNext = () => {
    // Break triggers after Q7 and Q14 (indices 6 and 13)
    if ((currentQuestionIndex === 6 || currentQuestionIndex === 13) && !showBreak) {
      setShowBreak(true);
      return;
    }

    if (currentQuestionIndex < totalQuestions - 1) {
      nextQuestion();
    } else {
      setScreen('results');
    }
  };

  const handleOptionSelect = (idx: number) => {
    setAnswer(question.id, idx);
  };

  // if (showBreak) {
  //   return <MicroBreak onComplete={() => setShowBreak(false)} />;
  // }

  return (
    <div className="min-h-screen bg-gray-200 flex flex-col items-center py-8 px-4 relative">
      
      {/* Top Bar */}
      <div className="w-full max-w-4xl flex items-center justify-between mb-8">
        <div className="flex items-center gap-2">
           <div className="bg-[#007bff] p-2 rounded-lg">
             <Brain className="text-white w-6 h-6" />
           </div>
           <div className="flex flex-col">
             <span className="font-extrabold text-xl leading-none">NeuroPath</span>
             <span className="text-xs text-gray-500">Learning Path Optimizer</span>
           </div>
        </div>

        <div className="flex items-center gap-4">
           <Button 
             onPress={toggleTTS} 
             variant="ghost" 
             className="!p-2 hover:bg-white rounded-full"
             aria-label="Toggle Text to Speech"
           >
             {isTTSEnabled ? <Volume2 className="text-[#007bff]" /> : <VolumeX className="text-gray-400" />}
           </Button>
           <div className="text-[#f59e0b]">
             {/* Hourglass Icon */}
             <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
               <path d="M6 2v6h.01L6 8.01 10 12l-4 4 .01.01H6V22h12v-5.99h-.01L18 16l-4-4 4-3.99-.01-.01H18V2H6zm10 14.5V20H8v-3.5l4-4 4 4z" />
             </svg>
           </div>
        </div>
      </div>

      {/* Progress Bar (Segmented) */}
      <div className="w-full max-w-4xl mb-4">
        <div className="flex gap-1 w-full h-2">
          {QUESTIONS.map((q, idx) => (
             <div 
               key={q.id}
               className={`h-full flex-1 rounded-full transition-colors duration-300 ${
                 idx <= currentQuestionIndex ? 'bg-[#007bff]' : 'bg-white'
               }`}
             />
          ))}
        </div>
      </div>

      {/* Navigation & Percentage */}
      <div className="w-full max-w-4xl flex justify-between items-center mb-6 text-gray-800 font-medium">
        <button 
          onClick={prevQuestion}
          disabled={currentQuestionIndex === 0}
          className="flex items-center gap-2 disabled:opacity-30 hover:text-[#007bff] transition-colors"
        >
          <ArrowLeft size={20} /> Previous
        </button>
        <span className="text-3xl font-bold">{progressPct} %</span>
        <button 
          onClick={handleNext}
          className="flex items-center gap-2 hover:text-[#007bff] transition-colors"
        >
          Next <ArrowRight size={20} />
        </button>
      </div>

      {/* Question Card */}
      <div className="bg-white w-full max-w-4xl rounded-[30px] p-8 md:p-12 shadow-sm min-h-[500px] flex flex-col justify-center">
        
        <h2 
          className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-10 leading-tight"
          onMouseEnter={() => speak(question.text, isTTSEnabled)}
        >
          Q {question.id}. {question.text}
        </h2>

        <div className="flex flex-col gap-4">
          {question.options.map((opt, idx) => {
            const isSelected = answers[question.id] === idx;
            const letter = String.fromCharCode(65 + idx); // A, B, C, D

            return (
              <div 
                key={idx}
                onClick={() => handleOptionSelect(idx)}
                className={`
                  relative border-2 rounded-xl p-4 flex items-center gap-6 cursor-pointer transition-all duration-200 group
                  ${isSelected ? 'border-[#007bff] bg-blue-50' : 'border-gray-300 hover:border-gray-400 bg-white'}
                `}
                role="radio"
                aria-checked={isSelected}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    handleOptionSelect(idx);
                  }
                }}
                onMouseEnter={() => speak(`${letter}. ${opt}`, isTTSEnabled)}
              >
                <div className={`
                   w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0
                   ${isSelected ? 'border-[#007bff]' : 'border-gray-400'}
                `}>
                  {isSelected && <div className="w-3 h-3 bg-[#007bff] rounded-full" />}
                </div>
                
                <span className="text-lg font-semibold text-gray-800">
                  {letter} . {opt}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  );
};