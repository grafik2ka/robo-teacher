
import React, { useEffect, useState } from 'react';

interface RobotFaceProps {
  state: 'idle' | 'listening' | 'thinking' | 'speaking';
  audioLevel: number; // 0 to 1
}

const RobotFace: React.FC<RobotFaceProps> = ({ state, audioLevel }) => {
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const [blink, setBlink] = useState(false);

  // Blinking Logic
  useEffect(() => {
      const blinkLoop = () => {
          const nextBlinkTime = Math.random() * 5000 + 2000;
          setTimeout(() => {
              setBlink(true);
              setTimeout(() => setBlink(false), 120);
              blinkLoop();
          }, nextBlinkTime);
      };
      blinkLoop();
  }, []);

  // Smooth Head Tracking
  useEffect(() => {
      const handleMove = (e: MouseEvent | TouchEvent) => {
          const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
          const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
          const { innerWidth, innerHeight } = window;
          setRotation({
              x: (clientX - innerWidth / 2) / (innerWidth / 2) * 12,
              y: -(clientY - innerHeight / 2) / (innerHeight / 2) * 8
          });
      };
      window.addEventListener('mousemove', handleMove);
      window.addEventListener('touchmove', handleMove);
      return () => {
          window.removeEventListener('mousemove', handleMove);
          window.removeEventListener('touchmove', handleMove);
      };
  }, []);

  // Theme Colors
  const colors = {
      listening: '#00ffff',
      thinking: '#a78bfa',
      speaking: '#22d3ee',
      idle: '#67e8f9'
  }[state];

  return (
    <div className="w-full h-full flex flex-col items-center justify-center relative perspective-1000 py-10 overflow-visible">
      <style>{`
        .ceramic-shell { 
            background: linear-gradient(135deg, #ffffff 0%, #f1f5f9 100%);
            box-shadow: inset 0 -4px 10px rgba(0,0,0,0.05), 0 20px 40px rgba(0,0,0,0.1);
        }
        .visor-glass {
            background: radial-gradient(circle at 50% 30%, #1e293b 0%, #020617 100%);
            box-shadow: inset 0 0 25px rgba(0,0,0,0.9);
        }
        .hover-float { animation: hover-float 4s ease-in-out infinite; }
        @keyframes hover-float { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-15px); } }
        
        .brain-float { animation: brain-float 3s ease-in-out infinite; }
        @keyframes brain-float { 0%, 100% { transform: translateY(0px) scale(1); } 50% { transform: translateY(-12px) scale(1.03); } }

        .head-bounce { animation: head-bounce 0.5s ease-in-out infinite; }
        @keyframes head-bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }

        /* AI HUD ANIMATIONS */
        .ring-rotate { animation: ring-spin 20s linear infinite; }
        .ring-rotate-reverse { animation: ring-spin 25s linear infinite reverse; }
        @keyframes ring-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

        .scan-line { 
            animation: visor-scan 4s linear infinite;
            background: linear-gradient(to bottom, transparent 0%, ${colors}33 50%, transparent 100%);
        }
        @keyframes visor-scan { 0% { top: -20%; } 100% { top: 120%; } }

        .ear-signal {
            animation: ear-pulse ${state === 'speaking' ? '0.4s' : state === 'thinking' ? '0.8s' : '2s'} ease-in-out infinite;
        }
        @keyframes ear-pulse { 0%, 100% { opacity: 0.3; transform: scaleY(1); } 50% { opacity: 1; transform: scaleY(1.2); } }

        .data-particle {
            position: absolute;
            background: ${colors};
            width: 2px;
            height: 2px;
            border-radius: 50%;
            animation: data-float 3s linear infinite;
        }
        @keyframes data-float {
            0% { transform: translateX(-20px) translateY(0); opacity: 0; }
            50% { opacity: 0.8; }
            100% { transform: translateX(120px) translateY(-10px); opacity: 0; }
        }

        .core-pulse {
            animation: core-glow ${state === 'thinking' ? '0.5s' : '2s'} ease-in-out infinite;
        }
        @keyframes core-glow { 0%, 100% { filter: blur(8px) brightness(1); } 50% { filter: blur(12px) brightness(1.5); } }

        .brain-glow {
            filter: drop-shadow(0 0 ${state === 'speaking' ? 20 + (audioLevel * 40) : 8}px ${colors});
            transition: filter 0.1s ease-out;
        }

        .synapse-node { animation: synapse-pulse 2s infinite ease-in-out; }
        @keyframes synapse-pulse { 0%, 100% { opacity: 0.3; r: 0.5; } 50% { opacity: 1; r: 1.2; } }
      `}</style>

      {/* --- BACKGROUND HUD RINGS --- */}
      <div className="absolute w-[450px] h-[450px] pointer-events-none opacity-20 transition-all duration-1000" style={{ transform: `scale(${state !== 'idle' ? 1.1 : 1})` }}>
          <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full ring-rotate">
              <circle cx="50" cy="50" r="45" fill="none" stroke={colors} strokeWidth="0.5" strokeDasharray="1 5" />
              <path d="M50 5 A45 45 0 0 1 95 50" fill="none" stroke={colors} strokeWidth="1.5" strokeLinecap="round" strokeDasharray="5 40" />
          </svg>
          <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full ring-rotate-reverse scale-125">
              <circle cx="50" cy="50" r="48" fill="none" stroke={colors} strokeWidth="0.3" strokeDasharray="2 10" />
              <path d="M5 50 A45 45 0 0 0 50 95" fill="none" stroke={colors} strokeWidth="1" strokeLinecap="round" strokeDasharray="10 50" />
          </svg>
      </div>

      <div className="relative flex flex-col items-center hover-float">
        
        {/* --- DETAILED DIGITAL BRAIN HOLOGRAM --- */}
        <div className="absolute -top-32 z-30 brain-float">
            <div className="relative w-24 h-24 flex items-center justify-center">
                {/* Enhanced Brain Glow Aura */}
                <div 
                    className="absolute inset-0 rounded-full blur-3xl opacity-40 transition-all duration-200"
                    style={{ 
                        backgroundColor: colors, 
                        transform: `scale(${state === 'speaking' ? 1.2 + audioLevel : 1})` 
                    }}
                ></div>
                
                {/* Detailed Brain Icon SVG */}
                <svg viewBox="0 0 40 40" className="w-full h-full brain-glow" fill="none" stroke={colors} strokeWidth="0.8" strokeLinecap="round" strokeLinejoin="round">
                    {/* Left Hemisphere Outer */}
                    <path d="M19 10 C15 10, 11 13, 11 18 C11 23, 13 25, 13 28 C13 32, 16 33, 19 33 L19 10" fill={state !== 'idle' ? `${colors}11` : 'none'} />
                    {/* Right Hemisphere Outer */}
                    <path d="M21 10 C25 10, 29 13, 29 18 C29 23, 27 25, 27 28 C27 32, 24 33, 21 33 L21 10" fill={state !== 'idle' ? `${colors}11` : 'none'} />
                    
                    {/* Neural Circuits - Left */}
                    <path d="M14 15 Q16 18, 19 18" strokeWidth="0.4" opacity="0.6" />
                    <path d="M12 21 Q15 22, 18 25" strokeWidth="0.4" opacity="0.6" />
                    <path d="M14 26 Q17 27, 19 30" strokeWidth="0.4" opacity="0.6" />
                    
                    {/* Neural Circuits - Right */}
                    <path d="M26 15 Q24 18, 21 18" strokeWidth="0.4" opacity="0.6" />
                    <path d="M28 21 Q25 22, 22 25" strokeWidth="0.4" opacity="0.6" />
                    <path d="M26 26 Q23 27, 21 30" strokeWidth="0.4" opacity="0.6" />

                    {/* Central Processing Core */}
                    <rect x="18.5" y="15" width="3" height="10" rx="1" strokeWidth="0.5" fill={`${colors}22`} />

                    {/* Active Synapse Nodes (Pulsing Circles) */}
                    {state !== 'idle' && (
                        <>
                            <circle cx="14" cy="15" r="0.8" fill={colors} className="synapse-node" style={{ animationDelay: '0s' }} />
                            <circle cx="12" cy="21" r="0.8" fill={colors} className="synapse-node" style={{ animationDelay: '0.4s' }} />
                            <circle cx="14" cy="26" r="0.8" fill={colors} className="synapse-node" style={{ animationDelay: '0.8s' }} />
                            
                            <circle cx="26" cy="15" r="0.8" fill={colors} className="synapse-node" style={{ animationDelay: '0.2s' }} />
                            <circle cx="28" cy="21" r="0.8" fill={colors} className="synapse-node" style={{ animationDelay: '0.6s' }} />
                            <circle cx="26" cy="26" r="0.8" fill={colors} className="synapse-node" style={{ animationDelay: '1.0s' }} />
                            
                            <circle cx="20" cy="20" r="1.5" fill={colors} className="animate-pulse" />
                        </>
                    )}
                    
                    {/* Top Connectivity */}
                    <path d="M20 10 L20 8" strokeWidth="1" opacity="0.8" />
                </svg>

                {/* Enhanced Light Beam Down to Head */}
                <div 
                    className="absolute top-full left-1/2 -translate-x-1/2 w-px h-12 transition-all duration-500"
                    style={{ 
                        background: `linear-gradient(to bottom, ${colors}, transparent)`,
                        opacity: state !== 'idle' ? 0.6 : 0.2,
                        boxShadow: state !== 'idle' ? `0 0 10px ${colors}` : 'none'
                    }}
                ></div>
            </div>
        </div>

        {/* --- ROBOT HEAD --- */}
        <div 
            className="relative w-64 h-44 md:w-72 md:h-48 z-20 transition-transform duration-300 ease-out"
            style={{ transform: `rotateY(${rotation.x}deg) rotateX(${rotation.y}deg)` }}
        >
            {/* Side Antennas (Ears) - Straightened and Flush */}
            <div className="absolute top-12 -left-6 w-8 h-20 bg-white rounded-l-full border-r-2 border-slate-100 shadow-md transition-colors duration-500 overflow-hidden">
                <div 
                    className="absolute top-4 left-1.5 w-1.5 h-12 rounded-full ear-signal" 
                    style={{ backgroundColor: colors, boxShadow: `0 0 10px ${colors}` }}
                ></div>
            </div>
            <div className="absolute top-12 -right-6 w-8 h-20 bg-white rounded-r-full border-l-2 border-slate-100 shadow-md transition-colors duration-500 overflow-hidden">
                <div 
                    className="absolute top-4 right-1.5 w-1.5 h-12 rounded-full ear-signal" 
                    style={{ backgroundColor: colors, boxShadow: `0 0 10px ${colors}` }}
                ></div>
            </div>

            {/* Main Head Shell */}
            <div className="absolute inset-0 ceramic-shell rounded-[4rem] md:rounded-[5rem] border-[3px] border-white flex items-center justify-center overflow-hidden">
                
                {/* Visor Area */}
                <div className="w-[88%] h-[75%] visor-glass rounded-[3rem] relative flex flex-col items-center justify-center group overflow-hidden">
                    
                    <div className="absolute top-2 inset-x-8 h-8 bg-white/10 rounded-full blur-[1px] z-10"></div>
                    <div className="absolute inset-x-0 h-1/4 scan-line z-0 opacity-30"></div>
                    
                    {/* Data Stream Particles */}
                    {state !== 'idle' && [...Array(8)].map((_, i) => (
                        <div 
                            key={i} 
                            className="data-particle" 
                            style={{ 
                                top: `${20 + Math.random() * 60}%`, 
                                left: `${Math.random() * 20}%`,
                                animationDelay: `${Math.random() * 2}s` 
                            }}
                        ></div>
                    ))}

                    {/* Eyes */}
                    <div className={`flex gap-10 md:gap-14 transition-all duration-500 z-20 ${state === 'speaking' ? 'head-bounce' : ''}`}>
                        {[0, 1].map((i) => (
                            <div key={i} className="relative">
                                <div className="absolute inset-0 blur-xl opacity-40 transition-colors duration-500" style={{ backgroundColor: colors }}></div>
                                <div 
                                    className={`relative transition-all duration-300 ${blink ? 'h-0.5 scale-x-125' : 'h-10 w-8 md:h-12 md:w-10'} rounded-full shadow-[0_0_20px_currentColor] ${state === 'thinking' ? 'h-2 w-10 opacity-60' : ''}`}
                                    style={{ 
                                        backgroundColor: colors, 
                                        color: colors,
                                        transform: state === 'speaking' ? `scale(${0.95 + audioLevel * 0.3})` : 'scale(1)'
                                    }}
                                >
                                    {!blink && state !== 'thinking' && (
                                        <div className="absolute top-2 left-2 w-2 h-2 bg-white/60 rounded-full"></div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>

        {/* --- ROBOT NECK --- */}
        <div className="w-12 h-6 bg-slate-200 -mt-2 z-10 rounded-full shadow-inner border-x border-slate-300"></div>

        {/* --- ROBOT TORSO --- */}
        <div className="relative w-48 h-32 -mt-1 z-0">
            <div className="absolute top-0 -left-4 w-12 h-16 ceramic-shell rounded-full transform -rotate-12"></div>
            <div className="absolute top-0 -right-4 w-12 h-16 ceramic-shell rounded-full transform rotate-12"></div>
            
            <div className="w-full h-full ceramic-shell rounded-t-3xl rounded-b-[4rem] flex flex-col items-center p-4 border-t-2 border-white overflow-hidden">
                {/* Core Reactor */}
                <div className="w-10 h-10 rounded-full bg-slate-900 border-2 border-slate-100 shadow-inner flex items-center justify-center relative">
                    <div 
                        className={`absolute inset-0 rounded-full core-pulse opacity-40`}
                        style={{ backgroundColor: colors }}
                    ></div>
                    <div 
                        className={`w-4 h-4 rounded-full transition-all duration-1000 z-10 ${state !== 'idle' ? 'animate-pulse' : ''}`}
                        style={{ backgroundColor: colors, boxShadow: `0 0 12px ${colors}` }}
                    ></div>
                </div>
                <div className="mt-4 w-20 h-1 bg-slate-100 rounded-full"></div>
                <div className="mt-1 w-12 h-1 bg-slate-100 rounded-full opacity-50"></div>
            </div>
            
            <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-20 h-12 bg-slate-800 rounded-b-3xl rounded-t-lg shadow-xl flex items-center justify-center">
                <div 
                    className="w-12 h-2 rounded-full blur-[2px] animate-pulse transition-colors duration-500 shadow-[0_0_15px_currentColor]" 
                    style={{ backgroundColor: colors, color: colors }}
                ></div>
            </div>
        </div>

      </div>

      {/* Reactive Ground Shadow/Light */}
      <div 
        className="w-56 h-12 blur-3xl rounded-[50%] mt-12 animate-pulse transition-colors duration-500 opacity-20"
        style={{ backgroundColor: colors }}
      ></div>
    </div>
  );
};

export default RobotFace;
