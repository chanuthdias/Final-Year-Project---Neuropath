import React, { useEffect, useState } from 'react';
import { useStore } from '../store';
import { Button } from '../components/UI';
import {
  Brain,
  Volume2,
  VolumeX,
  ArrowRight,
  ArrowLeft,
  RefreshCcw
} from 'lucide-react';
import { speak } from '../utils/speech';
// import { MicroBreak } from '../components/MicroBreak';

export const Quiz: React.FC = () => {
  const {
    questions,
    fetchQuestions,
    isLoading,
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

  /* ---------------- Fetch Questions ---------------- */
  useEffect(() => {
    fetchQuestions();
  }, []);

  const question = questions[currentQuestionIndex];
  const totalQuestions = questions.length;

  const progressPct =
    totalQuestions > 0
      ? Math.round((currentQuestionIndex / totalQuestions) * 100)
      : 0;

  const isAnswered =
    question && answers[question.id] !== undefined;

  /* ---------------- TTS on Question Change ---------------- */
  useEffect(() => {
    if (question && !showBreak) {
      const timer = setTimeout(() => {
        speak(
          `Question ${question.id}. ${question.text}. Options are ${question.options.join(
            ', '
          )}`,
          isTTSEnabled
        );
      }, 400);

      return () => clearTimeout(timer);
    }
  }, [question, isTTSEnabled, showBreak]);

  /* ---------------- Navigation Logic ---------------- */
  const handleNext = () => {
    if (!isAnswered) return;

    // Micro-break after Q7 & Q14
    if (
      (currentQuestionIndex === 6 ||
        currentQuestionIndex === 13) &&
      !showBreak
    ) {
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
    if (!question) return;
    setAnswer(question.id, idx);
  };

  /* ---------------- Break Screen ---------------- */
  // if (showBreak) {
  //   return <MicroBreak onComplete={() => setShowBreak(false)} />;
  // }

  /* ---------------- Loading ---------------- */
  if (isLoading || !question) {
    return (
      <div className="min-h-screen bg-gray-200 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <RefreshCcw className="w-10 h-10 text-[#007bff] animate-spin" />
          <p className="text-gray-600 font-medium">
            Loading Assessment...
          </p>
        </div>
      </div>
    );
  }

  /* ---------------- UI ---------------- */
  return (
    <div className="min-h-screen bg-gray-200 flex flex-col items-center py-8 px-4">

      {/* Top Bar */}
      <div className="w-full max-w-4xl flex justify-between mb-8">
        <div className="flex items-center gap-2">
          <div className="bg-[#007bff] p-2 rounded-lg">
            <Brain className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="font-extrabold text-xl">NeuroPath</h1>
            <p className="text-xs text-gray-500">
              Learning Path Optimizer
            </p>
          </div>
        </div>

        <Button
          onPress={toggleTTS}
          variant="ghost"
          className="!p-2 rounded-full"
        >
          {isTTSEnabled ? (
            <Volume2 className="text-[#007bff]" />
          ) : (
            <VolumeX className="text-gray-400" />
          )}
        </Button>
      </div>

      {/* Progress Bar */}
      <div className="w-full max-w-4xl mb-6">
        <div className="flex gap-1 h-2">
          {questions.map((_, idx) => (
            <div
              key={idx}
              className={`flex-1 rounded-full ${idx <= currentQuestionIndex
                ? 'bg-[#007bff]'
                : 'bg-white'
                }`}
            />
          ))}
        </div>
      </div>

      {/* Navigation */}
      <div className="w-full max-w-4xl flex justify-between mb-6">
        <button
          onClick={prevQuestion}
          disabled={currentQuestionIndex === 0}
          className="flex items-center gap-2 disabled:opacity-30"
        >
          <ArrowLeft size={18} /> Previous
        </button>

        <span className="text-3xl font-bold">
          {progressPct}%
        </span>

        <button
          onClick={handleNext}
          disabled={!isAnswered}
          className={`flex items-center gap-2 ${!isAnswered
            ? 'opacity-40 cursor-not-allowed'
            : 'hover:text-[#007bff]'
            }`}
        >
          Next <ArrowRight size={18} />
        </button>
      </div>

      {!isAnswered && (
        <p className="text-sm text-red-500 mb-4">
          Please select an answer to continue
        </p>
      )}

      {/* Question Card */}
      <div className="bg-white w-full max-w-4xl rounded-[30px] p-10 shadow-sm">

        <h2
          className="text-2xl font-extrabold mb-8"
          onMouseEnter={() =>
            speak(question.text, isTTSEnabled)
          }
        >
          Q{question.id}. {question.text}
        </h2>

        <div className="flex flex-col gap-4">
          {question.options.map((opt, idx) => {
            const isSelected =
              answers[question.id] === idx;
            const letter = String.fromCharCode(65 + idx);

            return (
              <div
                key={idx}
                onClick={() => handleOptionSelect(idx)}
                className={`border-2 rounded-xl p-4 flex items-center gap-4 cursor-pointer transition ${isSelected
                  ? 'border-[#007bff] bg-blue-50'
                  : 'border-gray-300 hover:border-gray-400'
                  }`}
                role="radio"
                aria-checked={isSelected}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    handleOptionSelect(idx);
                  }
                }}
                onMouseEnter={() =>
                  speak(`${letter}. ${opt}`, isTTSEnabled)
                }
              >
                <div
                  className={`w-5 h-5 rounded-full border-2 ${isSelected
                    ? 'border-[#007bff] bg-[#007bff]'
                    : 'border-gray-400'
                    }`}
                />
                <span className="font-semibold">
                  {letter}. {opt}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
