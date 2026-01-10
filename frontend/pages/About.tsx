
import React from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { Brain, Heart, Github, Linkedin, Mail } from 'lucide-react';
import { useStore } from '../store';

export const About: React.FC = () => {
    const { theme } = useStore();

    return (
        <DashboardLayout>
            <div className="max-w-4xl mx-auto">
                <div className="mb-10 text-center animate-in slide-in-from-top fade-in duration-700">
                    <div className="w-20 h-20 bg-[#007bff] rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl">
                        <Brain className="text-white w-10 h-10" />
                    </div>
                    <h1 className="text-4xl font-extrabold mb-2" style={{ color: theme.primaryText }}>About NeuroPath</h1>
                    <p className="text-lg text-gray-500">Empowering neurodivergent minds through adaptive technology.</p>
                </div>

                <div className="grid gap-8">
                    {/* Mission */}
                    <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2 text-gray-900">
                            <Target className="w-6 h-6 text-red-500" /> Our Mission
                        </h2>
                        <p className="text-gray-600 leading-relaxed text-lg">
                            NeuroPath was built with a singular vision: to democratize education for neurodivergent learners. 
                            Traditional learning platforms often fail to accommodate the unique cognitive processing styles of individuals with ADHD, Autism, Dyslexia, and other neurotypes.
                            <br/><br/>
                            We use advanced AI to adapt content in real-time—simplifying text, removing distractions, and providing multi-sensory formats—to ensure that learning is accessible, engaging, and effective for everyone.
                        </p>
                    </div>

                    {/* Developer Info */}
                    <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-8 rounded-3xl shadow-lg text-white">
                         <div className="flex flex-col md:flex-row items-center gap-8">
                             <img 
                                src="https://api.dicebear.com/7.x/avataaars/svg?seed=Developer" 
                                className="w-32 h-32 rounded-full border-4 border-blue-500 bg-slate-700"
                             />
                             <div className="text-center md:text-left">
                                 <h2 className="text-2xl font-bold mb-2">Developed by [Your Name]</h2>
                                 <p className="text-slate-300 mb-6 max-w-lg">
                                     A passionate Full Stack Engineer dedicated to building inclusive technology. 
                                     Specializing in React, AI integration, and accessibility-first design.
                                 </p>
                                 
                                 <div className="flex justify-center md:justify-start gap-4">
                                     <a href="#" className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
                                         <Github className="w-5 h-5" />
                                     </a>
                                     <a href="#" className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
                                         <Linkedin className="w-5 h-5" />
                                     </a>
                                     <a href="mailto:hello@neuropath.com" className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
                                         <Mail className="w-5 h-5" />
                                     </a>
                                 </div>
                             </div>
                         </div>
                    </div>

                    {/* Features */}
                    <div className="grid md:grid-cols-3 gap-6">
                         <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 text-center">
                             <Heart className="w-8 h-8 text-blue-500 mx-auto mb-3" />
                             <h3 className="font-bold text-gray-900">Empathy First</h3>
                             <p className="text-sm text-gray-600 mt-2">Designed with direct feedback from the neurodivergent community.</p>
                         </div>
                         <div className="bg-purple-50 p-6 rounded-2xl border border-purple-100 text-center">
                             <Brain className="w-8 h-8 text-purple-500 mx-auto mb-3" />
                             <h3 className="font-bold text-gray-900">Cognitive Science</h3>
                             <p className="text-sm text-gray-600 mt-2">Based on proven research in cognitive load theory and dual coding.</p>
                         </div>
                         <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-100 text-center">
                             <Zap className="w-8 h-8 text-emerald-500 mx-auto mb-3" />
                             <h3 className="font-bold text-gray-900">AI Powered</h3>
                             <p className="text-sm text-gray-600 mt-2">Leveraging Google Gemini for real-time content adaptation.</p>
                         </div>
                    </div>

                </div>
            </div>
        </DashboardLayout>
    );
};

// Simple icon component import fix if needed
import { Target, Zap } from 'lucide-react';
