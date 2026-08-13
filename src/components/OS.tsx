import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'motion/react';
import { AboutApp, ProjectsApp, ContactApp, TerminalApp } from './Apps';
import { AiApp } from './AdvancedApps';
import { X, Minus, Maximize2, User, FolderArchive, Radio, ShieldAlert, Fingerprint, Crosshair, Activity, Cpu, Target, Music, Volume2, VolumeX, Terminal } from 'lucide-react';
import { audioEngine } from '../audio';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { MascotGuide } from './MascotGuide';

function BootSequence({ onComplete, onStartAudio }: { onComplete: () => void, onStartAudio: () => void }) {
  const [text, setText] = useState("");
  const [hasStarted, setHasStarted] = useState(false);
  const fullText = "INITIALIZING STARK KERNEL v9.0...\nBYPASSING MAINFRAME FIREWALLS...\nACCESSING PRANAV_CYBO_PROFILE...\nPROTOCOL ENGAGED.";
  
  useEffect(() => {
    if (!hasStarted) return;
    let i = 0;
    const interval = setInterval(() => {
      setText(fullText.slice(0, i));
      if (i > 0 && i <= fullText.length && fullText[i-1] !== ' ') {
         audioEngine.playBlip('type');
      }
      i++;
      if (i > fullText.length) {
        clearInterval(interval);
        setTimeout(onComplete, 1200);
      }
    }, 40);
    return () => clearInterval(interval);
  }, [onComplete, hasStarted]);

  if (!hasStarted) {
    return (
      <div className="absolute inset-0 z-[100] bg-[#020101] flex flex-col items-center justify-center font-mono text-[#00f0ff] p-8 scanline">
        <Fingerprint className="w-24 h-24 text-[#ff003c] animate-pulse drop-shadow-[0_0_20px_rgba(255,0,60,0.8)] mb-8" />
        <button 
          onClick={() => {
            onStartAudio();
            audioEngine.playBlip('click');
            setHasStarted(true);
          }}
          className="px-8 py-4 border-2 border-[#00f0ff] bg-[#00f0ff]/10 hover:bg-[#00f0ff] hover:text-black font-bold tracking-[0.3em] transition-all shadow-[0_0_20px_rgba(0,240,255,0.4)] uppercase"
        >
          Initiate System Link
        </button>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 z-[100] bg-[#020101] flex items-center justify-center font-mono text-[#00f0ff] p-8 scanline">
       <div className="max-w-md w-full">
         <div className="relative w-20 h-20 mx-auto mb-8">
           <Fingerprint className="absolute inset-0 w-full h-full text-[#ff003c] animate-pulse drop-shadow-[0_0_20px_rgba(255,0,60,0.8)]" />
           <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#00f0ff]/50 to-transparent h-2 w-full animate-[scan_2s_linear_infinite]" />
         </div>
         <pre className="whitespace-pre-wrap text-sm md:text-base leading-loose min-h-[120px]">{text}</pre>
         <div className="w-full h-1 bg-[#00f0ff]/20 mt-8 overflow-hidden rounded-full relative">
           <motion.div initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 2.5, ease: "easeInOut" }} className="h-full bg-[#ff003c] shadow-[0_0_10px_rgba(255,0,60,1)]" />
         </div>
       </div>
    </div>
  );
}

function Particles() {
  const [particles, setParticles] = useState<{ id: number, left: string, animationDuration: string, delay: string }[]>([]);
  
  useEffect(() => {
    const p = [];
    for (let i = 0; i < 40; i++) {
      p.push({
        id: i,
        left: `${Math.random() * 100}%`,
        animationDuration: `${10 + Math.random() * 20}s`,
        delay: `${Math.random() * 5}s`
      });
    }
    setParticles(p);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 mix-blend-screen">
      {particles.map(p => (
        <div 
          key={p.id}
          className="absolute bottom-[-10px] w-1 h-1 bg-[#00f0ff] rounded-full opacity-0 shadow-[0_0_8px_#00f0ff]"
          style={{
            left: p.left,
            animation: `floatUp ${p.animationDuration} ${p.delay} linear infinite`
          }}
        />
      ))}
      <style>{`
        @keyframes floatUp {
          0% { transform: translateY(0); opacity: 0; }
          10% { opacity: 0.8; }
          90% { opacity: 0.8; }
          100% { transform: translateY(-100vh); opacity: 0; }
        }
        @keyframes flash {
          0% { opacity: 0; }
          10% { opacity: 1; }
          100% { opacity: 0; }
        }
        @keyframes glitchTitle {
          0%, 100% { transform: translate(0); opacity: 0; }
          20% { transform: translate(-2px, 1px); opacity: 0.5; }
          40% { transform: translate(2px, -1px); opacity: 0.8; }
          60% { transform: translate(-1px, 2px); opacity: 0.3; }
          80% { transform: translate(1px, -2px); opacity: 0.9; }
        }
      `}</style>
    </div>
  );
}

function Desktop() {
  useEffect(() => {
    const logVisit = async () => {
      try {
        const lastVisit = localStorage.getItem('last_visit');
        const now = Date.now();
        if (!lastVisit || now - parseInt(lastVisit) > 1000 * 60 * 60) {
          await addDoc(collection(db, 'site_visits'), { timestamp: serverTimestamp(), userAgent: navigator.userAgent });
          localStorage.setItem('last_visit', now.toString());
        }
      } catch (e) {}
    };
    logVisit();
  }, []);

  const [windows, setWindows] = useState([
    { id: 'about', title: 'WHOAMI_PRANAV.dat', isOpen: false, isMinimized: false, isMaximized: false, zIndex: 1, icon: User },
    { id: 'projects', title: 'CYBO_PROJECTS.exe', isOpen: false, isMinimized: false, isMaximized: false, zIndex: 2, icon: FolderArchive },
    { id: 'contact', title: 'COMM_LINK.sys', isOpen: false, isMinimized: false, isMaximized: false, zIndex: 3, icon: Radio },
    { id: 'ai', title: 'STARK_MAINFRAME.exe', isOpen: false, isMinimized: false, isMaximized: false, zIndex: 4, icon: ShieldAlert },
    { id: 'terminal', title: 'ROOT_SHELL.exe', isOpen: false, isMinimized: false, isMaximized: false, zIndex: 6, icon: Terminal },
    { id: 'easteregg', title: 'CLASSIFIED_FILE.dat', isOpen: false, isMinimized: false, isMaximized: false, zIndex: 7, icon: Crosshair }
  ]);
  const [activeZ, setActiveZ] = useState(10);
  const desktopRef = useRef<HTMLDivElement>(null);
  const [time, setTime] = useState(new Date().toLocaleTimeString());
  const [audioPlaying, setAudioPlaying] = useState(true);
  const [konamiActivated, setKonamiActivated] = useState(false);

  // Parallax tracking
  const mouseX = useMotionValue(typeof window !== 'undefined' ? window.innerWidth / 2 : 0);
  const mouseY = useMotionValue(typeof window !== 'undefined' ? window.innerHeight / 2 : 0);
  const bgX = useTransform(mouseX, [0, typeof window !== 'undefined' ? window.innerWidth : 1000], [20, -20]);
  const bgY = useTransform(mouseY, [0, typeof window !== 'undefined' ? window.innerHeight : 1000], [20, -20]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY]);

  // Konami Code
  useEffect(() => {
    const konamiCode = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    let konamiIndex = 0;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === konamiCode[konamiIndex]) {
        konamiIndex++;
        if (konamiIndex === konamiCode.length) {
          setKonamiActivated(true);
          audioEngine.playBlip('easteregg');
          openWindow('easteregg');
          konamiIndex = 0;
        }
      } else {
        konamiIndex = 0;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setTime(new Date().toLocaleTimeString()), 1000);
    return () => clearInterval(t);
  }, []);

  const toggleAudio = () => {
    audioEngine.playBlip('click');
    if (audioPlaying) {
      audioEngine.fadeOut();
    } else {
      audioEngine.init();
      audioEngine.fadeIn();
    }
    setAudioPlaying(!audioPlaying);
  };

  const openWindow = (id: string) => {
    audioEngine.playBlip('open');
    setActiveZ(prev => prev + 1);
    setWindows(prev => prev.map(w => 
      w.id === id ? { ...w, isOpen: true, isMinimized: false, zIndex: activeZ + 1 } : w
    ));
  };

  const closeWindow = (id: string) => {
    audioEngine.playBlip('close');
    setWindows(prev => prev.map(w => 
      w.id === id ? { ...w, isOpen: false, isMinimized: false } : w
    ));
  };
  
  const minimizeWindow = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    audioEngine.playBlip('close');
    setWindows(prev => prev.map(w => 
      w.id === id ? { ...w, isMinimized: true } : w
    ));
  };

  const maximizeWindow = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    audioEngine.playBlip('open');
    setWindows(prev => prev.map(w => 
      w.id === id ? { ...w, isMaximized: !w.isMaximized, isMinimized: false, zIndex: activeZ + 1 } : w
    ));
  };

  const focusWindow = (id: string) => {
    setActiveZ(prev => prev + 1);
    setWindows(prev => prev.map(w => 
      w.id === id ? { ...w, zIndex: activeZ + 1, isMinimized: false } : w
    ));
  };

  return (
    <div ref={desktopRef} className="relative w-full h-screen bg-hud overflow-hidden text-[#00f0ff] font-mono selection:bg-[#ff003c]/30">
      
      {/* Central Background Graphic */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center opacity-[0.07] pointer-events-none">
         <div className="w-[300px] md:w-[600px] h-[300px] md:h-[600px] rounded-full border-[2px] border-[#ff003c] animate-[spin_60s_linear_infinite]" />
         <div className="absolute w-[280px] md:w-[560px] h-[280px] md:h-[560px] rounded-full border-2 border-dashed border-[#00f0ff] animate-[spin_40s_linear_infinite_reverse]" />
         <div className="absolute w-[150px] md:w-[300px] h-[150px] md:h-[300px] border-4 border-[#ff003c] rotate-45" />
         <ShieldAlert className="absolute w-24 h-24 md:w-48 md:h-48 text-[#00f0ff]" />
      </div>

      {/* Main Desktop Layout with Animated Background */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden flex items-center justify-center">
        {/* Animated Grid */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,240,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(0,240,255,0.05)_1px,transparent_1px)] bg-[size:50px_50px] [transform:perspective(500px)_rotateX(60deg)_translateY(-100px)_translateZ(-200px)] animate-[grid-move_20s_linear_infinite]" />
        
        {/* Glowing Orbs */}
        <motion.div 
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#00f0ff]/20 rounded-full blur-[120px]" 
        />
        <motion.div 
          animate={{ scale: [1, 1.5, 1], opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-[#ff003c]/20 rounded-full blur-[150px]" 
        />

        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center relative z-10"
        >
          <div className="relative inline-block">
            <h1 className="text-4xl sm:text-5xl md:text-7xl font-black tracking-[0.3em] mb-4 text-transparent bg-clip-text bg-gradient-to-r from-[#00f0ff] via-white to-[#ff003c] uppercase drop-shadow-[0_0_20px_rgba(0,240,255,0.8)]">
              PRANAV PRAJAPATI
            </h1>
            <div className="absolute -inset-4 bg-[#00f0ff] blur-[100px] opacity-20 -z-10" />
          </div>
          <div className="text-xs sm:text-sm md:text-lg tracking-widest text-[#00f0ff]/90 flex items-center justify-center gap-2 sm:gap-4 font-bold bg-black/40 py-2 px-6 rounded-full border border-[#00f0ff]/30 backdrop-blur-md">
            <Fingerprint className="w-4 h-4 sm:w-5 sm:h-5 text-[#ff003c] animate-pulse" />
            INFORMATION TECHNOLOGY UNDERGRADUATE
            <Fingerprint className="w-4 h-4 sm:w-5 sm:h-5 text-[#ff003c] animate-pulse" />
          </div>
        </motion.div>
      </div>

      <div className="absolute top-16 md:top-24 left-1/2 -translate-x-1/2 z-40">
         <div className="flex flex-col items-center">
            {/* Kept wrapper for visual consistency if needed, but removing button */}
         </div>
      </div>

      {/* Decorative Side HUDs (Desktop Only) */}
      <div className="pointer-events-none absolute left-6 top-6 bottom-32 w-48 hidden lg:flex flex-col justify-between opacity-60">
        <div>
           <div className="border-b-2 border-[#ff003c] pb-1 mb-3 font-bold tracking-widest text-[#ff003c] flex items-center gap-2">
             <Activity className="w-4 h-4" /> SYS.DIAGNOSTICS
           </div>
           <div className="space-y-4 text-xs">
              <div>
                <div className="flex justify-between mb-1"><span>CORE_TEMP</span><span>OPTIMAL</span></div>
                <div className="w-full h-1.5 bg-[#00f0ff]/20 clip-angled"><div className="w-[98%] h-full bg-[#00f0ff]"></div></div>
              </div>
              <div>
                <div className="flex justify-between mb-1 text-[#ff003c]"><span>WEB_FLUID</span><span>84%</span></div>
                <div className="w-full h-1.5 bg-[#ff003c]/20 clip-angled"><div className="w-[84%] h-full bg-[#ff003c] animate-pulse"></div></div>
              </div>
              <div>
                <div className="flex justify-between mb-1"><span>REPULSOR_PWR</span><span>100%</span></div>
                <div className="w-full h-1.5 bg-[#00f0ff]/20 clip-angled"><div className="w-[100%] h-full bg-[#00f0ff]"></div></div>
              </div>
           </div>
        </div>
        <div className="flex flex-col items-center opacity-50">
           <Target className="w-16 h-16 animate-[spin_10s_linear_infinite]" />
           <div className="mt-2 text-[10px] tracking-widest text-center">AUTO_TARGETING<br/><span className="text-[#ff003c]">ENGAGED</span></div>
        </div>
      </div>

      <div className="pointer-events-none absolute right-6 top-6 bottom-32 w-48 hidden lg:flex flex-col justify-between items-end opacity-60 text-right">
        <div>
          <p className="animate-pulse mb-1 text-[#ff003c] font-bold">CYBODEXX LABS</p>
          <p className="text-xs">CYBO-OS v9.4.1</p>
          <p className="text-xs text-[#00f0ff]/70 mt-1">{time}</p>
        </div>
        <div>
           <div className="border-b-2 border-[#00f0ff] pb-1 mb-3 font-bold tracking-widest flex items-center justify-end gap-2">
             NETWORK_LINK <Cpu className="w-4 h-4" />
           </div>
           <div className="text-[10px] space-y-1 text-[#00f0ff]/70 font-mono">
             <p>PING: 12ms</p>
             <p>UPLINK: SECURE</p>
             <p>HOST: PRANAV_LOCAL</p>
             <div className="mt-2 w-full flex gap-1 justify-end">
               {[...Array(10)].map((_, i) => (
                 <div key={i} className="w-1.5 h-6 bg-[#00f0ff]/20">
                   <motion.div 
                     animate={{ height: ['20%', '100%', '40%'] }} 
                     transition={{ repeat: Infinity, duration: Math.random() * 2 + 0.5, ease: "linear" }}
                     className="w-full bg-[#00f0ff]" 
                   />
                 </div>
               ))}
             </div>
           </div>
        </div>
      </div>

      {/* Center Floating Dock */}
      <div className="absolute bottom-6 md:bottom-12 left-1/2 -translate-x-1/2 z-50">
        <div className="relative flex items-center gap-2 md:gap-4 p-2 md:p-3 bg-[#020101]/80 backdrop-blur-2xl border-t border-b border-[#00f0ff]/40 clip-angled shadow-[0_0_30px_rgba(0,240,255,0.15)] overflow-x-auto max-w-[95vw] hide-scrollbar">
          
          {/* Decorative ends */}
          <div className="absolute left-0 top-0 bottom-0 w-2 bg-[#ff003c] opacity-80" />
          <div className="absolute right-0 top-0 bottom-0 w-2 bg-[#00f0ff] opacity-80" />

          {windows.filter(w => w.id !== 'easteregg').map((w, i) => {
            const Icon = w.icon;
            return (
              <motion.button 
                key={w.id} 
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1, type: "spring" }}
                onClick={() => {
                  if (!w.isOpen) openWindow(w.id);
                  else if (w.isMinimized) {
                    setWindows(prev => prev.map(p => p.id === w.id ? { ...p, isMinimized: false, zIndex: activeZ + 1 } : p));
                    setActiveZ(z => z + 1);
                    audioEngine.playBlip('open');
                  }
                  else focusWindow(w.id);
                }}
                onMouseEnter={() => audioEngine.playBlip('click')}
                className={`group relative flex flex-col items-center justify-center w-12 md:w-16 h-12 md:h-16 active:scale-95 transition-transform shrink-0 ${w.isOpen && !w.isMinimized ? 'border-b-2 border-[#00f0ff] bg-[#00f0ff]/10' : ''}`}
              >
                <div className="absolute inset-0 bg-[#00f0ff]/10 clip-angled opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="absolute inset-0 border border-[#00f0ff]/30 clip-angled opacity-0 group-hover:opacity-100 transition-opacity shadow-[0_0_10px_rgba(0,240,255,0)] group-hover:shadow-[0_0_20px_rgba(0,240,255,0.4)]" />
                <Icon className={`w-5 h-5 md:w-7 md:h-7 transition-colors relative z-10 ${w.isOpen ? 'text-[#00f0ff]' : 'text-white/50 group-hover:text-[#00f0ff]'}`} />
                
                {/* Tooltip */}
                <div className="absolute -top-10 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity bg-black/90 border border-[#00f0ff]/50 text-[#00f0ff] text-[10px] md:text-xs px-2 py-1 clip-angled pointer-events-none z-50">
                  {w.title}
                </div>
                {w.isOpen && <div className="absolute bottom-1 w-1 h-1 bg-[#00f0ff] rounded-full shadow-[0_0_5px_#00f0ff]" />}
              </motion.button>
            );
          })}

          <div className="w-px h-8 bg-[#00f0ff]/30 mx-1 md:mx-2" />

          <motion.button 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, type: "spring" }}
            onClick={toggleAudio}
            onMouseEnter={() => audioEngine.playBlip('click')}
            className={`group relative flex flex-col items-center justify-center w-12 md:w-16 h-12 md:h-16 active:scale-95 transition-transform shrink-0 ${audioPlaying ? 'border-b-2 border-[#ff003c] bg-[#ff003c]/10' : ''}`}
          >
            <div className="absolute inset-0 bg-[#00f0ff]/10 clip-angled opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="absolute inset-0 border border-[#00f0ff]/30 clip-angled opacity-0 group-hover:opacity-100 transition-opacity" />
            {audioPlaying ? (
              <Volume2 className="w-5 h-5 md:w-7 md:h-7 text-[#ff003c] animate-pulse relative z-10" />
            ) : (
              <VolumeX className="w-5 h-5 md:w-7 md:h-7 text-white/50 group-hover:text-[#00f0ff] transition-colors relative z-10" />
            )}
            
            <div className="absolute -top-10 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity bg-black/90 border border-[#00f0ff]/50 text-[#00f0ff] text-[10px] md:text-xs px-2 py-1 clip-angled pointer-events-none z-50">
              AUDIO_SYSTEM.sys
            </div>
          </motion.button>

        </div>
      </div>

      {/* Taskbar (for minimized windows) */}
      {windows.some(w => w.isMinimized) && (
        <div className="absolute bottom-28 md:bottom-36 left-1/2 -translate-x-1/2 z-50 flex gap-2 p-1 bg-[#020101]/80 border border-[#ff003c]/30 backdrop-blur-md rounded-full shadow-[0_0_20px_rgba(255,0,60,0.1)]">
           {windows.filter(w => w.isMinimized).map(w => (
             <button 
               key={`taskbar-${w.id}`}
               onClick={() => {
                 audioEngine.playBlip('open');
                 setWindows(prev => prev.map(p => p.id === w.id ? { ...p, isMinimized: false, zIndex: activeZ + 1 } : p));
                 setActiveZ(z => z + 1);
               }}
               className="flex items-center gap-2 px-3 py-2 min-h-[44px] rounded-full hover:bg-[#ff003c]/20 text-[#ff003c]/70 hover:text-[#ff003c] transition-all text-xs tracking-widest border border-transparent hover:border-[#ff003c]/50"
             >
               <w.icon className="w-3 h-3" />
               <span className="hidden md:inline">{w.title}</span>
             </button>
           ))}
        </div>
      )}

      {/* Windows */}
      <AnimatePresence>
        {windows.filter(w => w.isOpen && !w.isMinimized).map(w => (
          <motion.div
            key={w.id}
            drag={!w.isMaximized}
            dragConstraints={desktopRef}
            dragMomentum={false}
            onPointerDown={() => focusWindow(w.id)}
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ 
              opacity: 1, 
              scale: 1, 
              y: 0,
              width: w.isMaximized ? '100vw' : undefined,
              height: w.isMaximized ? '100dvh' : undefined,
              left: w.isMaximized ? 0 : undefined,
              top: w.isMaximized ? 0 : undefined,
              x: w.isMaximized ? 0 : undefined
            }}
            exit={{ opacity: 0, scale: 0.95, filter: 'blur(10px)' }}
            transition={{ duration: 0.2, type: 'spring', stiffness: 300, damping: 25 }}
            style={{ zIndex: w.zIndex }}
            className={`absolute bg-[#020101]/95 backdrop-blur-3xl border border-[#00f0ff]/40 flex flex-col shadow-[0_0_50px_rgba(0,240,255,0.15)] overflow-hidden transition-shadow active:shadow-[0_20px_80px_rgba(0,240,255,0.3)] ${w.isMaximized ? 'rounded-none' : 'clip-angled top-2 md:top-20 left-2 md:left-1/4 w-[calc(100%-16px)] md:w-[700px] lg:w-[800px] h-[calc(100dvh-120px)] md:h-[65vh]'}`}
          >
            {/* Window Header */}
            <div className="h-12 bg-[linear-gradient(90deg,rgba(0,240,255,0.2)_0%,transparent_50%,rgba(255,0,60,0.1)_100%)] border-b border-[#00f0ff]/50 flex items-center justify-between px-2 md:px-4 cursor-grab active:cursor-grabbing">
              <div className="flex items-center gap-3 pl-2">
                <w.icon className="w-5 h-5 text-[#00f0ff]" />
                <span className="text-xs md:text-sm font-bold tracking-widest text-[#00f0ff] drop-shadow-[0_0_5px_rgba(0,240,255,0.8)] relative group">
                  {w.title}
                  {activeZ === w.zIndex && <span className="absolute inset-0 bg-[#ff003c] mix-blend-screen opacity-0 animate-[glitch_2s_infinite]" />}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={(e) => minimizeWindow(w.id, e)} className="text-[#00f0ff]/50 hover:text-[#00f0ff] transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center rounded"><Minus className="w-5 h-5" /></button>
                <button onClick={(e) => maximizeWindow(w.id, e)} className="text-[#00f0ff]/50 hover:text-[#00f0ff] transition-colors min-w-[44px] min-h-[44px] items-center justify-center rounded hidden sm:flex"><Maximize2 className="w-5 h-5" /></button>
                <button 
                  onClick={(e) => { e.stopPropagation(); closeWindow(w.id); }} 
                  className="text-[#ff003c]/70 hover:text-[#ff003c] bg-[#ff003c]/10 hover:bg-[#ff003c]/30 min-w-[44px] min-h-[44px] flex items-center justify-center rounded transition-colors border border-transparent hover:border-[#ff003c]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Window Content */}
            <div className="flex-1 overflow-hidden relative bg-[#020101]">
              {/* Scanline effect inside window */}
              <div className="pointer-events-none absolute inset-0 scanline z-50 mix-blend-overlay opacity-50" />
              
              {w.id === 'about' && <AboutApp />}
              {w.id === 'projects' && <ProjectsApp />}
              {w.id === 'contact' && <ContactApp />}
              {w.id === 'terminal' && <TerminalApp />}
              {w.id === 'ai' && <AiApp theme="dark" />}
              {w.id === 'easteregg' && (
                <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-[#ff003c]/5">
                  <Crosshair className="w-24 h-24 text-[#00f0ff] animate-[spin_2s_linear_infinite] mb-8" />
                  <h2 className="text-3xl text-white font-black tracking-[0.4em] mb-4 uppercase text-[#00f0ff] drop-shadow-[0_0_10px_#00f0ff]">TOP SECRET</h2>
                  <p className="text-lg tracking-widest text-white/80">KONAMI SEQUENCE ACCEPTED.</p>
                  <p className="text-xs text-[#ff003c] mt-4 tracking-widest border border-[#ff003c] p-2 bg-[#ff003c]/10">ACHIEVEMENT UNLOCKED: THE ARCHIVER</p>
                </div>
              )}
            </div>
            
            {/* Window Footer Accent */}
            <div className="h-1 bg-gradient-to-r from-[#00f0ff] via-transparent to-[#ff003c] opacity-50" />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export function OS() {
  const [booted, setBooted] = useState(false);
  
  return (
    <>
      {!booted ? <BootSequence onComplete={() => setBooted(true)} onStartAudio={() => { audioEngine.init(); audioEngine.fadeIn(); }} /> : <Desktop />}
    </>
  );
}
