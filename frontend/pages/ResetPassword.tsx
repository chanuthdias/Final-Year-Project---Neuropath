
import React, { useState } from 'react';
import { useStore } from '../store';
import { Button, InputField } from '../components/UI';
import { ShieldAlert, Lock, ArrowRight, CheckCircle } from 'lucide-react';
import { api } from '../utils/api';

export const ResetPassword: React.FC = () => {
    const { setScreen, logout } = useStore();
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleReset = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (newPassword.length < 8) {
            setError('Password must be at least 8 characters long.');
            return;
        }

        if (newPassword !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        setIsLoading(true);

        try {
            await api.resetPassword(newPassword);
            setSuccess(true);
            setTimeout(() => {
                setScreen('dashboard');
            }, 2000);
        } catch (err) {
            setError('Failed to reset password. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    if (success) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="bg-white max-w-md w-full p-8 rounded-3xl shadow-xl text-center animate-in fade-in zoom-in">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle className="w-10 h-10 text-green-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Account Secured</h2>
                    <p className="text-gray-600 mb-8">
                        Your password has been updated and all other sessions have been logged out.
                    </p>
                    <div className="text-sm text-gray-400">Redirecting to dashboard...</div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-red-50 flex items-center justify-center p-4">
            <div className="bg-white max-w-md w-full p-8 rounded-3xl shadow-xl border-t-8 border-red-500 relative overflow-hidden">
                
                {/* Background Pattern */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-red-50 rounded-full -translate-y-1/2 translate-x-1/2 z-0"></div>

                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="bg-red-100 p-3 rounded-full">
                            <ShieldAlert className="w-8 h-8 text-red-600" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-gray-900 leading-tight">Security Alert</h1>
                            <p className="text-xs text-red-500 font-bold uppercase tracking-wider">Action Required</p>
                        </div>
                    </div>

                    <p className="text-gray-600 mb-8 leading-relaxed">
                        We detected suspicious activity on your account. For your security, 
                        all active sessions have been terminated. 
                        <br/><br/>
                        <strong>You must reset your password to continue.</strong>
                    </p>

                    <form onSubmit={handleReset} className="space-y-4">
                        <InputField 
                            label="New Password"
                            type="password"
                            placeholder="Min 8 characters"
                            value={newPassword}
                            onChange={setNewPassword}
                            icon={<Lock className="w-5 h-5" />}
                        />
                        
                        <InputField 
                            label="Confirm Password"
                            type="password"
                            placeholder="Re-enter password"
                            value={confirmPassword}
                            onChange={setConfirmPassword}
                            icon={<Lock className="w-5 h-5" />}
                        />

                        {error && (
                            <div className="text-sm text-red-500 bg-red-50 p-3 rounded-lg flex items-center gap-2">
                                <ShieldAlert className="w-4 h-4" /> {error}
                            </div>
                        )}

                        <Button 
                            type="submit" 
                            fullWidth 
                            isDisabled={isLoading}
                            className="!bg-red-600 hover:!bg-red-700 !text-white flex items-center justify-center gap-2 mt-4"
                        >
                            {isLoading ? 'Updating...' : 'Secure Account'} <ArrowRight className="w-4 h-4" />
                        </Button>
                    </form>
                    
                    <div className="mt-6 text-center">
                        <button 
                            onClick={logout}
                            className="text-sm text-gray-400 hover:text-gray-600 underline"
                        >
                            Log out completely
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
