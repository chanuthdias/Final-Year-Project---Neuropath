import React, { useEffect, useState } from 'react';
import { Button } from './UI';
import { Brain, Check, X, ArrowRight, Award, RefreshCcw } from 'lucide-react';
import { speak } from '../utils/speech';
import { useStore } from '../store';
import { api } from '../utils/api';

interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
}

interface PopQuizModalProps {
  lessonId: string;
  topic: string;
  description?: string;
  durationSeconds?: number;
  transcript?: { time: string; text: string }[];
  onClose: () => void;
}

export const PopQuizModal: React.FC<PopQuizModalProps> = ({ lessonId, topic, description = '', durationSeconds = 0, transcript = [], onClose }) => {
  const { isTTSEnabled } = useStore();
  const [step, setStep] = useState<'loading' | 'intro' | 'quiz' | 'result'>('loading');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);

  useEffect(() => {
    let mounted = true;
    const loadQuiz = async () => {
      setStep('loading');
      try {
        const payload = await api.generateLessonQuiz({ lessonId, title: topic, description, durationSeconds, transcript });
        if (!mounted) return;
        setQuestions(payload?.questions || []);
        setStep('intro');
        speak(`Video complete. Your ${payload?.questions?.length || 0}-question quiz is ready.`, isTTSEnabled);
      } catch (err) {
        if (!mounted) return;
        setQuestions([]);
        setStep('intro');
      }
    };
    loadQuiz();
    return () => {
      mounted = false;
    };
  }, [lessonId, topic, description, durationSeconds, transcript, isTTSEnabled]);

  const handleAnswer = (idx: number) => {
    setSelectedOption(idx);
    setShowFeedback(true);
    const isCorrect = idx === questions[currentQIndex].correctIndex;
    if (isCorrect) setScore((s) => s + 1);
    speak(isCorrect ? 'Correct.' : 'Not quite.', isTTSEnabled);
  };

  const handleNext = () => {
    if (currentQIndex < questions.length - 1) {
      setCurrentQIndex((c) => c + 1);
      setSelectedOption(null);
      setShowFeedback(false);
    } else {
      setStep('result');
      speak(`Quiz complete. You scored ${score} out of ${questions.length}.`, isTTSEnabled);
    }
  };

  if (step === 'loading') {
    return (
      <div className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-center justify-center animate-in fade-in">
        <div className="bg-white p-8 rounded-[30px] shadow-2xl flex flex-col items-center">
          <RefreshCcw className="w-10 h-10 text-[#007bff] animate-spin mb-4" />
          <h2 className="text-xl font-bold text-gray-800">Generating Quiz...</h2>
          <p className="text-gray-500 text-sm">Creating questions from your completed lesson</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-md flex items-center justify-center p-4 animate-in zoom-in-95 duration-200">
      <div className="bg-white w-full max-w-lg rounded-[30px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="bg-[#007bff] p-6 text-white text-center">
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3 backdrop-blur-sm">
            <Brain className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-2xl font-bold">Knowledge Check</h2>
          <p className="text-blue-100 text-sm opacity-90">{topic}</p>
        </div>

        <div className="p-8 overflow-y-auto">
          {step === 'intro' && (
            <div className="text-center">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Lesson complete 🎓</h3>
              <p className="text-gray-600 mb-3 leading-relaxed">
                This quiz was sized to match the lesson length, so longer videos can produce more questions.
              </p>
              <p className="text-sm text-gray-500 mb-8">Questions ready: {questions.length}</p>
              <Button onPress={() => setStep('quiz')} fullWidth className="!text-lg !py-4 shadow-lg" disabled={questions.length === 0}>
                Start Quiz
              </Button>
            </div>
          )}

          {step === 'quiz' && questions[currentQIndex] && (
            <div>
              <div className="flex justify-between items-center mb-6 text-sm font-bold text-gray-400">
                <span>Question {currentQIndex + 1} / {questions.length}</span>
                <span>{score} Correct</span>
              </div>

              <h3 className="text-lg font-bold text-gray-900 mb-6 leading-snug">
                {questions[currentQIndex].question}
              </h3>

              <div className="space-y-3 mb-6">
                {questions[currentQIndex].options.map((opt, idx) => {
                  const isSelected = selectedOption === idx;
                  const isCorrect = idx === questions[currentQIndex].correctIndex;
                  let btnClass = 'w-full text-left p-4 rounded-xl border-2 transition-all font-medium text-gray-700 ';
                  if (showFeedback) {
                    if (isCorrect) btnClass += 'bg-green-50 border-green-500 text-green-700';
                    else if (isSelected && !isCorrect) btnClass += 'bg-red-50 border-red-500 text-red-700 opacity-60';
                    else btnClass += 'bg-gray-50 border-transparent opacity-50';
                  } else {
                    btnClass += isSelected ? 'border-[#007bff] bg-blue-50 text-[#007bff]' : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50';
                  }
                  return (
                    <button key={idx} onClick={() => !showFeedback && handleAnswer(idx)} disabled={showFeedback} className={btnClass}>
                      <div className="flex justify-between items-center gap-3">
                        <span>{opt}</span>
                        {showFeedback && isCorrect && <Check className="w-5 h-5 text-green-600 shrink-0" />}
                        {showFeedback && isSelected && !isCorrect && <X className="w-5 h-5 text-red-600 shrink-0" />}
                      </div>
                    </button>
                  );
                })}
              </div>

              {showFeedback && (
                <div className="animate-in slide-in-from-bottom-2 fade-in space-y-3">
                  <div className="p-3 rounded-xl bg-blue-50 text-blue-800 text-sm">
                    {questions[currentQIndex].explanation || 'Review the lesson summary and try the next one.'}
                  </div>
                  <Button onPress={handleNext} fullWidth className="flex items-center justify-center gap-2">
                    {currentQIndex < questions.length - 1 ? 'Next Question' : 'See Results'} <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </div>
          )}

          {step === 'result' && (
            <div className="text-center">
              <div className="w-24 h-24 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Award className="w-12 h-12 text-yellow-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Quiz Complete!</h3>
              <p className="text-gray-500 mb-8">
                You scored <span className="text-black font-bold text-lg">{score}</span> out of <span className="text-black font-bold text-lg">{questions.length}</span>.
              </p>
              <Button onPress={onClose} fullWidth variant="secondary" className="!bg-gray-100 !text-gray-700 hover:!bg-gray-200">
                Return to Lessons
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
