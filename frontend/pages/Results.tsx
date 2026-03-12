
import React from 'react';
import { useStore } from '../store';
import { CircularProgress } from '../components/CircularProgress';
import { Button } from '../components/UI';
import { Brain, ArrowRight } from 'lucide-react';
import { speak } from '../utils/speech';

export const Results: React.FC = () => {
  const { getScores, isTTSEnabled, setScreen, theme } = useStore();

  // Note: We removed the client-side `determineTheme()` call here.
  // The theme and pathVector are now determined by the backend upon quiz submission,
  // stored in the DB, and loaded into the store via `initializePreferences()` in the Quiz component.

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

        <h2 className="text-2xl font-medium" style={{ color: theme.primaryText }}>Your Learning Profile</h2>

        <div className="text-right">
          <div className="font-bold text-xl" style={{ color: theme.highlight }}>{timeStr}</div>
          <div className="text-sm font-semibold" style={{ color: theme.secondaryText }}>{dateStr}</div>
        </div>
      </div>

      {/* Top Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12 max-w-6xl mx-auto w-full">

        {/* Total Score */}
        <div
          className="flex flex-col items-center"
          onMouseEnter={() => speak(`Total Score ${scores.total} percent`, isTTSEnabled)}
        >
          <h3 className="text-3xl font-medium mb-6" style={{ color: theme.primaryText }}>Total Score</h3>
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
          onMouseEnter={() => speak(`Answers Score ${scores.answersScore} percent`, isTTSEnabled)}
        >
          <h3 className="text-3xl font-medium mb-6" style={{ color: theme.primaryText }}>Answers Score</h3>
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
          onMouseEnter={() => speak(`Error Score ${scores.errorScore}`, isTTSEnabled)}
        >
          <h3 className="text-3xl font-medium mb-6" style={{ color: theme.primaryText }}>Error Score</h3>
          <div className="relative">
            <CircularProgress
              percentage={scores.errorScore * 10} // Scaling for visual
              size={200}
              strokeWidth={16}
              color="#ef4444"
              trackColor={theme.cardBg}
              showPercentage={false}
            />
            <div className="absolute inset-0 flex items-center justify-center text-4xl font-bold" style={{ color: theme.primaryText }}>
              {scores.errorScore}
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 max-w-[1400px] mx-auto w-full mb-12">

        {/* ADHD Card */}
        <div
          className="rounded-3xl p-6 flex flex-col items-center text-center hover:shadow-lg transition-all duration-300 shadow-sm border border-transparent hover:border-gray-200"
          style={{ backgroundColor: theme.cardBg }}
          onMouseEnter={() => speak(`ADHD Score ${scores.adhd} percent. ${scores.adhd > 50 ? 'High ADHD score, we will add micro-breaks.' : ''}`, isTTSEnabled)}
        >
          <h4 className="text-xl font-medium mb-6" style={{ color: theme.primaryText }}>ADHD Score</h4>
          <div className="mb-6">
            <CircularProgress percentage={scores.adhd} size={120} strokeWidth={10} color={theme.progressBar} trackColor={theme.mainBg} />
          </div>
          <p className="text-xs font-medium" style={{ color: theme.secondaryText }}>
            {scores.adhd > 50 ? "Adding micro-breaks" : "Standard range"}
          </p>
        </div>

        {/* ASD Card */}
        <div
          className="rounded-3xl p-6 flex flex-col items-center text-center hover:shadow-lg transition-all duration-300 shadow-sm border border-transparent hover:border-gray-200"
          style={{ backgroundColor: theme.cardBg }}
          onMouseEnter={() => speak(`ASD Score ${scores.asd} percent.`, isTTSEnabled)}
        >
          <h4 className="text-xl font-medium mb-6" style={{ color: theme.primaryText }}>ASD Score</h4>
          <div className="mb-6">
            <CircularProgress percentage={scores.asd} size={120} strokeWidth={10} color={theme.progressBar} trackColor={theme.mainBg} />
          </div>
          <p className="text-xs font-medium" style={{ color: theme.secondaryText }}>
            {scores.asd > 50 ? "Clearer text & visuals" : "Standard range"}
          </p>
        </div>

        {/* Dyslexia Card */}
        <div
          className="rounded-3xl p-6 flex flex-col items-center text-center hover:shadow-lg transition-all duration-300 shadow-sm border border-transparent hover:border-gray-200"
          style={{ backgroundColor: theme.cardBg }}
          onMouseEnter={() => speak(`Dyslexia Score ${scores.dyslexia} percent.`, isTTSEnabled)}
        >
          <h4 className="text-xl font-medium mb-6" style={{ color: theme.primaryText }}>Dyslexia Score</h4>
          <div className="mb-6">
            <CircularProgress percentage={scores.dyslexia} size={120} strokeWidth={10} color={theme.progressBar} trackColor={theme.mainBg} />
          </div>
          <p className="text-xs font-medium" style={{ color: theme.secondaryText }}>
            {scores.dyslexia > 30 ? "TTS Enabled" : "Standard range"}
          </p>
        </div>

        {/* Dyspraxia Card */}
        <div
          className="rounded-3xl p-6 flex flex-col items-center text-center hover:shadow-lg transition-all duration-300 shadow-sm border border-transparent hover:border-gray-200"
          style={{ backgroundColor: theme.cardBg }}
          onMouseEnter={() => speak(`Dyspraxia Score ${scores.dyspraxia} percent.`, isTTSEnabled)}
        >
          <h4 className="text-xl font-medium mb-6" style={{ color: theme.primaryText }}>Dyspraxia Score</h4>
          <div className="mb-6">
            <CircularProgress percentage={scores.dyspraxia} size={120} strokeWidth={10} color={theme.progressBar} trackColor={theme.mainBg} />
          </div>
          <p className="text-xs font-medium" style={{ color: theme.secondaryText }}>
            {scores.dyspraxia > 50 ? "Simplified Nav" : "Standard range"}
          </p>
        </div>

        {/* Dyscalculia Card */}
        <div
          className="rounded-3xl p-6 flex flex-col items-center text-center hover:shadow-lg transition-all duration-300 shadow-sm border border-transparent hover:border-gray-200"
          style={{ backgroundColor: theme.cardBg }}
          onMouseEnter={() => speak(`Dyscalculia Score ${scores.dyscalculia} percent.`, isTTSEnabled)}
        >
          <h4 className="text-xl font-medium mb-6" style={{ color: theme.primaryText }}>Dyscalculia Score</h4>
          <div className="mb-6">
            <CircularProgress percentage={scores.dyscalculia} size={120} strokeWidth={10} color={theme.progressBar} trackColor={theme.mainBg} />
          </div>
          <p className="text-xs font-medium" style={{ color: theme.secondaryText }}>
            {scores.dyscalculia > 50 ? "Visual Math Aids" : "Standard range"}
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
