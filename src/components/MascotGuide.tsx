import { motion, useAnimation } from 'motion/react';
import { useEffect, useState, useRef } from 'react';
import { SpeechBubble } from './SpeechBubble';

export function MascotGuide({ windows, audioEnabled }: { windows: any[], audioEnabled: boolean }) {
  const [isVisible, setIsVisible] = useState(true);
  const [message, setMessage] = useState("SYSTEM SECURE.");
  const [showBubble, setShowBubble] = useState(true);
  const controls = useAnimation();
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const defaultMessages = [
    "SYSTEM SECURE.",
    "CHECK OUT MY PROJECTS.",
    "TRY THE TERMINAL APP.",
    "NICE CLICK."
  ];

  // Random movement loop
  useEffect(() => {
    if (!isVisible) return;
    const interval = setInterval(() => {
      const newX = (Math.random() - 0.5) * 100; // random movement between -50px and 50px
      const newY = (Math.random() - 0.5) * 20; 
      setPosition({ x: newX, y: newY });
      
      // Also occasionally say a random default message
      if (Math.random() > 0.5) {
         setMessage(defaultMessages[Math.floor(Math.random() * defaultMessages.length)]);
         setShowBubble(true);
         setTimeout(() => setShowBubble(false), 5000);
      }
    }, 15000); // every 15 seconds
    return () => clearInterval(interval);
  }, [isVisible]);

  // React to windows opening/closing
  useEffect(() => {
    if (!isVisible) return;
    const openWindows = windows.filter(w => w.isOpen);
    if (openWindows.length > 0) {
       const latest = openWindows[openWindows.length - 1];
       setMessage(`LOADING ${latest.title}...`);
       setShowBubble(true);
       setTimeout(() => setShowBubble(false), 4000);
    }
  }, [windows.map(w => w.isOpen).join(','), isVisible]);

  // React to audio toggling
  useEffect(() => {
    if (!isVisible) return;
    setMessage(audioEnabled ? "AUDIO SYNCED." : "AUDIO MUTED.");
    setShowBubble(true);
    setTimeout(() => setShowBubble(false), 4000);
  }, [audioEnabled, isVisible]);

  if (!isVisible) {
    return (
      <button 
        onClick={() => setIsVisible(true)}
        className="fixed bottom-20 right-4 z-50 text-[#00f0ff] opacity-30 hover:opacity-100 transition-opacity"
      >
        [ WAKE_MASCOT ]
      </button>
    );
  }

  return (
    <motion.div 
      ref={containerRef}
      className="fixed bottom-24 right-10 z-[60] flex flex-col items-center"
      animate={{ x: position.x, y: position.y }}
      transition={{ type: "spring", stiffness: 50, damping: 20 }}
    >
      <SpeechBubble text={message} visible={showBubble} />
      
      {/* Dismiss Button */}
      <button 
        onClick={() => setIsVisible(false)}
        className="absolute -top-4 -right-4 text-[#ff003c] text-xs font-mono opacity-0 hover:opacity-100 transition-opacity"
      >
        [X]
      </button>

      {/* Mascot SVG */}
      <motion.div 
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        className="w-16 h-16 relative cursor-pointer"
        onClick={() => {
           setMessage("BZZZT!");
           setShowBubble(true);
           setTimeout(() => setShowBubble(false), 3000);
        }}
      >
        <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_10px_rgba(0,240,255,0.5)]">
          {/* Legs */}
          <path d="M20,50 L5,70 M80,50 L95,70 M30,60 L20,85 M70,60 L80,85" stroke="#ff003c" strokeWidth="3" fill="none" />
          {/* Main Body */}
          <polygon points="50,20 80,40 80,70 50,90 20,70 20,40" fill="#001219" stroke="#00f0ff" strokeWidth="4" />
          {/* Eye Visor */}
          <rect x="35" y="45" width="30" height="10" fill="#00f0ff" rx="5" />
          {/* Blinking light */}
          <motion.circle 
            cx="50" cy="30" r="4" fill="#ff003c" 
            animate={{ opacity: [1, 0, 1] }} 
            transition={{ duration: 1, repeat: Infinity, ease: "steps(2)" }} 
          />
        </svg>
      </motion.div>
    </motion.div>
  );
}
