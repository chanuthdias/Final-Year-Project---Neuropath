
import React from 'react';
import { useStore } from '../store';
import { HeartHandshake, Phone, X, ExternalLink } from 'lucide-react';
import { Button } from './UI';

export const CrisisSupport: React.FC = () => {
    const { isCrisisModalOpen, setCrisisModalOpen } = useStore();

    if (!isCrisisModalOpen) return null;

    return (
        <div className="fixed inset-0 z-[1000] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-300">
            <div className="bg-white max-w-md w-full rounded-[30px] shadow-2xl overflow-hidden border-t-8 border-purple-400">
                <div className="p-8 text-center">
                    <div className="w-20 h-20 bg-purple-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <HeartHandshake className="w-10 h-10 text-purple-500" />
                    </div>
                    
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">We noticed you might be feeling down.</h2>
                    <p className="text-gray-600 mb-8 leading-relaxed">
                        It's perfectly okay to pause. Your mental well-being is the most important part of your learning journey.
                    </p>

                    <div className="space-y-3">
                        <a 
                            href="https://www.samaritans.org/" 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center justify-between p-4 bg-purple-50 hover:bg-purple-100 rounded-xl transition-colors group cursor-pointer"
                        >
                            <div className="flex items-center gap-3">
                                <div className="bg-white p-2 rounded-full text-purple-600">
                                    <Phone className="w-4 h-4" />
                                </div>
                                <div className="text-left">
                                    <div className="font-bold text-gray-800">Samaritans</div>
                                    <div className="text-xs text-gray-500">Confidential support 24/7</div>
                                </div>
                            </div>
                            <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-purple-600" />
                        </a>

                        <a 
                            href="https://www.studentminds.org.uk/" 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center justify-between p-4 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors group cursor-pointer"
                        >
                            <div className="flex items-center gap-3">
                                <div className="bg-white p-2 rounded-full text-blue-600">
                                    <HeartHandshake className="w-4 h-4" />
                                </div>
                                <div className="text-left">
                                    <div className="font-bold text-gray-800">Student Minds</div>
                                    <div className="text-xs text-gray-500">University mental health</div>
                                </div>
                            </div>
                            <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-blue-600" />
                        </a>
                    </div>

                    <div className="mt-8 flex flex-col gap-3">
                        <Button 
                            onPress={() => setCrisisModalOpen(false)} 
                            className="!bg-gray-900 !text-white w-full shadow-lg"
                        >
                            I'm okay, return to app
                        </Button>
                        <button 
                            onClick={() => setCrisisModalOpen(false)}
                            className="text-gray-400 text-sm hover:text-gray-600"
                        >
                            Remind me later
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
