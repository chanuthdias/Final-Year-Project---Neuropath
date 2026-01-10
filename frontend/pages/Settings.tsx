

import React from 'react';
import { useStore, AccessibilitySettings } from '../store';
import { DashboardLayout } from '../components/DashboardLayout';
import {
    X, Check, Zap, Eye, Target, Brain, Keyboard, EyeOff,
    ZoomIn, Type, Heading, Link, Search, AlignCenter, AlignLeft, AlignRight,
    Moon, Sun, Droplet, Layers, MousePointer2, VolumeX, ImageOff, Move, Pause,
    RefreshCcw, Aperture
} from 'lucide-react';
import { Button } from '../components/UI';

export const Settings: React.FC = () => {
    const { setScreen, accessibilitySettings, updateAccessibilitySetting, resetAccessibilitySettings } = useStore();

    const toggleSetting = (key: keyof AccessibilitySettings) => {
        updateAccessibilitySetting({ [key]: !accessibilitySettings[key] });
    };

    const setProfile = (profile: AccessibilitySettings['profile']) => {
        if (accessibilitySettings.profile === profile) {
            updateAccessibilitySetting({ profile: null });
        } else {
            updateAccessibilitySetting({ profile });
            // In a real app, setting a profile would likely toggle multiple individual settings
            // For now, we act as a state toggle for the UI
        }
    };

    const setEnum = (key: keyof AccessibilitySettings, value: string) => {
        if (accessibilitySettings[key] === value) {
            // @ts-ignore
            updateAccessibilitySetting({ [key]: null });
        } else {
            // @ts-ignore
            updateAccessibilitySetting({ [key]: value });
        }
    };

    const adjustValue = (key: 'contentScaling' | 'fontSize' | 'lineHeight' | 'letterSpacing', delta: number) => {
        const current = accessibilitySettings[key];
        const newValue = Math.max(50, Math.min(200, current + delta));
        updateAccessibilitySetting({ [key]: newValue });
    };

    const ProfileCard = ({ icon: Icon, title, description, id }: any) => {
        const isActive = accessibilitySettings.profile === id;
        return (
            <div
                onClick={() => setProfile(id)}
                className={`
                relative p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 flex flex-col gap-3
                ${isActive ? 'bg-[#007bff] border-[#007bff] text-white shadow-lg scale-[1.02]' : 'bg-white border-transparent hover:border-blue-200 text-gray-800 shadow-sm'}
            `}
            >
                <div className="flex justify-between items-start">
                    <Icon className={`w-8 h-8 ${isActive ? 'text-white' : 'text-[#007bff]'}`} />
                    {isActive && <Check className="w-5 h-5 text-white" />}
                </div>
                <div>
                    <div className="font-bold text-sm mb-1">{title}</div>
                    <div className={`text-xs ${isActive ? 'text-blue-100' : 'text-gray-500'} leading-tight`}>{description}</div>
                </div>
            </div>
        );
    };

    const ToggleButton = ({ icon: Icon, label, active, onClick }: any) => (
        <button
            onClick={onClick}
            className={`
            flex items-center gap-3 p-3 rounded-lg border transition-all w-full text-left
            ${active ? 'bg-[#007bff] border-[#007bff] text-white' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'}
        `}
        >
            <Icon className={`w-5 h-5 ${active ? 'text-white' : 'text-[#007bff]'}`} />
            <span className="text-sm font-semibold flex-1">{label}</span>
            {active && <Check className="w-4 h-4" />}
        </button>
    );

    const Adjuster = ({ icon: Icon, label, value, onDecrease, onIncrease }: any) => (
        <div className="bg-white border border-gray-200 rounded-lg p-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
                <Icon className="w-5 h-5 text-[#007bff]" />
                <span className="text-sm font-semibold text-gray-700">{label}</span>
            </div>
            <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
                <button onClick={onDecrease} className="w-8 h-8 flex items-center justify-center hover:bg-gray-200 rounded text-gray-600 font-bold">-</button>
                <span className="text-xs font-mono w-8 text-center">{value}%</span>
                <button onClick={onIncrease} className="w-8 h-8 flex items-center justify-center hover:bg-gray-200 rounded text-gray-600 font-bold">+</button>
            </div>
        </div>
    );

    return (
        <DashboardLayout hideHeader>
            <div className="h-full flex flex-col bg-[#f3f4f6]">

                {/* Header */}
                <div className="bg-[#007bff] text-white p-4 shadow-md flex justify-between items-center z-10">
                    <div className="flex items-center gap-3">
                        <Zap className="w-6 h-6 fill-yellow-400 text-yellow-400" />
                        <div>
                            <h1 className="text-lg font-bold leading-none">Accessibility Adjustments</h1>
                            <p className="text-xs text-blue-100">Customize your viewing experience</p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button
                            variant="ghost"
                            onPress={resetAccessibilitySettings}
                            className="!text-white !bg-white/10 hover:!bg-white/20 !py-2 !px-4 text-xs gap-2"
                        >
                            <RefreshCcw className="w-4 h-4" /> Reset
                        </Button>
                        <button onClick={() => setScreen('dashboard')} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                            <X className="w-6 h-6" />
                        </button>
                    </div>
                </div>

                {/* Content Scroll Area */}
                <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">

                    {/* Search (Visual Only for this demo) */}
                    <div className="max-w-4xl mx-auto mb-8 relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Search for a setting..."
                            className="w-full pl-12 pr-4 py-3 rounded-xl border-none shadow-sm focus:ring-2 focus:ring-[#007bff] outline-none text-gray-700"
                        />
                    </div>

                    <div className="max-w-4xl mx-auto space-y-8">

                        {/* Profiles Section */}
                        <section>
                            <h2 className="text-lg font-bold text-gray-800 mb-4 px-1">Choose the right profile for you</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                <ProfileCard
                                    id="seizure"
                                    icon={Zap}
                                    title="Seizure Safe Profile"
                                    description="Eliminates flashes and reduces color"
                                />
                                <ProfileCard
                                    id="vision"
                                    icon={Eye}
                                    title="Vision Impaired Profile"
                                    description="Enhances visuals"
                                />
                                <ProfileCard
                                    id="adhd"
                                    icon={Target}
                                    title="ADHD Friendly Profile"
                                    description="More focus, fewer distractions"
                                />
                                <ProfileCard
                                    id="cognitive"
                                    icon={Brain}
                                    title="Cognitive Disability Profile"
                                    description="Assists with reading and focusing"
                                />
                                <ProfileCard
                                    id="keyboard"
                                    icon={Keyboard}
                                    title="Keyboard Navigation"
                                    description="Use website without a mouse"
                                />
                                <ProfileCard
                                    id="blind"
                                    icon={EyeOff}
                                    title="Blind Users"
                                    description="Optimizes for screen-readers"
                                />
                            </div>
                        </section>

                        {/* Content Adjustments */}
                        <section>
                            <h2 className="text-lg font-bold text-gray-800 mb-4 px-1">Content Adjustments</h2>
                            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Adjuster
                                    icon={ZoomIn}
                                    label="Content Scaling"
                                    value={accessibilitySettings.contentScaling}
                                    onDecrease={() => adjustValue('contentScaling', -10)}
                                    onIncrease={() => adjustValue('contentScaling', 10)}
                                />
                                <ToggleButton
                                    icon={Type}
                                    label="Readable Font"
                                    active={accessibilitySettings.readableFont}
                                    onClick={() => toggleSetting('readableFont')}
                                />
                                <ToggleButton
                                    icon={Heading}
                                    label="Highlight Titles"
                                    active={accessibilitySettings.highlightTitles}
                                    onClick={() => toggleSetting('highlightTitles')}
                                />
                                <ToggleButton
                                    icon={Link}
                                    label="Highlight Links"
                                    active={accessibilitySettings.highlightLinks}
                                    onClick={() => toggleSetting('highlightLinks')}
                                />
                                <ToggleButton
                                    icon={ZoomIn}
                                    label="Text Magnifier"
                                    active={accessibilitySettings.textMagnifier}
                                    onClick={() => toggleSetting('textMagnifier')}
                                />

                                <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
                                    <Adjuster
                                        icon={Type}
                                        label="Font Sizing"
                                        value={accessibilitySettings.fontSize}
                                        onDecrease={() => adjustValue('fontSize', -10)}
                                        onIncrease={() => adjustValue('fontSize', 10)}
                                    />
                                    <Adjuster
                                        icon={AlignLeft}
                                        label="Line Height"
                                        value={accessibilitySettings.lineHeight}
                                        onDecrease={() => adjustValue('lineHeight', -10)}
                                        onIncrease={() => adjustValue('lineHeight', 10)}
                                    />
                                    <Adjuster
                                        icon={AlignCenter}
                                        label="Letter Spacing"
                                        value={accessibilitySettings.letterSpacing}
                                        onDecrease={() => adjustValue('letterSpacing', -10)}
                                        onIncrease={() => adjustValue('letterSpacing', 10)}
                                    />
                                </div>

                                <div className="md:col-span-2 flex justify-center gap-4 mt-2 bg-gray-50 p-2 rounded-lg">
                                    <button onClick={() => setEnum('align', 'left')} className={`p-2 rounded ${accessibilitySettings.align === 'left' ? 'bg-[#007bff] text-white' : 'text-gray-600'}`}><AlignLeft /></button>
                                    <button onClick={() => setEnum('align', 'center')} className={`p-2 rounded ${accessibilitySettings.align === 'center' ? 'bg-[#007bff] text-white' : 'text-gray-600'}`}><AlignCenter /></button>
                                    <button onClick={() => setEnum('align', 'right')} className={`p-2 rounded ${accessibilitySettings.align === 'right' ? 'bg-[#007bff] text-white' : 'text-gray-600'}`}><AlignRight /></button>
                                </div>
                            </div>
                        </section>

                        {/* Color Adjustments */}
                        <section>
                            <h2 className="text-lg font-bold text-gray-800 mb-4 px-1">Color Adjustments</h2>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                <ToggleButton icon={Moon} label="Dark Contrast" active={accessibilitySettings.contrast === 'dark'} onClick={() => setEnum('contrast', 'dark')} />
                                <ToggleButton icon={Sun} label="Light Contrast" active={accessibilitySettings.contrast === 'light'} onClick={() => setEnum('contrast', 'light')} />
                                <ToggleButton icon={Layers} label="Monochrome" active={accessibilitySettings.saturation === 'monochrome'} onClick={() => setEnum('saturation', 'monochrome')} />
                                <ToggleButton icon={Droplet} label="High Saturation" active={accessibilitySettings.saturation === 'high'} onClick={() => setEnum('saturation', 'high')} />
                                <ToggleButton icon={Droplet} label="Low Saturation" active={accessibilitySettings.saturation === 'low'} onClick={() => setEnum('saturation', 'low')} />
                                <ToggleButton icon={Aperture} label="Invert Colors" active={accessibilitySettings.invertColors} onClick={() => toggleSetting('invertColors')} />
                            </div>
                        </section>

                        {/* Orientation Adjustments */}
                        <section>
                            <h2 className="text-lg font-bold text-gray-800 mb-4 px-1">Orientation Adjustments</h2>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <ToggleButton icon={VolumeX} label="Mute Sounds" active={accessibilitySettings.muteSounds} onClick={() => toggleSetting('muteSounds')} />
                                <ToggleButton icon={ImageOff} label="Hide Images" active={accessibilitySettings.hideImages} onClick={() => toggleSetting('hideImages')} />
                                <ToggleButton icon={Move} label="Reading Guide" active={accessibilitySettings.readingGuide} onClick={() => toggleSetting('readingGuide')} />
                                <ToggleButton icon={Pause} label="Stop Animations" active={accessibilitySettings.stopAnimations} onClick={() => toggleSetting('stopAnimations')} />
                                <ToggleButton icon={MousePointer2} label="Big Cursor" active={accessibilitySettings.bigCursor} onClick={() => toggleSetting('bigCursor')} />
                                <ToggleButton icon={MousePointer2} label="Reading Mask" active={accessibilitySettings.readingMask} onClick={() => toggleSetting('readingMask')} />
                            </div>
                        </section>

                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};