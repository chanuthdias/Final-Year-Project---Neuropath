import React, { useEffect, useState } from 'react';
import { useStore } from '../store';
import { Button } from '../components/UI';
import { Brain, Volume2, VolumeX, ArrowRight, ArrowLeft, RefreshCcw, AlertCircle, Coffee, X } from 'lucide-react';
import { speak } from '../utils/speech';
import { api } from '../utils/api';

export const Quiz: React.FC = () => {
  const {
    user,
    questions,
    fetchQuestions,
    isLoading,
    error,
    currentQuestionIndex,
    answers,
    setAnswer,
    nextQuestion,
    prevQuestion,
    setScreen,
    isTTSEnabled,
    toggleTTS,
    initializePreferences
  } = useStore();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showBreakPrompt, setShowBreakPrompt] = useState(false);

  // Skip quiz if already onboarded
  useEffect(() => {
    if (user && user.neuroType && user.neuroType !== 'General') {
      if (user.pathVector) {
        setScreen('dashboard');
      }
    }
  }, [user, setScreen]);

  // Fetch random 30 questions from MongoDB Cloud on mount
  useEffect(() => {
    fetchQuestions();
  }, []);

  const question = questions[currentQuestionIndex];
  const totalQuestions = questions.length;
  const progressPct = totalQuestions > 0 ? Math.round(((currentQuestionIndex) / totalQuestions) * 100) : 0;
  const isAnswered = question ? answers[question.id] !== undefined : false;

  // TTS on question change
  useEffect(() => {
    if (!showBreakPrompt && question) {
      const timer = setTimeout(() => {
        speak(`Question ${currentQuestionIndex + 1}. ${question.text}. Options are: ${question.options.join(', ')}`, isTTSEnabled);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [currentQuestionIndex, isTTSEnabled, showBreakPrompt, question]);

  // Final submission — scores computed via ML on backend, shown ONLY on Results screen
  const handleSubmit = async () => {
    const answerArray = questions.map((q) => answers[q.id]);

    if (answerArray.includes(undefined)) {
      const missingIdx = answerArray.indexOf(undefined);
      alert(`Please answer Question ${missingIdx + 1} before finishing.`);
      return;
    }

    setIsSubmitting(true);

    try {
      const data = await api.submitQuiz(answerArray);
      console.log('Generated PathVector:', data.pathVector);

      try {
        await initializePreferences();
      } catch (innerErr: any) {
        console.error('initializePreferences failed:', innerErr);
      }

      setScreen('results');
    } catch (err: any) {
      console.error('Quiz submission failed:', err);
      alert(err.message || 'Failed to generate path – please try again.');
      setIsSubmitting(false);
    }
  };

  // Handle Next — ask for break after Q10 and Q20
  const handleNext = () => {
    if (!isAnswered) return;

    // Break prompt after question 10 and 20 (indices 9 and 19)
    if ((currentQuestionIndex === 9 || currentQuestionIndex === 19) && !showBreakPrompt) {
      setShowBreakPrompt(true);
      return;
    }

    if (currentQuestionIndex < totalQuestions - 1) {
      nextQuestion();
    } else {
      handleSubmit();
    }
  };

  const handleBreakResponse = (takeBreak: boolean) => {
    setShowBreakPrompt(false);
    if (takeBreak) {
      // Show a 15-second countdown then continue
      speak("Take a short break. Breathe in... and breathe out. Continue when you're ready.", isTTSEnabled);
      // Don't auto-advance — user clicks Next again when ready
    } else {
      // Continue immediately
      if (currentQuestionIndex < totalQuestions - 1) {
        nextQuestion();
      } else {
        handleSubmit();
      }
    }
  };

  const handleOptionSelect = (idx: number) => {
    if (!question) return;
    setAnswer(question.id, idx);
  };

  // ===== Break Prompt Overlay =====
  if (showBreakPrompt) {
    return (
      <div className="min-h-screen bg-gray-200 flex flex-col items-center justify-center p-4">
        <div className="bg-white p-10 rounded-[30px] shadow-xl text-center max-w-md w-full animate-in fade-in zoom-in duration-300">
          <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Coffee className="w-10 h-10 text-[#007bff]" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Take a Break?</h2>
          <p className="text-gray-500 mb-2">
            You've completed {currentQuestionIndex + 1} of {totalQuestions} questions.
          </p>
          <p className="text-gray-400 text-sm mb-8">
            A short break can help you stay focused and give more accurate answers.
          </p>
          <div className="flex flex-col gap-3">
            <Button
              onPress={() => handleBreakResponse(true)}
              fullWidth
              className="!bg-[#007bff] !text-white !py-4 !text-lg !rounded-2xl"
            >
              <Coffee className="w-5 h-5 mr-2" /> Yes, I'll take a short break
            </Button>
            <Button
              onPress={() => handleBreakResponse(false)}
              variant="outline"
              fullWidth
              className="!py-4 !text-lg !rounded-2xl"
            >
              No thanks, continue <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // ===== Error State =====
  if (error) {
    return (
      <div className="min-h-screen bg-gray-200 flex flex-col items-center justify-center p-4">
        <div className="bg-white p-8 rounded-[30px] shadow-xl text-center max-w-md w-full animate-in fade-in zoom-in duration-300">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Connection Error</h2>
          <p className="text-gray-500 mb-8">{error}</p>
          <Button onPress={() => fetchQuestions()} fullWidth>Retry Connection</Button>
        </div>
      </div>
    );
  }

  // ===== Loading State =====
  if (isLoading || !question || isSubmitting) {
    return (
      <div className="min-h-screen bg-gray-200 flex flex-col items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <RefreshCcw className="w-10 h-10 text-[#007bff] animate-spin" />
          <p className="text-gray-500 font-medium">
            {isSubmitting ? "Generating your personalized learning path..." : "Loading Assessment..."}
          </p>
        </div>
      </div>
    );
  }

  // ===== Main Quiz UI (ORIGINAL DESIGN) =====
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
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 2v6h.01L6 8.01 10 12l-4 4 .01.01H6V22h12v-5.99h-.01L18 16l-4-4 4-3.99-.01-.01H18V2H6zm10 14.5V20H8v-3.5l4-4 4 4z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Progress Bar (Segmented) */}
      <div className="w-full max-w-4xl mb-4">
        <div className="flex gap-1 w-full h-2">
          {questions.map((q, idx) => (
            <div
              key={q.id}
              className={`h-full flex-1 rounded-full transition-colors duration-300 ${idx <= currentQuestionIndex ? 'bg-[#007bff]' : 'bg-white'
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
          className="flex items-center justify-center gap-2 px-6 py-3 text-lg font-bold rounded-2xl transition-all shadow-md border-2 bg-[#007bff] text-white border-[#007bff] hover:bg-white hover:text-[#007bff] disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-[#007bff] disabled:hover:text-white"
        >
          <ArrowLeft size={24} /> Previous
        </button>
        <span className="text-3xl font-bold">{progressPct} %</span>
        <button
          onClick={handleNext}
          disabled={!isAnswered}
          className={`flex items-center justify-center gap-2 sm:gap-3 px-5 sm:px-8 py-3 sm:py-4 text-base sm:text-xl font-extrabold rounded-2xl transition-all shadow-lg border-2 ${!isAnswered ? 'bg-gray-300 text-gray-500 border-gray-300 cursor-not-allowed shadow-none' : 'bg-[#007bff] text-white border-[#007bff] hover:bg-white hover:text-[#007bff] hover:scale-105 active:scale-95'}`}
          aria-label={currentQuestionIndex === totalQuestions - 1 ? 'Finish and Generate Path' : 'Next Question'}
        >
          {currentQuestionIndex === totalQuestions - 1 ? 'Finish & Generate' : 'Next'} <ArrowRight size={28} />
        </button>
      </div>

      {/* Question Card */}
      <div className="bg-white w-full max-w-4xl rounded-[20px] sm:rounded-[30px] p-5 sm:p-8 md:p-12 shadow-sm min-h-[400px] sm:min-h-[500px] flex flex-col justify-center">

        <h2
          className="text-xl sm:text-2xl md:text-3xl font-extrabold text-gray-900 mb-6 sm:mb-10 leading-tight"
          onMouseEnter={() => speak(question.text, isTTSEnabled)}
        >
          Q {currentQuestionIndex + 1}. {question.text}
        </h2>

        <div className="flex flex-col gap-4">
          {question.options.map((opt, idx) => {
            const isSelected = answers[question.id] === idx;
            const letter = String.fromCharCode(65 + idx);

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