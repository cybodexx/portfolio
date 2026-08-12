import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AboutApp, ProjectsApp, ContactApp } from './Apps';
import { X, Minus, Maximize2, User, FolderArchive, Radio, ShieldAlert, Fingerprint, Crosshair, Activity, Cpu, Target, Music, Volume2, VolumeX } from 'lucide-react';
import { audioEngine } from '../audio';

function BootSequence({ onComplete, onStartAudio }: { onComplete: () => void, onStartAudio: () => void }) {
  const [text, setText] = useState("");
  const [hasStarted, setHasStarted] = useState(false);
  const fullText = "INITIALIZING STARK KERNEL v9.0...\nBYPASSING MAINFRAME FIREWALLS...\nACCESSING PRANAV_CYBO_PROFILE...\nPROTOCOL ENGAGED.";
  
  useEffect(() => {
    if (!hasStarted) return;
    let i = 0;
    const interval = setInterval(() => {
      setText(fullText.slice(0, i));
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
      <div className="absolute inset-0 z-[100] bg-[#020101] flex flex-col items-center justify-center font-mono text-[#00f0ff] p-8">
        <Fingerprint className="w-24 h-24 text-[#ff003c] animate-pulse drop-shadow-[0_0_20px_rgba(255,0,60,0.8)] mb-8" />
        <button 
          onClick={() => {
            onStartAudio();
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
    <div className="absolute inset-0 z-[100] bg-[#020101] flex items-center justify-center font-mono text-[#00f0ff] p-8">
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

function Desktop() {
  const [windows, setWindows] = useState([
    { id: 'about', title: 'WHOAMI_PRANAV.dat', isOpen: false, zIndex: 1, icon: User },
    { id: 'projects', title: 'CYBO_PROJECTS.exe', isOpen: false, zIndex: 2, icon: FolderArchive },
    { id: 'contact', title: 'COMM_LINK.sys', isOpen: false, zIndex: 3, icon: Radio }
  ]);
  const [activeZ, setActiveZ] = useState(10);
  const desktopRef = useRef<HTMLDivElement>(null);
  const [time, setTime] = useState(new Date().toLocaleTimeString());
  const [audioPlaying, setAudioPlaying] = useState(true);

  useEffect(() => {
    const t = setInterval(() => setTime(new Date().toLocaleTimeString()), 1000);
    return () => clearInterval(t);
  }, []);

  const toggleAudio = () => {
    if (audioPlaying) {
      audioEngine.fadeOut();
    } else {
      audioEngine.init();
      audioEngine.fadeIn();
    }
    setAudioPlaying(!audioPlaying);
  };

  const openWindow = (id: string) => {
    setActiveZ(prev => prev + 1);
    setWindows(prev => prev.map(w => 
      w.id === id ? { ...w, isOpen: true, zIndex: activeZ + 1 } : w
    ));
  };

  const closeWindow = (id: string) => {
    setWindows(prev => prev.map(w => 
      w.id === id ? { ...w, isOpen: false } : w
    ));
  };

  const focusWindow = (id: string) => {
    setActiveZ(prev => prev + 1);
    setWindows(prev => prev.map(w => 
      w.id === id ? { ...w, zIndex: activeZ + 1 } : w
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
         <button 
           onClick={toggleAudio}
           className={`flex items-center gap-2 px-4 py-2 border backdrop-blur-md ${audioPlaying ? 'border-[#ff003c] text-[#ff003c] bg-[#ff003c]/10' : 'border-[#00f0ff]/50 text-[#00f0ff]/80 hover:bg-[#00f0ff]/10'} transition-all text-xs tracking-widest`}
         >
           <Music className="w-4 h-4" />
           {audioPlaying ? 'DISABLE AMBIENCE' : 'ENABLE AMBIENCE'}
           {audioPlaying ? <Volume2 className="w-4 h-4 ml-2 animate-pulse" /> : <VolumeX className="w-4 h-4 ml-2" />}
         </button>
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
        <div className="relative flex items-center gap-4 md:gap-8 p-3 md:p-4 bg-[#020101]/80 backdrop-blur-2xl border-t border-b border-[#00f0ff]/40 clip-angled shadow-[0_0_30px_rgba(0,240,255,0.15)]">
          
          {/* Decorative ends */}
          <div className="absolute left-0 top-0 bottom-0 w-2 bg-[#ff003c] opacity-80" />
          <div className="absolute right-0 top-0 bottom-0 w-2 bg-[#00f0ff] opacity-80" />

          {windows.map(w => {
            const Icon = w.icon;
            return (
              <button 
                key={w.id} 
                onClick={() => openWindow(w.id)}
                className="group relative flex flex-col items-center justify-center w-12 md:w-16 h-12 md:h-16 active:scale-95 transition-transform"
              >
                <div className="absolute inset-0 bg-[#00f0ff]/10 clip-angled group-hover:bg-[#ff003c]/20 transition-colors" />
                <div className="absolute inset-0 border border-[#00f0ff]/30 clip-angled group-hover:border-[#ff003c] transition-colors shadow-[0_0_10px_rgba(0,240,255,0)] group-hover:shadow-[0_0_20px_rgba(255,0,60,0.4)]" />
                <Icon className="w-5 h-5 md:w-7 md:h-7 text-[#00f0ff] group-hover:text-[#ff003c] transition-colors relative z-10" />
                
                {/* Tooltip */}
                <div className="absolute -top-10 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity bg-black/90 border border-[#ff003c]/50 text-[#ff003c] text-[10px] md:text-xs px-2 py-1 clip-angled pointer-events-none">
                  {w.title}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Windows */}
      <AnimatePresence>
        {windows.map(w => w.isOpen && (
          <motion.div
            key={w.id}
            drag
            dragConstraints={desktopRef}
            dragMomentum={false}
            onPointerDown={() => focusWindow(w.id)}
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, filter: 'blur(10px)' }}
            transition={{ duration: 0.2 }}
            style={{ zIndex: w.zIndex }}
            className="absolute top-2 md:top-20 left-2 md:left-1/4 w-[calc(100%-16px)] md:w-[700px] lg:w-[800px] h-[calc(100dvh-120px)] md:h-[65vh] bg-[#020101]/95 backdrop-blur-3xl border border-[#ff003c]/40 flex flex-col shadow-[0_0_50px_rgba(255,0,60,0.15)] overflow-hidden clip-angled"
          >
            {/* Window Header */}
            <div className="h-10 bg-[linear-gradient(90deg,rgba(255,0,60,0.2)_0%,transparent_50%,rgba(0,240,255,0.1)_100%)] border-b border-[#ff003c]/50 flex items-center justify-between px-4 cursor-grab active:cursor-grabbing">
              <div className="flex items-center gap-3">
                <w.icon className="w-4 h-4 text-[#ff003c]" />
                <span className="text-xs font-bold tracking-widest text-[#ff003c] drop-shadow-[0_0_5px_rgba(255,0,60,0.8)]">{w.title}</span>
              </div>
              <div className="flex items-center gap-3">
                <button className="text-[#00f0ff]/50 hover:text-[#00f0ff] hidden md:block transition-colors"><Minus className="w-4 h-4" /></button>
                <button className="text-[#00f0ff]/50 hover:text-[#00f0ff] hidden md:block transition-colors"><Maximize2 className="w-4 h-4" /></button>
                <button 
                  onClick={(e) => { e.stopPropagation(); closeWindow(w.id); }} 
                  className="text-[#ff003c]/70 hover:text-[#ff003c] bg-[#ff003c]/10 hover:bg-[#ff003c]/30 p-1 rounded transition-colors border border-transparent hover:border-[#ff003c]"
                >
                  <X className="w-4 h-4" />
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
            </div>
            
            {/* Window Footer Accent */}
            <div className="h-1 bg-gradient-to-r from-[#ff003c] via-transparent to-[#00f0ff] opacity-50" />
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
