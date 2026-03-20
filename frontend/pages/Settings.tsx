import React, { useState } from 'react';
import { useStore, AccessibilitySettings } from '../store';
import { DashboardLayout } from '../components/DashboardLayout';
import {
    X, Check, Zap, Type, Heading, Link, Search, AlignCenter, AlignLeft,
    Moon, Sun, Droplet, Layers, MousePointer2, VolumeX, ImageOff, Pause,
    RefreshCcw, Aperture, Activity, Maximize, ZoomIn, EyeOff, Shield, Palette,
    Save, Trash2, Gauge, BookOpen, AlertTriangle
} from 'lucide-react';
import { Button } from '../components/UI';

export const Settings: React.FC = () => {
    const { setScreen, accessibilitySettings, updateAccessibilitySetting, resetAccessibilitySettings, setMode, theme, presets, savePreset, applyPreset, deletePreset, deleteAccount, resetLearningProfile } = useStore();
    const [newPresetName, setNewPresetName] = useState('');
    const [deleteConfirm, setDeleteConfirm] = useState(false);

    const toggleSetting = (key: keyof AccessibilitySettings) => {
        updateAccessibilitySetting({ [key]: !accessibilitySettings[key] });
    };

    const setColorAdjustment = (type: 'contrast' | 'saturation' | 'invert', value: string | boolean) => {
        const resetColors: Partial<AccessibilitySettings> = {
            contrast: null,
            saturation: null,
            invertColors: false
        };
        if (type === 'invert') {
            if (!accessibilitySettings.invertColors) resetColors.invertColors = true;
        } else {
            // @ts-ignore
            if (accessibilitySettings[type] !== value) resetColors[type] = value;
        }
        updateAccessibilitySetting(resetColors);
    };

    const adjustValue = (key: 'contentScaling' | 'fontSize' | 'lineHeight' | 'letterSpacing', delta: number) => {
        const current = accessibilitySettings[key];
        const newValue = Math.max(50, Math.min(200, current + delta));
        updateAccessibilitySetting({ [key]: newValue });
    };

    const handleSavePreset = () => {
        if (newPresetName.trim()) {
            savePreset(newPresetName);
            setNewPresetName('');
        }
    };

    const handleDeleteAccount = () => {
        if (deleteConfirm) {
            deleteAccount();
        } else {
            setDeleteConfirm(true);
        }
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
                <button onClick={onDecrease} aria-label={`Decrease ${label}`} className="w-8 h-8 flex items-center justify-center hover:bg-gray-200 rounded text-gray-600 font-bold">-</button>
                <span className="text-xs font-mono w-8 text-center">{value}%</span>
                <button onClick={onIncrease} aria-label={`Increase ${label}`} className="w-8 h-8 flex items-center justify-center hover:bg-gray-200 rounded text-gray-600 font-bold">+</button>
            </div>
        </div>
    );

    return (
        <DashboardLayout hideHeader>
            <div className="min-h-screen flex flex-col bg-[#f3f4f6]" style={{ minHeight: '100vh' }}>

                {/* Header — sticky so it's always accessible */}
                <div className="bg-[#007bff] text-white p-3 sm:p-4 shadow-md flex justify-between items-center z-20 sticky top-0 gap-2">
                    <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                        <Zap className="w-5 h-5 sm:w-6 sm:h-6 fill-yellow-400 text-yellow-400" />
                        <div>
                            <h1 className="text-sm sm:text-lg font-bold leading-none">Accessibility & Safety</h1>
                            <p className="text-[10px] sm:text-xs text-blue-100">Customize your experience</p>
                        </div>
                    </div>
                    <div className="flex gap-1 sm:gap-2 flex-wrap justify-end">
                        <Button
                            variant="ghost"
                            onPress={resetLearningProfile}
                            className="!text-white !bg-white/10 hover:!bg-white/20 !py-1.5 sm:!py-2 !px-2 sm:!px-4 text-[10px] sm:text-xs gap-1 sm:gap-2"
                        >
                            <RefreshCcw className="w-3 h-3 sm:w-4 sm:h-4" /> <span className="hidden sm:inline">Recalculate Path</span><span className="sm:hidden">Recalc</span>
                        </Button>
                        <Button
                            variant="ghost"
                            onPress={resetAccessibilitySettings}
                            className="!text-white !bg-white/10 hover:!bg-white/20 !py-1.5 sm:!py-2 !px-2 sm:!px-4 text-[10px] sm:text-xs gap-1 sm:gap-2"
                        >
                            <RefreshCcw className="w-3 h-3 sm:w-4 sm:h-4" /> Reset
                        </Button>
                        <button onClick={() => setScreen('dashboard')} aria-label="Close Settings" className="p-1.5 sm:p-2 hover:bg-white/20 rounded-full transition-colors">
                            <X className="w-5 h-5 sm:w-6 sm:h-6" />
                        </button>
                    </div>
                </div>

                {/* Content Scroll Area — always scrollable regardless of zoom */}
                <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8" style={{ maxHeight: 'calc(100vh - 72px)', overflowY: 'auto' }}>

                    <div className="max-w-4xl mx-auto space-y-8">

                        {/* Sensory Safety Section */}
                        <section className="bg-white rounded-xl p-6 shadow-sm border border-blue-100">
                            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                                <Shield className="w-5 h-5 text-blue-500" /> Sensory Safety
                            </h2>

                            <div className="mb-6">
                                <div className="flex justify-between mb-2">
                                    <label className="text-sm font-semibold text-gray-700">Sensory Intensity (Visual Reduction)</label>
                                    <span className="text-sm font-mono bg-gray-100 px-2 rounded text-gray-600">{accessibilitySettings.sensoryIntensity || 0}/10</span>
                                </div>
                                <input
                                    type="range"
                                    min="0"
                                    max="10"
                                    step="1"
                                    value={accessibilitySettings.sensoryIntensity || 0}
                                    onChange={(e) => updateAccessibilitySetting({ sensoryIntensity: parseInt(e.target.value) })}
                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                                />
                                <div className="flex justify-between text-xs text-gray-400 mt-1">
                                    <span>Standard</span>
                                    <span>Calm Mode (Low Saturation/Blur)</span>
                                </div>
                            </div>

                            <div className="mb-6">
                                <div className="flex justify-between mb-2">
                                    <label className="text-sm font-semibold text-gray-700 flex items-center gap-2"><Gauge className="w-4 h-4" /> Animation Speed</label>
                                    <span className="text-sm font-mono bg-gray-100 px-2 rounded text-gray-600">{accessibilitySettings.animationSpeed || 1}x</span>
                                </div>
                                <input
                                    type="range"
                                    min="0.1"
                                    max="2.0"
                                    step="0.1"
                                    value={accessibilitySettings.animationSpeed || 1}
                                    onChange={(e) => updateAccessibilitySetting({ animationSpeed: parseFloat(e.target.value) })}
                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
                                />
                                <div className="flex justify-between text-xs text-gray-400 mt-1">
                                    <span>Slow (0.1x)</span>
                                    <span>Fast (2.0x)</span>
                                </div>
                            </div>

                            <div className="grid md:grid-cols-2 gap-4">
                                <ToggleButton
                                    icon={EyeOff}
                                    label="No-Surprise Mode"
                                    active={accessibilitySettings.noSurpriseMode}
                                    onClick={() => toggleSetting('noSurpriseMode')}
                                />
                                <ToggleButton
                                    icon={Pause}
                                    label="Stop All Animations"
                                    active={accessibilitySettings.stopAnimations}
                                    onClick={() => toggleSetting('stopAnimations')}
                                />
                            </div>
                        </section>

                        {/* Custom Presets Section (New) */}
                        <section className="bg-white rounded-xl p-6 shadow-sm border border-purple-100">
                            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                                <Save className="w-5 h-5 text-purple-500" /> Custom Presets
                            </h2>

                            <div className="flex gap-2 mb-6">
                                <input
                                    type="text"
                                    placeholder="Preset Name (e.g. My Focus Mode)"
                                    className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-purple-500"
                                    value={newPresetName}
                                    onChange={(e) => setNewPresetName(e.target.value)}
                                />
                                <Button onPress={handleSavePreset} className="!bg-purple-600 !text-white whitespace-nowrap">Save Current Settings</Button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {presets.length === 0 ? (
                                    <div className="col-span-full text-center text-gray-400 text-sm italic py-4">No custom presets saved yet.</div>
                                ) : (
                                    presets.map(preset => (
                                        <div key={preset.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg bg-gray-50">
                                            <span className="font-semibold text-gray-700">{preset.name}</span>
                                            <div className="flex gap-2 flex-wrap justify-end">
                                                <button
                                                    onClick={() => applyPreset(preset.id)}
                                                    className="text-xs bg-purple-100 text-purple-700 px-3 py-1.5 rounded-full hover:bg-purple-200 font-bold"
                                                >
                                                    Apply
                                                </button>
                                                <button
                                                    onClick={() => deletePreset(preset.id)}
                                                    className="text-gray-400 hover:text-red-500 p-1"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </section>

                        {/* Modes */}
                        <section>
                            <h2 className="text-lg font-bold text-gray-800 mb-4 px-1">Neurodiversity Modes</h2>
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

                                <div className="md:col-span-2 mt-2">
                                    <ToggleButton
                                        icon={BookOpen}
                                        label="Readable Font (OpenDyslexic)"
                                        active={accessibilitySettings.readableFont}
                                        onClick={() => toggleSetting('readableFont')}
                                    />
                                </div>

                                <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                                    <div className="bg-white border border-gray-200 rounded-lg p-3">
                                        <div className="flex justify-between mb-2">
                                            <div className="flex items-center gap-2">
                                                <AlignLeft className="w-5 h-5 text-[#007bff]" />
                                                <span className="text-sm font-semibold text-gray-700">Line Height</span>
                                            </div>
                                            <span className="text-xs bg-gray-100 px-2 rounded">{accessibilitySettings.lineHeight}%</span>
                                        </div>
                                        <input
                                            type="range" min="100" max="250" step="10"
                                            value={accessibilitySettings.lineHeight}
                                            onChange={(e) => updateAccessibilitySetting({ lineHeight: parseInt(e.target.value) })}
                                            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#007bff]"
                                        />
                                    </div>

                                    <div className="bg-white border border-gray-200 rounded-lg p-3">
                                        <div className="flex justify-between mb-2">
                                            <div className="flex items-center gap-2">
                                                <AlignCenter className="w-5 h-5 text-[#007bff]" />
                                                <span className="text-sm font-semibold text-gray-700">Letter Spacing</span>
                                            </div>
                                            <span className="text-xs bg-gray-100 px-2 rounded">{accessibilitySettings.letterSpacing}%</span>
                                        </div>
                                        <input
                                            type="range" min="100" max="250" step="10"
                                            value={accessibilitySettings.letterSpacing}
                                            onChange={(e) => updateAccessibilitySetting({ letterSpacing: parseInt(e.target.value) })}
                                            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#007bff]"
                                        />
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* 4. Colour Adjustments */}
                        <section>
                            <h2 className="text-lg font-bold text-gray-800 mb-4 px-1 flex items-center gap-2">
                                <Palette className="w-5 h-5 text-gray-500" /> Color Filters
                            </h2>
                            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">

                                <div className="mb-6">
                                    <h3 className="text-sm font-semibold text-gray-700 mb-3">Saturation</h3>
                                    <div className="flex flex-wrap gap-2">
                                        <button
                                            onClick={() => setColorAdjustment('saturation', 'standard')} // Setting invalid string resets to null via helper
                                            className={`px-4 py-2 rounded-full text-sm font-medium border ${!accessibilitySettings.saturation ? 'bg-[#007bff] text-white border-[#007bff]' : 'bg-white text-gray-600 border-gray-200'}`}
                                        >
                                            Standard
                                        </button>
                                        <button
                                            onClick={() => setColorAdjustment('saturation', 'monochrome')}
                                            className={`px-4 py-2 rounded-full text-sm font-medium border ${accessibilitySettings.saturation === 'monochrome' ? 'bg-[#007bff] text-white border-[#007bff]' : 'bg-white text-gray-600 border-gray-200'}`}
                                        >
                                            Monochrome
                                        </button>
                                        <button
                                            onClick={() => setColorAdjustment('saturation', 'high')}
                                            className={`px-4 py-2 rounded-full text-sm font-medium border ${accessibilitySettings.saturation === 'high' ? 'bg-[#007bff] text-white border-[#007bff]' : 'bg-white text-gray-600 border-gray-200'}`}
                                        >
                                            High Saturation
                                        </button>
                                        <button
                                            onClick={() => setColorAdjustment('saturation', 'low')}
                                            className={`px-4 py-2 rounded-full text-sm font-medium border ${accessibilitySettings.saturation === 'low' ? 'bg-[#007bff] text-white border-[#007bff]' : 'bg-white text-gray-600 border-gray-200'}`}
                                        >
                                            Low Saturation
                                        </button>
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-sm font-semibold text-gray-700 mb-3">Contrast & Invert</h3>
                                    <div className="flex flex-wrap gap-2">
                                        <button
                                            onClick={() => setColorAdjustment('contrast', 'standard')}
                                            className={`px-4 py-2 rounded-full text-sm font-medium border ${!accessibilitySettings.contrast && !accessibilitySettings.invertColors ? 'bg-[#007bff] text-white border-[#007bff]' : 'bg-white text-gray-600 border-gray-200'}`}
                                        >
                                            Standard
                                        </button>
                                        <button
                                            onClick={() => setColorAdjustment('contrast', 'dark')}
                                            className={`px-4 py-2 rounded-full text-sm font-medium border ${accessibilitySettings.contrast === 'dark' ? 'bg-[#007bff] text-white border-[#007bff]' : 'bg-white text-gray-600 border-gray-200'}`}
                                        >
                                            Dark Mode
                                        </button>
                                        <button
                                            onClick={() => setColorAdjustment('contrast', 'light')}
                                            className={`px-4 py-2 rounded-full text-sm font-medium border ${accessibilitySettings.contrast === 'light' ? 'bg-[#007bff] text-white border-[#007bff]' : 'bg-white text-gray-600 border-gray-200'}`}
                                        >
                                            Light Contrast
                                        </button>
                                        <button
                                            onClick={() => setColorAdjustment('contrast', 'high-contrast')}
                                            className={`px-4 py-2 rounded-full text-sm font-medium border ${accessibilitySettings.contrast === 'high-contrast' ? 'bg-[#007bff] text-white border-[#007bff]' : 'bg-white text-gray-600 border-gray-200'}`}
                                        >
                                            High Contrast
                                        </button>
                                        <button
                                            onClick={() => setColorAdjustment('invert', true)}
                                            className={`px-4 py-2 rounded-full text-sm font-medium border ${accessibilitySettings.invertColors ? 'bg-[#007bff] text-white border-[#007bff]' : 'bg-white text-gray-600 border-gray-200'}`}
                                        >
                                            Invert Colors
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Standard Settings */}
                        <section>
                            <h2 className="text-lg font-bold text-gray-800 mb-4 px-1">Visual Adjustments</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <ToggleButton icon={Link} label="Highlight Links" active={accessibilitySettings.highlightLinks} onClick={() => toggleSetting('highlightLinks')} />
                                <ToggleButton icon={Heading} label="Highlight Titles" active={accessibilitySettings.highlightTitles} onClick={() => toggleSetting('highlightTitles')} />
                                <ToggleButton icon={VolumeX} label="Mute Sounds" active={accessibilitySettings.muteSounds} onClick={() => toggleSetting('muteSounds')} />
                                <ToggleButton icon={ImageOff} label="Hide Images" active={accessibilitySettings.hideImages} onClick={() => toggleSetting('hideImages')} />
                                <ToggleButton icon={MousePointer2} label="Big Cursor" active={accessibilitySettings.bigCursor} onClick={() => toggleSetting('bigCursor')} />
                            </div>
                        </section>

                        {/* DANGER ZONE: DELETE ACCOUNT */}
                        <section className="bg-red-50 rounded-xl p-6 shadow-sm border border-red-100">
                            <h2 className="text-lg font-bold text-red-700 mb-2 flex items-center gap-2">
                                <AlertTriangle className="w-5 h-5 text-red-600" /> Danger Zone
                            </h2>
                            <p className="text-sm text-red-600 mb-4">
                                Once you delete your account, there is no going back. All your data, preferences, and progress will be permanently removed.
                            </p>
                            <div className="flex items-center gap-4">
                                <Button
                                    onPress={handleDeleteAccount}
                                    className={`!bg-red-600 hover:!bg-red-700 !text-white whitespace-nowrap border-red-600`}
                                >
                                    {deleteConfirm ? "Are you sure? Click to Confirm" : "Delete Account"}
                                </Button>
                                {deleteConfirm && (
                                    <button
                                        onClick={() => setDeleteConfirm(false)}
                                        className="text-sm text-gray-500 hover:text-gray-700 underline"
                                    >
                                        Cancel
                                    </button>
                                )}
                            </div>
                        </section>

                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};