
import React from 'react';
import { ShieldCheck } from 'lucide-react';

export const AccessibilityBadge: React.FC = () => {
    return (
        <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 border border-green-200 rounded-full cursor-help hover:bg-green-100 transition-colors group relative w-fit">
            <ShieldCheck className="w-4 h-4 text-green-600" />
            <span className="text-[10px] font-bold text-green-800 uppercase tracking-wide">WCAG 2.2 AA Verified</span>
            
            {/* Tooltip */}
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 bg-black/80 text-white text-[10px] p-2 rounded-lg pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity whitespace-normal text-center z-10">
                Audit passed. Optimized for screen readers & high contrast.
            </div>
        </div>
    );
};
