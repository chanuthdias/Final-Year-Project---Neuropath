import React from 'react';
import { useStore } from '../store';
import { CircularProgress } from '../components/CircularProgress';
import { Button } from '../components/UI';
import { Brain, ArrowRight } from 'lucide-react';
import { speak } from '../utils/speech';

export const Results: React.FC = () => {
  const { getScores, user, isTTSEnabled } = useStore();
  const scores = getScores();

  const dateStr = new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const timeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="min-h-screen bg-[#e5e5e5] flex flex-col p-4 md:p-8">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-blue-100 p-2 rounded-xl">
             <div className="w-10 h-10 bg-[#007bff] rounded-lg flex items-center justify-center">
                <Brain className="text-white w-7 h-7" />
             </div>
          </div>
          <div className="flex flex-col">
            <h1 className="text-xl font-extrabold text-gray-900 tracking-tight">NeuroPath</h1>
            <p className="text-xs text-gray-500 font-medium">Learning Path Optimizer</p>
          </div>
        </div>

        <h2 className="text-2xl font-medium text-gray-800">Your Learning Profile</h2>

        <div className="text-right">
          <div className="text-[#007bff] font-bold text-xl">{timeStr}</div>
          <div className="text-gray-500 text-sm font-semibold">{dateStr}</div>
        </div>
      </div>

      {/* Top Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12 max-w-6xl mx-auto w-full">
        
        {/* Total Score */}
        <div 
          className="flex flex-col items-center"
          onMouseEnter={() => speak(`Total Score ${scores.total} percent`, isTTSEnabled)}
        >
          <h3 className="text-3xl font-medium mb-6">Total Score</h3>
          <CircularProgress 
            percentage={scores.total} 
            size={200} 
            strokeWidth={16} 
            color="#22c55e" 
            trackColor="#fff" 
          />
        </div>

        {/* Answers Score */}
        <div 
          className="flex flex-col items-center"
          onMouseEnter={() => speak(`Answers Score ${scores.answersScore} percent`, isTTSEnabled)}
        >
          <h3 className="text-3xl font-medium mb-6">Answers Score</h3>
          <CircularProgress 
            percentage={scores.answersScore} 
            size={200} 
            strokeWidth={16} 
            color="#f97316" 
            trackColor="#fff" 
          />
        </div>

        {/* Error Score (Using percentage for visual consistency but displaying raw number in text usually, adapting here to UI) */}
        <div 
          className="flex flex-col items-center"
          onMouseEnter={() => speak(`Error Score ${scores.errorScore}`, isTTSEnabled)}
        >
          <h3 className="text-3xl font-medium mb-6">Error Score</h3>
          <div className="relative">
            <CircularProgress 
              percentage={scores.errorScore * 10} // Scaling for visual
              size={200} 
              strokeWidth={16} 
              color="#ef4444" 
              trackColor="#fff"
              showPercentage={false}
            />
            <div className="absolute inset-0 flex items-center justify-center text-4xl font-bold text-gray-800">
              {scores.errorScore}
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 max-w-7xl mx-auto w-full mb-12">
        
        {/* ADHD Card */}
        <div 
          className="bg-gray-200/50 border border-gray-300 rounded-3xl p-6 flex flex-col items-center text-center hover:bg-white transition-colors duration-300 shadow-sm"
          onMouseEnter={() => speak(`ADHD Score ${scores.adhd} percent. ${scores.adhd > 50 ? 'High ADHD score, we will add micro-breaks.' : ''}`, isTTSEnabled)}
        >
          <h4 className="text-2xl font-medium mb-6">ADHD Score</h4>
          <div className="mb-6">
            <CircularProgress percentage={scores.adhd} size={140} strokeWidth={12} color="#22c55e" trackColor="#fff" />
          </div>
          <p className="text-sm font-medium text-gray-700">
            {scores.adhd > 50 ? "High ADHD score - we'll add micor-breaks" : "Standard ADHD range"}
          </p>
        </div>

        {/* ASD Card */}
        <div 
          className="bg-gray-200/50 border border-gray-300 rounded-3xl p-6 flex flex-col items-center text-center hover:bg-white transition-colors duration-300 shadow-sm"
           onMouseEnter={() => speak(`ASD Score ${scores.asd} percent.`, isTTSEnabled)}
        >
          <h4 className="text-2xl font-medium mb-6">ASD Score</h4>
          <div className="mb-6">
            <CircularProgress percentage={scores.asd} size={140} strokeWidth={12} color="#22c55e" trackColor="#fff" />
          </div>
          <p className="text-sm font-medium text-gray-700">
            {scores.asd > 50 ? "Medium ASD score - we'll add bigger font and pictures" : "Standard ASD range"}
          </p>
        </div>

        {/* Dyslexia Card */}
        <div 
          className="bg-gray-200/50 border border-gray-300 rounded-3xl p-6 flex flex-col items-center text-center hover:bg-white transition-colors duration-300 shadow-sm"
          onMouseEnter={() => speak(`Dyslexia Score ${scores.dyslexia} percent.`, isTTSEnabled)}
        >
          <h4 className="text-2xl font-medium mb-6">Dyslexia Score</h4>
          <div className="mb-6">
            <CircularProgress percentage={scores.dyslexia} size={140} strokeWidth={12} color="#22c55e" trackColor="#fff" />
          </div>
          <p className="text-sm font-medium text-gray-700">
            {scores.dyslexia > 30 ? "Less Dyslexia score - we'll add Text to Speech function" : "Standard Reading range"}
          </p>
        </div>

        {/* Duplicate ADHD/Other Card (To match 4 card layout in image) */}
        <div className="bg-gray-200/50 border border-gray-300 rounded-3xl p-6 flex flex-col items-center text-center hover:bg-white transition-colors duration-300 shadow-sm">
          <h4 className="text-2xl font-medium mb-6">Focus Score</h4>
          <div className="mb-6">
            <CircularProgress percentage={15} size={140} strokeWidth={12} color="#22c55e" trackColor="#fff" />
          </div>
          <p className="text-sm font-medium text-gray-700">
            High Focus score - we'll add micor-breaks
          </p>
        </div>

      </div>

      {/* Footer Action */}
      <div className="flex justify-center pb-8">
        <Button 
          className="bg-[#007bff] hover:bg-blue-600 text-white rounded-full px-12 py-4 text-lg font-medium shadow-lg shadow-blue-500/30 flex items-center gap-2"
          onPress={() => alert("Redirecting to Dashboard...")}
        >
          Continue to Dashboard <ArrowRight size={20} />
        </Button>
      </div>

    </div>
  );
};