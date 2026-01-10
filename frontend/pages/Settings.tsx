
import React from 'react';
import { useStore, AccessibilitySettings } from '../store';
import { DashboardLayout } from '../components/DashboardLayout';
import {
    X, Check, Zap, Type, Heading, Link, Search, AlignCenter, AlignLeft,
    Moon, Sun, Droplet, Layers, MousePointer2, VolumeX, ImageOff, Pause,
    RefreshCcw, Aperture, Activity, Maximize, ZoomIn
} from 'lucide-react';
import { Button } from '../components/UI';

export const Settings: React.FC = () => {
    const { setScreen, accessibilitySettings, updateAccessibilitySetting, resetAccessibilitySettings, setMode, theme } = useStore();

    const toggleSetting = (key: keyof AccessibilitySettings) => {
        updateAccessibilitySetting({ [key]: !accessibilitySettings[key] });
    };

    // Mutually exclusive toggle for Color Adjustments
    const setColorAdjustment = (type: 'contrast' | 'saturation' | 'invert', value: string | boolean) => {
        // Reset all color related settings first
        const resetColors: Partial<AccessibilitySettings> = {
            contrast: null,
            saturation: null,
            invertColors: false
        };

        if (type === 'invert') {
            if (!accessibilitySettings.invertColors) resetColors.invertColors = true;
        } else {
            // @ts-ignore
            if (accessibilitySettings[type] !== value) {
                // @ts-ignore
                resetColors[type] = value;
            }
        }
        updateAccessibilitySetting(resetColors);
    };

    const adjustValue = (key: 'contentScaling' | 'fontSize' | 'lineHeight' | 'letterSpacing', delta: number) => {
        const current = accessibilitySettings[key];
        const newValue = Math.max(50, Math.min(200, current + delta));
        updateAccessibilitySetting({ [key]: newValue });
    };

    const ModeCard = ({ title, description, id, isActive }: any) => {
        return (
            <div
                onClick={() => setMode(id)}
                className={`
                relative p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 flex flex-col gap-3
                ${isActive ? 'bg-[#007bff] border-[#007bff] text-white shadow-lg scale-[1.02]' : 'bg-white border-transparent hover:border-blue-200 text-gray-800 shadow-sm'}
            `}
            >
                <div className="flex justify-between items-start">
                    <Activity className={`w-8 h-8 ${isActive ? 'text-white' : 'text-[#007bff]'}`} />
                    {isActive && <Check className="w-5 h-5 text-white" />}
                </div>
                <div>
                    <div className="font-bold text-sm mb-1">{title}</div>
                    <div className={`text-xs ${isActive ? 'text-blue-100' : 'text-gray-500'} leading-tight`}>{description}</div>
                </div>
            </div>
        );
    };

    const ToggleButton = ({ icon: Icon, label, active, onClick, disabled = false }: any) => (
        <button
            onClick={onClick}
            disabled={disabled}
            className={`
            flex items-center gap-3 p-3 rounded-lg border transition-all w-full text-left
            ${disabled ? 'opacity-50 cursor-not-allowed bg-gray-100 border-gray-200 text-gray-400' : active ? 'bg-[#007bff] border-[#007bff] text-white' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'}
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
                            <RefreshCcw className="w-4 h-4" /> Reset to Defaults
                        </Button>
                        <button onClick={() => setScreen('dashboard')} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                            <X className="w-6 h-6" />
                        </button>
                    </div>
                </div>

                {/* Content Scroll Area */}
                <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">

                    {/* Search */}
                    <div className="max-w-4xl mx-auto mb-8 relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Search for a setting..."
                            className="w-full pl-12 pr-4 py-3 rounded-xl border-none shadow-sm focus:ring-2 focus:ring-[#007bff] outline-none text-gray-700"
                        />
                    </div>

                    <div className="max-w-4xl mx-auto space-y-8">

                        {/* 1. Supported Neurodiversity Modes */}
                        <section>
                            <h2 className="text-lg font-bold text-gray-800 mb-4 px-1">Neurodiversity Modes (Exclusive)</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                <ModeCard id="General" title="General" description="Default settings." isActive={theme.name === 'General'} />
                                <ModeCard id="ASD" title="ASD Mode" description="Muted colors, stops animations." isActive={theme.name === 'ASD'} />
                                <ModeCard id="ADHD" title="ADHD Mode" description="Focus tools, high contrast." isActive={theme.name === 'ADHD'} />
                                <ModeCard id="Dyslexia" title="Dyslexia Mode" description="Enhanced spacing, reading support." isActive={theme.name === 'Dyslexia'} />
                                <ModeCard id="Dyspraxia" title="Dyspraxia Mode" description="Simplified navigation buttons." isActive={theme.name === 'Dyspraxia'} />
                                <ModeCard id="Dyscalculia" title="Dyscalculia Mode" description="Visual math aids." isActive={theme.name === 'Dyscalculia'} />
                            </div>
                        </section>

                        {/* 2 & 3. Scaling & Layout */}
                        <section>
                            <h2 className="text-lg font-bold text-gray-800 mb-4 px-1">Scaling & Layout</h2>
                            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Big Text Mode */}
                                <ToggleButton
                                    icon={Maximize}
                                    label="Big Text Mode (Global)"
                                    active={accessibilitySettings.bigTextMode}
                                    onClick={() => toggleSetting('bigTextMode')}
                                />
                                {/* Content Scaling */}
                                <Adjuster
                                    icon={ZoomIn}
                                    label="Content Scaling (Zoom)"
                                    value={accessibilitySettings.contentScaling}
                                    onDecrease={() => adjustValue('contentScaling', -10)}
                                    onIncrease={() => adjustValue('contentScaling', 10)}
                                />

                                <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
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
                            </div>
                        </section>

                        {/* 4. Colour Adjustments */}
                        <section>
                            <h2 className="text-lg font-bold text-gray-800 mb-4 px-1">Colour Adjustments (Mutually Exclusive)</h2>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                <ToggleButton icon={Moon} label="Dark Contrast" active={accessibilitySettings.contrast === 'dark'} onClick={() => setColorAdjustment('contrast', 'dark')} />
                                <ToggleButton icon={Sun} label="Light Contrast" active={accessibilitySettings.contrast === 'light'} onClick={() => setColorAdjustment('contrast', 'light')} />
                                <ToggleButton icon={Layers} label="Monochrome" active={accessibilitySettings.saturation === 'monochrome'} onClick={() => setColorAdjustment('saturation', 'monochrome')} />
                                <ToggleButton icon={Droplet} label="High Saturation" active={accessibilitySettings.saturation === 'high'} onClick={() => setColorAdjustment('saturation', 'high')} />
                                <ToggleButton icon={Droplet} label="Low Saturation" active={accessibilitySettings.saturation === 'low'} onClick={() => setColorAdjustment('saturation', 'low')} />
                                <ToggleButton icon={Aperture} label="Invert Colors" active={accessibilitySettings.invertColors} onClick={() => setColorAdjustment('invert', true)} />
                            </div>
                        </section>

                        {/* 5, 6, 7. Text & Highlighting */}
                        <section>
                            <h2 className="text-lg font-bold text-gray-800 mb-4 px-1">Text & Highlighting</h2>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <ToggleButton icon={Link} label="Highlight Links" active={accessibilitySettings.highlightLinks} onClick={() => toggleSetting('highlightLinks')} />
                                <ToggleButton icon={Heading} label="Highlight Titles" active={accessibilitySettings.highlightTitles} onClick={() => toggleSetting('highlightTitles')} />

                                {/* Readable Font - Temporarily Disabled */}
                                <div className="opacity-50 pointer-events-none relative" title="Temporarily Disabled">
                                    <ToggleButton icon={Type} label="Readable Font" active={false} onClick={() => { }} disabled />
                                    <span className="absolute top-1 right-2 text-[10px] text-red-500 font-bold bg-white px-1 rounded border border-red-200">DISABLED</span>
                                </div>
                            </div>
                        </section>

                        {/* 8. Orientation & Sensory */}
                        <section>
                            <h2 className="text-lg font-bold text-gray-800 mb-4 px-1">Orientation & Sensory</h2>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <ToggleButton icon={VolumeX} label="Mute All Sounds" active={accessibilitySettings.muteSounds} onClick={() => toggleSetting('muteSounds')} />
                                <ToggleButton icon={ImageOff} label="Hide Images" active={accessibilitySettings.hideImages} onClick={() => toggleSetting('hideImages')} />
                                <ToggleButton icon={Pause} label="Stop Animations" active={accessibilitySettings.stopAnimations} onClick={() => toggleSetting('stopAnimations')} />
                                <ToggleButton icon={MousePointer2} label="Big Cursor" active={accessibilitySettings.bigCursor} onClick={() => toggleSetting('bigCursor')} />
                            </div>
                        </section>

                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};
