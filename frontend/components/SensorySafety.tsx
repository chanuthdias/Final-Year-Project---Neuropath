
import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '../store';
import { Wind, Play, Pause } from 'lucide-react';
import { Button } from './UI';

export const SensorySafety: React.FC = () => {
    const { accessibilitySettings, isOverloaded, setOverloaded } = useStore();
    const lastPos = useRef({ x: 0, y: 0, time: 0 });
    const speedBuffer = useRef<number[]>([]);

    // Apply CSS Variables for Sensory Intensity & Brightness
    useEffect(() => {
        const root = document.documentElement;
        const intensity = accessibilitySettings.sensoryIntensity || 0;

        // Map 0-10 intensity to CSS values
        const blur = intensity > 7 ? `${(intensity - 7) * 0.5}px` : '0px';
        const saturation = `${100 - (intensity * 8)}%`;
        // Brightness is handled via a dedicated setting now, combined with intensity
        const baseBrightness = accessibilitySettings.brightness || 100;
        const adjustedBrightness = Math.max(10, baseBrightness - (intensity * 2));

        root.style.setProperty('--sensory-blur', blur);
        root.style.setProperty('--sensory-saturation', saturation);
        root.style.setProperty('--sensory-brightness', `${adjustedBrightness}%`);

    }, [accessibilitySettings.sensoryIntensity, accessibilitySettings.brightness]);

    // Handle App Volume - affecting AudioContext or SpeechSynthesis globally?
    // Browser restrictions limit "global volume", but we can influence our own speech util.
    // For this prototype, we'll hook into window.speechSynthesis to pause/resume if volume is 0
    useEffect(() => {
        const vol = accessibilitySettings.appVolume;
        if (vol === 0) {
            window.speechSynthesis.cancel();
        }
    }, [accessibilitySettings.appVolume]);


    // Mouse Overload Detection
    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            const now = Date.now();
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

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, [isOverloaded, setOverloaded, accessibilitySettings.stopAnimations]);

    if (!isOverloaded) return null;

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
};
