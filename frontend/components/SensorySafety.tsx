
import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '../store';
import { Wind, Play, Pause, AlertTriangle, Lightbulb } from 'lucide-react';
import { Button } from './UI';

export const SensorySafety: React.FC = () => {
    const {
        accessibilitySettings,
        isOverloaded, setOverloaded,
        struggleDetected, setStruggleDetected, struggleType,
        isFocusTimerRunning, activeCourse
    } = useStore();

    // Sensory CSS Refs
    const lastPos = useRef({ x: 0, y: 0, time: 0 });
    const speedBuffer = useRef<number[]>([]);

    // Struggle Detection Refs
    const clickBuffer = useRef<number[]>([]); // timestamps of clicks
    const lastInteractionTime = useRef(Date.now());

    // Apply CSS Variables for Sensory Intensity & Brightness
    useEffect(() => {
        const root = document.documentElement;
        const intensity = accessibilitySettings.sensoryIntensity || 0;

        // Map 0-10 intensity to CSS values
        const blur = intensity > 7 ? `${(intensity - 7) * 0.5}px` : '0px';
        const saturation = `${100 - (intensity * 8)}%`;
        const baseBrightness = accessibilitySettings.brightness || 100;
        const adjustedBrightness = Math.max(10, baseBrightness - (intensity * 2));

        root.style.setProperty('--sensory-blur', blur);
        root.style.setProperty('--sensory-saturation', saturation);
        root.style.setProperty('--sensory-brightness', `${adjustedBrightness}%`);

    }, [accessibilitySettings.sensoryIntensity, accessibilitySettings.brightness]);

    useEffect(() => {
        const vol = accessibilitySettings.appVolume;
        if (vol === 0) {
            window.speechSynthesis.cancel();
        }
    }, [accessibilitySettings.appVolume]);

    // Struggle & Overload Detection Logic
    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            const now = Date.now();
            lastInteractionTime.current = now; // Update idle timer

            const timeDiff = now - lastPos.current.time;

            if (timeDiff > 50) { // Check every ~50ms
                const dist = Math.hypot(e.clientX - lastPos.current.x, e.clientY - lastPos.current.y);
                const speed = dist / timeDiff; // pixels per ms

                speedBuffer.current.push(speed);
                if (speedBuffer.current.length > 20) speedBuffer.current.shift();

                // Calculate average speed over last second
                const avgSpeed = speedBuffer.current.reduce((a, b) => a + b, 0) / speedBuffer.current.length;

                // Threshold: If moving very fast consistently (frantic movement)
                if (avgSpeed > 3.5 && !isOverloaded && !accessibilitySettings.stopAnimations) {
                    setOverloaded(true);
                }

                lastPos.current = { x: e.clientX, y: e.clientY, time: now };
            }
        };

        const handleClick = (e: MouseEvent) => {
            const now = Date.now();
            lastInteractionTime.current = now;

            // Frustration Click Detection
            // Keep clicks within last 2 seconds
            const recentClicks = clickBuffer.current.filter(t => now - t < 2000);
            recentClicks.push(now);
            clickBuffer.current = recentClicks;

            // If > 5 clicks in 2 seconds -> Frustration
            if (clickBuffer.current.length > 5 && !struggleDetected) {
                setStruggleDetected(true, 'frustration');
            }
        };

        const handleKeyDown = () => {
            lastInteractionTime.current = Date.now();
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('click', handleClick);
        window.addEventListener('keydown', handleKeyDown);

        // Idle Timer Check
        const idleCheckInterval = setInterval(() => {
            // Only check if active learning is happening
            if (isFocusTimerRunning || activeCourse) {
                const now = Date.now();
                // 3 minutes of no interaction during active session -> Stuck?
                if (now - lastInteractionTime.current > 3 * 60 * 1000 && !struggleDetected) {
                    setStruggleDetected(true, 'stuck');
                }
            }
        }, 30000); // Check every 30s

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('click', handleClick);
            window.removeEventListener('keydown', handleKeyDown);
            clearInterval(idleCheckInterval);
        };
    }, [isOverloaded, struggleDetected, setOverloaded, setStruggleDetected, accessibilitySettings.stopAnimations, isFocusTimerRunning, activeCourse]);

    // --- Render Overlays ---

    if (isOverloaded) {
        return (
            <div className="fixed inset-0 z-[999] bg-white/90 backdrop-blur-md flex items-center justify-center animate-in fade-in duration-500">
                <div className="bg-white p-8 rounded-[30px] shadow-2xl max-w-md text-center border border-blue-100">
                    <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Wind className="w-10 h-10 text-[#007bff]" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Feeling Overwhelmed?</h2>
                    <p className="text-gray-500 mb-8">
                        We noticed some frantic movement. Let's take a quick pause to reset.
                    </p>
                    <div className="flex gap-4 justify-center">
                        <Button onPress={() => setOverloaded(false)} className="!bg-gray-100 !text-gray-600 hover:!bg-gray-200">
                            I'm Okay
                        </Button>
                        <Button onPress={() => { setOverloaded(false); /* Trigger breathing exercise if implemented */ }} className="flex items-center gap-2">
                            <Pause className="w-4 h-4" /> Take a Break
                        </Button>
                    </div>
                </div>
            </div>
        );
    }

    if (struggleDetected) {
        return (
            <div className="fixed inset-0 z-[999] bg-black/60 backdrop-blur-sm flex items-center justify-center animate-in zoom-in-95 duration-300">
                <div className="bg-white p-8 rounded-[30px] shadow-2xl max-w-lg text-center border-l-8 border-amber-400">
                    <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <AlertTriangle className="w-8 h-8 text-amber-500" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                        {struggleType === 'frustration' ? "It seems frustrating..." : "Seem stuck?"}
                    </h2>
                    <p className="text-gray-600 mb-8 text-lg">
                        {struggleType === 'frustration'
                            ? "We detected rapid clicking. Do you want to try a simpler explanation?"
                            : "You've been quiet for a while. Need a hint or a break?"}
                    </p>

                    <div className="flex flex-col gap-3">
                        <Button
                            onPress={() => {
                                // Logic to trigger Gemini Simplify would be handled by the parent view observing this state, 
                                // or we can dispatch a custom event. For now, we close and assume the user will use the Chat Widget.
                                setStruggleDetected(false);
                                // In a real implementation, this would auto-open the chat with "Simplify this" prompt
                                const chatWidgetBtn = document.querySelector('[aria-label="Open Chat Assistant"]') as HTMLButtonElement;
                                if (chatWidgetBtn) chatWidgetBtn.click();
                            }}
                            className="flex items-center justify-center gap-2 !bg-blue-600 !text-white w-full"
                        >
                            <Lightbulb className="w-4 h-4" /> Simplify Content with AI
                        </Button>

                        <div className="flex gap-3">
                            <Button onPress={() => setStruggleDetected(false)} variant="secondary" className="flex-1">
                                Continue
                            </Button>
                            <Button onPress={() => { setStruggleDetected(false); /* Pause video logic */ }} variant="secondary" className="flex-1">
                                <Pause className="w-4 h-4 mr-1" /> Take a Break
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return null;
};
