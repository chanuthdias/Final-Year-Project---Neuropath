
import React from 'react';
import { useStore } from '../store';
import { Button } from './UI';

export const LogoutModal: React.FC = () => {
  const { isLogoutModalOpen, closeLogoutModal, logout } = useStore();

  if (!isLogoutModalOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-white/30 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white/80 backdrop-blur-xl border border-white shadow-2xl rounded-[30px] p-10 max-w-lg w-full text-center transform scale-100 transition-all flex flex-col items-center">
        
        <h2 className="text-4xl font-bold text-[#007bff] mb-10 leading-snug drop-shadow-sm">
          Are you <br/> 
          sure you want <br/> 
          to logout ?
        </h2>
        
        <div className="flex gap-6 justify-center w-full">
          <Button 
            variant="secondary" 
            onPress={closeLogoutModal}
            className="!px-10 !py-3 !text-[#007bff] !border-none !shadow-lg !bg-white hover:!bg-gray-50 text-xl font-bold rounded-full min-w-[140px]"
          >
            Cancel
          </Button>
          <Button 
             variant="primary"
             onPress={() => {
               closeLogoutModal();
               logout();
             }}
             className="!px-10 !py-3 !text-white !bg-[#007bff] !shadow-lg text-xl font-bold rounded-full min-w-[140px] hover:!bg-blue-600"
          >
            Logout
          </Button>
        </div>
      </div>
    </div>
  );
};
