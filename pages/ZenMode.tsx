
import React, { useState, useEffect, useRef } from 'react';
import Layout from '../components/Layout';
import { Play, Pause, RotateCcw, Volume2, VolumeX, CloudRain, Coffee, Flame, Wind, Maximize2, Minimize2 } from 'lucide-react';

const AMBIENT_SOUNDS = [
    { id: 'rain', name: 'Yağmur', icon: CloudRain, url: 'https://assets.mixkit.co/sfx/preview/mixkit-light-rain-loop-2393.mp3' },
    { id: 'cafe', name: 'Kafe', icon: Coffee, url: 'https://assets.mixkit.co/sfx/preview/mixkit-restaurant-crowd-talking-ambience-443.mp3' },
    { id: 'fire', name: 'Şömine', icon: Flame, url: 'https://assets.mixkit.co/sfx/preview/mixkit-camp-fire-crackling-1056.mp3' },
    { id: 'wind', name: 'Rüzgar', icon: Wind, url: 'https://assets.mixkit.co/sfx/preview/mixkit-wind-blowing-sfx-1267.mp3' }
];

const ZenMode: React.FC = () => {
    // Timer State
    const [timeLeft, setTimeLeft] = useState(25 * 60);
    const [isActive, setIsActive] = useState(false);
    const [mode, setMode] = useState<'focus' | 'short' | 'long'>('focus');
    
    // Sound State
    const [activeSoundId, setActiveSoundId] = useState<string | null>(null);
    const [volume, setVolume] = useState(0.5);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    // Fullscreen
    const [isFullscreen, setIsFullscreen] = useState(false);

    // Optimized Timer Logic: Removed timeLeft dependency to prevent re-creating interval every second
    useEffect(() => {
        let interval: any = null;
        if (isActive && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft((prev) => {
                    if (prev <= 1) {
                        setIsActive(false);
                        // Optional: Play alarm sound here
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isActive]); // Only re-run if active state changes

    const toggleTimer = () => setIsActive(!isActive);
    
    const resetTimer = () => {
        setIsActive(false);
        if (mode === 'focus') setTimeLeft(25 * 60);
        if (mode === 'short') setTimeLeft(5 * 60);
        if (mode === 'long') setTimeLeft(15 * 60);
    };

    const changeMode = (newMode: 'focus' | 'short' | 'long') => {
        setMode(newMode);
        setIsActive(false);
        if (newMode === 'focus') setTimeLeft(25 * 60);
        if (newMode === 'short') setTimeLeft(5 * 60);
        if (newMode === 'long') setTimeLeft(15 * 60);
    };

    const toggleSound = async (id: string, url: string) => {
        try {
            if (activeSoundId === id) {
                // Stop current sound
                if (audioRef.current) {
                    audioRef.current.pause();
                    audioRef.current = null;
                }
                setActiveSoundId(null);
            } else {
                // Play new sound
                if (audioRef.current) {
                    audioRef.current.pause();
                }
                
                const audio = new Audio();
                audio.src = url;
                audio.loop = true;
                
                // iOS Safari: volume property is read-only. Setting it might cause errors or be ignored.
                try {
                    audio.volume = volume;
                } catch (volErr) {
                    console.warn("Volume setting not supported on this device");
                }
                
                // Handle Promise for modern browsers (Autoplay policy)
                const playPromise = audio.play();
                
                if (playPromise !== undefined) {
                    playPromise.then(() => {
                        audioRef.current = audio;
                        setActiveSoundId(id);
                    }).catch(error => {
                        console.error("Audio playback failed:", error);
                        setActiveSoundId(null);
                        // User interaction requirement might have blocked it
                    });
                } else {
                    audioRef.current = audio;
                    setActiveSoundId(id);
                }
            }
        } catch (e) {
            console.error("Sound toggle error:", e);
            setActiveSoundId(null);
        }
    };

    const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = parseFloat(e.target.value);
        setVolume(val);
        if (audioRef.current) {
            try {
                audioRef.current.volume = val;
            } catch (e) {
                // Ignore volume errors on mobile
            }
        }
    };

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    const toggleFullscreen = () => {
        const elem = document.documentElement as any;
        if (!document.fullscreenElement && !elem.webkitFullscreenElement) {
            if (elem.requestFullscreen) {
                elem.requestFullscreen().catch((err: any) => console.log(err));
            } else if (elem.webkitRequestFullscreen) { /* Safari */
                elem.webkitRequestFullscreen();
            }
            setIsFullscreen(true);
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            } else if ((document as any).webkitExitFullscreen) { /* Safari */
                (document as any).webkitExitFullscreen();
            }
            setIsFullscreen(false);
        }
    };

    return (
        <Layout title="ZEN ODAK MODU" noScroll>
            <div className={`h-full flex flex-col items-center justify-center relative overflow-hidden transition-colors duration-1000 ${isActive ? 'bg-slate-950' : 'bg-slate-900'}`}>
                
                {/* Background Animation - Optimized for performance */}
                <div className="absolute inset-0 pointer-events-none">
                    <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] md:w-[600px] h-[300px] md:h-[600px] bg-blue-500/10 rounded-full blur-[80px] transition-all duration-[4000ms] ${isActive ? 'scale-110 opacity-30' : 'scale-90 opacity-10'}`}></div>
                    {activeSoundId === 'rain' && <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/diagmonds-light.png')] opacity-5 animate-pulse"></div>}
                </div>

                <div className="relative z-10 w-full max-w-md p-6 flex flex-col items-center">
                    
                    {/* Controls */}
                    <div className="flex gap-2 mb-8 bg-white/5 p-1.5 rounded-2xl backdrop-blur-md border border-white/5">
                        <button onClick={() => changeMode('focus')} className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${mode === 'focus' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>Odak (25)</button>
                        <button onClick={() => changeMode('short')} className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${mode === 'short' ? 'bg-green-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>Kısa (5)</button>
                        <button onClick={() => changeMode('long')} className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${mode === 'long' ? 'bg-purple-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>Uzun (15)</button>
                    </div>

                    {/* Timer Display */}
                    <div className="relative mb-10 group select-none">
                        <div className={`text-[6rem] md:text-[8rem] font-black leading-none tabular-nums tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white to-slate-500`}>
                            {formatTime(timeLeft)}
                        </div>
                        {isActive && (
                            <div className="absolute -inset-4 border-4 border-blue-500/20 rounded-full animate-ping opacity-10 pointer-events-none"></div>
                        )}
                    </div>

                    {/* Main Actions */}
                    <div className="flex items-center gap-6 mb-12">
                        <button onClick={resetTimer} className="p-4 rounded-full bg-white/5 text-slate-400 hover:bg-white/10 transition-all backdrop-blur-sm hover:text-white">
                            <RotateCcw size={24} />
                        </button>
                        <button 
                            onClick={toggleTimer}
                            className={`p-8 rounded-[2.5rem] transition-all shadow-2xl flex items-center justify-center ${isActive ? 'bg-slate-800 text-red-400 border border-slate-700 hover:bg-slate-700' : 'bg-blue-600 text-white hover:bg-blue-500 hover:scale-105 shadow-blue-900/50'}`}
                        >
                            {isActive ? <Pause size={40} fill="currentColor" /> : <Play size={40} fill="currentColor" className="ml-1" />}
                        </button>
                        <button onClick={toggleFullscreen} className="p-4 rounded-full bg-white/5 text-slate-400 hover:bg-white/10 transition-all backdrop-blur-sm hover:text-white">
                            {isFullscreen ? <Minimize2 size={24} /> : <Maximize2 size={24} />}
                        </button>
                    </div>

                    {/* Sound Scapes */}
                    <div className="w-full bg-black/20 backdrop-blur-md rounded-3xl p-5 border border-white/5">
                        <div className="flex justify-between items-center mb-4 px-2">
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Ambiyans Sesleri</h3>
                            <div className="flex items-center gap-2 w-28">
                                {volume === 0 ? <VolumeX size={16} className="text-slate-500" /> : <Volume2 size={16} className="text-slate-300" />}
                                <input 
                                    type="range" 
                                    min="0" max="1" step="0.1" 
                                    value={volume} 
                                    onChange={handleVolumeChange} 
                                    className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500" 
                                />
                            </div>
                        </div>
                        
                        <div className="grid grid-cols-4 gap-3">
                            {AMBIENT_SOUNDS.map(sound => (
                                <button
                                    key={sound.id}
                                    onClick={() => toggleSound(sound.id, sound.url)}
                                    className={`flex flex-col items-center gap-2 p-3 rounded-2xl transition-all border ${
                                        activeSoundId === sound.id 
                                        ? 'bg-blue-500/20 border-blue-500/50 text-blue-200 shadow-[0_0_15px_rgba(59,130,246,0.3)]' 
                                        : 'bg-white/5 border-transparent text-slate-500 hover:bg-white/10 hover:text-slate-300'
                                    }`}
                                >
                                    <sound.icon size={20} />
                                    <span className="text-[9px] font-bold">{sound.name}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                </div>
            </div>
        </Layout>
    );
};

export default ZenMode;
