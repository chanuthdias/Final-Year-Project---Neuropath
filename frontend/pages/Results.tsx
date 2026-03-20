import React, { useEffect } from 'react';
import { useStore } from '../store';
import { CircularProgress } from '../components/CircularProgress';
import { Button } from '../components/UI';
import { Brain, ArrowRight } from 'lucide-react';
import { speak } from '../utils/speech';

export const Results: React.FC = () => {
  const { getScores, isTTSEnabled, setScreen, determineTheme, theme, user, initializePreferences } = useStore();

  // Calculate theme based on the quiz result and refresh user data
  useEffect(() => {
    determineTheme();
    // Re-fetch user data so neuroType is updated across the app
    initializePreferences().catch(() => { });
  }, []);

  const scores = getScores();

  const dateStr = new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const timeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  return (
    <div
      className="min-h-screen flex flex-col p-4 md:p-8 transition-colors duration-500"
      style={{ backgroundColor: theme.mainBg }}
    >

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl" style={{ backgroundColor: theme.highlight + '20' }}>
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: theme.highlight }}>
              <Brain className="text-white w-7 h-7" />
            </div>
          </div>
          <div className="flex flex-col">
            <h1 className="text-xl font-extrabold tracking-tight" style={{ color: theme.primaryText }}>NeuroPath</h1>
            <p className="text-xs font-medium" style={{ color: theme.secondaryText }}>Learning Path Optimizer</p>
          </div>
        </div>

        <h2 className="text-2xl font-medium" style={{ color: theme.primaryText }}>Your Cognitive Strengths Profile</h2>

        <div className="text-right">
          <div className="font-bold text-xl" style={{ color: theme.highlight }}>{timeStr}</div>
          <div className="text-sm font-semibold" style={{ color: theme.secondaryText }}>{dateStr}</div>
        </div>
      </div>

      {/* Top Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-8 mb-8 sm:mb-12 max-w-6xl mx-auto w-full">

        {/* Total Score */}
        <div
          className="flex flex-col items-center"
          onMouseEnter={() => speak(`Cognitive Flexibility ${scores.total} percent`, isTTSEnabled)}
        >
          <h3 className="text-3xl font-medium mb-6" style={{ color: theme.primaryText }}>Cognitive Flexibility</h3>
          <CircularProgress
            percentage={scores.total}
            size={200}
            strokeWidth={16}
            color={theme.progressBar}
            trackColor={theme.cardBg}
          />
        </div>

        {/* Answers Score */}
        <div
          className="flex flex-col items-center"
          onMouseEnter={() => speak(`Learning Insight ${scores.answersScore} percent`, isTTSEnabled)}
        >
          <h3 className="text-3xl font-medium mb-6" style={{ color: theme.primaryText }}>Learning Insight</h3>
          <CircularProgress
            percentage={scores.answersScore}
            size={200}
            strokeWidth={16}
            color={theme.highlight}
            trackColor={theme.cardBg}
          />
        </div>

        {/* Error Score */}
        <div
          className="flex flex-col items-center"
          onMouseEnter={() => speak(`Creative Exploration ${scores.errorScore * 10} percent`, isTTSEnabled)}
        >
          <h3 className="text-3xl font-medium mb-6" style={{ color: theme.primaryText }}>Creative Exploration</h3>
          <div className="relative">
            <CircularProgress
              percentage={scores.errorScore * 10} // Scaling for visual
              size={200}
              strokeWidth={16}
              color="#10b981"
              trackColor={theme.cardBg}
              showPercentage={false}
            />
            <div className="absolute inset-0 flex items-center justify-center text-4xl font-bold" style={{ color: theme.primaryText }}>
              {scores.errorScore * 10}%
            </div>
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="text-center mb-8 max-w-2xl mx-auto">
        <p className="text-sm font-medium italic opacity-70" style={{ color: theme.primaryText }}>
          * This profile highlights your unique cognitive strengths and learning preferences to personalize your experience. It is not a clinical diagnosis.
        </p>
      </div>

      {/* Detailed Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 max-w-[1400px] mx-auto w-full mb-12">

        {/* ADHD Card */}
        <div
          className="rounded-3xl p-6 flex flex-col items-center text-center hover:shadow-lg transition-all duration-300 shadow-sm border border-transparent hover:border-gray-200"
          style={{ backgroundColor: theme.cardBg }}
          onMouseEnter={() => speak(`Dynamic Focus Profile ${scores.adhd} percent. ${scores.adhd > 50 ? 'High dynamic focus, we will add micro-breaks.' : ''}`, isTTSEnabled)}
        >
          <h4 className="text-xl font-medium mb-2" style={{ color: theme.primaryText }}>Dynamic Focus</h4>
          <p className="text-xs mb-4 opacity-70" style={{ color: theme.primaryText }}>(ADHD Traits)</p>
          <div className="mb-6 w-full px-2">
            <div className="flex justify-between text-xs mb-2" style={{ color: theme.primaryText }}>
              <span>0%</span>
              <span className="font-bold text-sm">{scores.adhd}%</span>
              <span>100%</span>
            </div>
            <div className="w-full h-4 rounded-full overflow-hidden" style={{ backgroundColor: theme.mainBg }}>
              <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${scores.adhd}%`, backgroundColor: theme.progressBar }} />
            </div>
          </div>
          <p className="text-xs font-medium" style={{ color: theme.secondaryText }}>
            {scores.adhd > 50 ? "Adding micro-breaks" : "Balanced pacing"}
          </p>
        </div>

        {/* ASD Card */}
        <div
          className="rounded-3xl p-6 flex flex-col items-center text-center hover:shadow-lg transition-all duration-300 shadow-sm border border-transparent hover:border-gray-200"
          style={{ backgroundColor: theme.cardBg }}
          onMouseEnter={() => speak(`Systematic Thinking Profile ${scores.asd} percent.`, isTTSEnabled)}
        >
          <h4 className="text-xl font-medium mb-2" style={{ color: theme.primaryText }}>Systematic Thinking</h4>
          <p className="text-xs mb-4 opacity-70" style={{ color: theme.primaryText }}>(ASD Traits)</p>
          <div className="mb-6 w-full px-2">
            <div className="flex justify-between text-xs mb-2" style={{ color: theme.primaryText }}>
              <span>0%</span>
              <span className="font-bold text-sm">{scores.asd}%</span>
              <span>100%</span>
            </div>
            <div className="w-full h-4 rounded-full overflow-hidden" style={{ backgroundColor: theme.mainBg }}>
              <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${scores.asd}%`, backgroundColor: theme.progressBar }} />
            </div>
          </div>
          <p className="text-xs font-medium" style={{ color: theme.secondaryText }}>
            {scores.asd > 50 ? "Clearer text & visuals" : "Standard formatting"}
          </p>
        </div>

        {/* Dyslexia Card */}
        <div
          className="rounded-3xl p-6 flex flex-col items-center text-center hover:shadow-lg transition-all duration-300 shadow-sm border border-transparent hover:border-gray-200"
          style={{ backgroundColor: theme.cardBg }}
          onMouseEnter={() => speak(`Visual-Spatial Processing ${scores.dyslexia} percent.`, isTTSEnabled)}
        >
          <h4 className="text-xl font-medium mb-2" style={{ color: theme.primaryText }}>Visual-Spatial Processing</h4>
          <p className="text-xs mb-4 opacity-70" style={{ color: theme.primaryText }}>(Dyslexia Traits)</p>
          <div className="mb-6 w-full px-2">
            <div className="flex justify-between text-xs mb-2" style={{ color: theme.primaryText }}>
              <span>0%</span>
              <span className="font-bold text-sm">{scores.dyslexia}%</span>
              <span>100%</span>
            </div>
            <div className="w-full h-4 rounded-full overflow-hidden" style={{ backgroundColor: theme.mainBg }}>
              <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${scores.dyslexia}%`, backgroundColor: theme.progressBar }} />
            </div>
          </div>
          <p className="text-xs font-medium" style={{ color: theme.secondaryText }}>
            {scores.dyslexia > 30 ? "TTS Enabled & OpenDyslexic" : "Standard typography"}
          </p>
        </div>

        {/* Dyspraxia Card */}
        <div
          className="rounded-3xl p-6 flex flex-col items-center text-center hover:shadow-lg transition-all duration-300 shadow-sm border border-transparent hover:border-gray-200"
          style={{ backgroundColor: theme.cardBg }}
          onMouseEnter={() => speak(`Kinesthetic Learning ${scores.dyspraxia} percent.`, isTTSEnabled)}
        >
          <h4 className="text-xl font-medium mb-2" style={{ color: theme.primaryText }}>Kinesthetic Learning</h4>
          <p className="text-xs mb-4 opacity-70" style={{ color: theme.primaryText }}>(Dyspraxia Traits)</p>
          <div className="mb-6 w-full px-2">
            <div className="flex justify-between text-xs mb-2" style={{ color: theme.primaryText }}>
              <span>0%</span>
              <span className="font-bold text-sm">{scores.dyspraxia}%</span>
              <span>100%</span>
            </div>
            <div className="w-full h-4 rounded-full overflow-hidden" style={{ backgroundColor: theme.mainBg }}>
              <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${scores.dyspraxia}%`, backgroundColor: theme.progressBar }} />
            </div>
          </div>
          <p className="text-xs font-medium" style={{ color: theme.secondaryText }}>
            {scores.dyspraxia > 50 ? "Simplified Navigation" : "Standard interactions"}
          </p>
        </div>

        {/* Dyscalculia Card */}
        <div
          className="rounded-3xl p-6 flex flex-col items-center text-center hover:shadow-lg transition-all duration-300 shadow-sm border border-transparent hover:border-gray-200"
          style={{ backgroundColor: theme.cardBg }}
          onMouseEnter={() => speak(`Pattern Recognition ${scores.dyscalculia} percent.`, isTTSEnabled)}
        >
          <h4 className="text-xl font-medium mb-2" style={{ color: theme.primaryText }}>Pattern Recognition</h4>
          <p className="text-xs mb-4 opacity-70" style={{ color: theme.primaryText }}>(Dyscalculia Traits)</p>
          <div className="mb-6 w-full px-2">
            <div className="flex justify-between text-xs mb-2" style={{ color: theme.primaryText }}>
              <span>0%</span>
              <span className="font-bold text-sm">{scores.dyscalculia}%</span>
              <span>100%</span>
            </div>
            <div className="w-full h-4 rounded-full overflow-hidden" style={{ backgroundColor: theme.mainBg }}>
              <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${scores.dyscalculia}%`, backgroundColor: theme.progressBar }} />
            </div>
          </div>
          <p className="text-xs font-medium" style={{ color: theme.secondaryText }}>
            {scores.dyscalculia > 50 ? "Visual Math Aids" : "Standard formatting"}
          </p>
        </div>

      </div>

      {/* Footer Action */}
      <div className="flex justify-center pb-8">
        <Button
          className="text-white rounded-full px-12 py-4 text-lg font-medium shadow-lg flex items-center gap-2 transition-transform hover:scale-105"
          style={{
            backgroundColor: theme.highlight,
            boxShadow: `0 10px 15px -3px ${theme.highlight}50, 0 4px 6px -4px ${theme.highlight}50`
          }}
          onPress={() => setScreen('dashboard')}
        >
          Continue to Dashboard <ArrowRight size={20} />
        </Button>
      </div>

    </div>
  );
};