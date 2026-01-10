
import React, { useEffect } from 'react';
import { useStore } from '../store';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';

export const Toast: React.FC = () => {
  const { notification, clearNotification } = useStore();

  if (!notification) return null;

  const getIcon = () => {
    switch (notification.type) {
      case 'success': return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'error': return <AlertCircle className="w-5 h-5 text-red-500" />;
      default: return <Info className="w-5 h-5 text-blue-500" />;
    }
  };

  const getBgColor = () => {
    switch (notification.type) {
      case 'success': return 'bg-white border-l-4 border-green-500';
      case 'error': return 'bg-white border-l-4 border-red-500';
      default: return 'bg-white border-l-4 border-blue-500';
    }
  };

  return (
    <div className="fixed top-6 left-1/2 transform -translate-x-1/2 z-[100] animate-in slide-in-from-top-4 fade-in duration-300">
      <div className={`shadow-lg rounded-lg p-4 flex items-center gap-3 min-w-[300px] max-w-md ${getBgColor()}`}>
        {getIcon()}
        <div className="flex-1 font-medium text-gray-800 text-sm">
          {notification.message}
        </div>
        <button onClick={clearNotification} className="text-gray-400 hover:text-gray-600">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
