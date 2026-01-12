
import React, { useState, useEffect } from 'react';
import { useStore } from '../store';
import { Button } from './UI';
import { Brain, ArrowRight, X } from 'lucide-react';

export const OnboardingTour: React.FC = () => {
    const { hasSeenTour, completeTour, user, currentScreen } = useStore();
    const [step, setStep] = useState(0);

    // Only show if user hasn't seen tour AND they are on dashboard
    if (hasSeenTour || currentScreen !== 'dashboard') return null;

    const steps = [
        {
            title: `Welcome, ${user?.name || 'Friend'}!`,
            text: "Let's take a quick tour of your new adaptive learning workspace.",
            target: null // Center modal
        },
        {
            title: "Sensory & Focus Tools",
            text: "Control brightness, sound, and animations here. Toggle 'Focus Mode' to hide distractions.",
            target: "sensory-tools-btn", 
            position: "bottom-left"
        },
        {
            title: "Fairness Monitor",
            text: "We constantly audit our AI for bias. Check the score or report unfair content here.",
            target: "fairness-widget-btn",
            position: "bottom-right"
        },
        {
            title: "Your AI Companion",
            text: "Need help? Chat with NeuroPath AI anytime for summaries, quizzes, and support.",
            target: "chat-widget-btn", 
            position: "top-left"
        }
    ];

    const currentStep = steps[step];

    const handleNext = () => {
        if (step < steps.length - 1) {
            setStep(step + 1);
        } else {
            completeTour();
        }
    };

    // Calculate spotlight position
    let spotlightStyle: React.CSSProperties = {};
    let popoverStyle: React.CSSProperties = {};

    if (currentStep.target) {
        const el = document.getElementById(currentStep.target);
        if (el) {
            const rect = el.getBoundingClientRect();
            // Spotlight logic is complex in pure CSS without a library, simpler approach:
            // We'll just position the popover near the element and use a full screen dimmer
            
            // Basic Positioning Logic
            if (currentStep.position === 'bottom-left') {
                popoverStyle = { top: rect.bottom + 20, right: window.innerWidth - rect.right };
            } else if (currentStep.position === 'bottom-right') {
                popoverStyle = { top: rect.bottom + 20, left: rect.left };
            } else if (currentStep.position === 'top-left') {
                popoverStyle = { bottom: window.innerHeight - rect.top + 20, right: window.innerWidth - rect.right };
            }
        } else {
            // Fallback if element not found
            popoverStyle = { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' };
        }
    } else {
        popoverStyle = { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' };
    }

    return (
        <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm transition-all duration-500">
            {/* Highlight Ring (Mock Spotlight) */}
            {currentStep.target && document.getElementById(currentStep.target) && (
                <div 
                    className="absolute border-4 border-yellow-400 rounded-full shadow-[0_0_0_9999px_rgba(0,0,0,0.6)] animate-pulse transition-all duration-500"
                    style={{
                        top: document.getElementById(currentStep.target)!.getBoundingClientRect().top - 10,
                        left: document.getElementById(currentStep.target)!.getBoundingClientRect().left - 10,
                        width: document.getElementById(currentStep.target)!.getBoundingClientRect().width + 20,
                        height: document.getElementById(currentStep.target)!.getBoundingClientRect().height + 20,
                        pointerEvents: 'none'
                    }}
                />
            )}

            {/* Popover Card */}
            <div 
                className="absolute bg-white p-6 rounded-2xl shadow-2xl max-w-sm w-full animate-in zoom-in-95 duration-300"
                style={popoverStyle}
            >
                <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-2">
                        <div className="bg-blue-100 p-2 rounded-lg">
                            <Brain className="w-6 h-6 text-[#007bff]" />
                        </div>
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Tour {step + 1}/{steps.length}</span>
                    </div>
                    <button onClick={completeTour} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
                </div>

                <h3 className="text-xl font-bold text-gray-900 mb-2">{currentStep.title}</h3>
                <p className="text-gray-600 mb-6 leading-relaxed">{currentStep.text}</p>

                <div className="flex justify-between items-center">
                    <div className="flex gap-1">
                        {steps.map((_, i) => (
                            <div key={i} className={`w-2 h-2 rounded-full ${i === step ? 'bg-[#007bff]' : 'bg-gray-200'}`} />
                        ))}
                    </div>
                    <Button onPress={handleNext} className="!py-2 !px-6 text-sm flex items-center gap-2">
                        {step === steps.length - 1 ? "Finish" : "Next"} <ArrowRight className="w-4 h-4" />
                    </Button>
                </div>
            </div>
        </div>
    );
};
