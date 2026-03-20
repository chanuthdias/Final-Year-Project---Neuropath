import React from 'react';
import { useStore } from '../store';
import { Button } from './UI';
import { ShieldAlert, RefreshCw } from 'lucide-react';
import { api } from '../utils/api';

export const LogoutModal: React.FC = () => {
  const { isLogoutModalOpen, closeLogoutModal, logout, simulateCompromise } = useStore();

  if (!isLogoutModalOpen) return null;

  const handleGlobalRotation = async () => {
    try {
      await api.rotateGlobalKeys();
      alert("All keys rotated globally. Everyone will be logged out on next request.");
      logout();
      closeLogoutModal();
    } catch (e) {
      alert("Rotation failed");
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-white/30 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white/80 backdrop-blur-xl border border-white shadow-2xl rounded-[30px] p-10 max-w-lg w-full text-center transform scale-100 transition-all flex flex-col items-center">

        <h2 className="text-4xl font-bold text-[#007bff] mb-10 leading-snug drop-shadow-sm">
          Are you <br />
          sure you want <br />
          to logout ?
        </h2>

        <div className="flex gap-6 justify-center w-full">
          <Button
            variant="secondary"
            onPress={closeLogoutModal}
            className="!px-6 sm:!px-10 !py-3 !text-[#007bff] !border-none !shadow-lg !bg-white hover:!bg-gray-50 text-base sm:text-xl font-bold rounded-full min-w-[100px] sm:min-w-[140px]"
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            onPress={() => {
              closeLogoutModal();
              logout();
            }}
            className="!px-6 sm:!px-10 !py-3 !text-white !bg-[#007bff] !shadow-lg text-base sm:text-xl font-bold rounded-full min-w-[100px] sm:min-w-[140px] hover:!bg-blue-600"
          >
            Logout
          </Button>
        </div>

        {/* Development Tools: Key Rotation */}
        <div className="mt-12 pt-6 border-t border-gray-200 w-full flex flex-col gap-3">
          <button
            onClick={() => {
              closeLogoutModal();
              simulateCompromise();
            }}
            className="text-xs font-bold text-red-400 hover:text-red-600 flex items-center justify-center gap-2 uppercase tracking-wide w-full"
          >
            <ShieldAlert className="w-4 h-4" /> Simulate Account Compromise
          </button>

          <button
            onClick={handleGlobalRotation}
            className="text-xs font-bold text-orange-400 hover:text-orange-600 flex items-center justify-center gap-2 uppercase tracking-wide w-full"
          >
            <RefreshCw className="w-4 h-4" /> Rotate Global Keys (Admin)
          </button>
          <p className="text-[10px] text-gray-400">
            (Simulates key rotation & revocation)
          </p>
        </div>
      </div>
    </div>
  );
};