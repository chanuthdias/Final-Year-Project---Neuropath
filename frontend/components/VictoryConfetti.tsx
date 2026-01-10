
import React from 'react';
import { useStore } from '../store';

export const VictoryConfetti: React.FC = () => {
    const { showConfetti } = useStore();

    if (!showConfetti) return null;

    // Generate fixed confetti pieces
    const pieces = Array.from({ length: 50 }).map((_, i) => {
        const left = Math.random() * 100;
        const delay = Math.random() * 2;
        const duration = 2 + Math.random() * 3;
        const color = ['#FFD700', '#FF6347', '#007BFF', '#32CD32', '#FF69B4'][Math.floor(Math.random() * 5)];
        
        return (
            <div 
                key={i}
                className="confetti-piece"
                style={{
                    left: `${left}%`,
                    backgroundColor: color,
                    animation: `confetti-fall ${duration}s ease-in ${delay}s forwards`
                }}
            />
        );
    });

    return (
        <div className="fixed inset-0 pointer-events-none z-[200] overflow-hidden">
            {pieces}
        </div>
    );
};
