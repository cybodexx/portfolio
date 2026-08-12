import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { audioEngine } from '../audio';

export function SpeechBubble({ text, visible }: { text: string; visible: boolean }) {
  const [displayedText, setDisplayedText] = useState('');

  useEffect(() => {
    if (!visible) {
      setDisplayedText('');
      return;
    }

    let i = 0;
    setDisplayedText('');
    const interval = setInterval(() => {
      setDisplayedText(text.slice(0, i));
      if (i > 0 && i <= text.length && text[i - 1] !== ' ') {
         audioEngine.playBlip('type');
      }
      i++;
      if (i > text.length) clearInterval(interval);
    }, 40);

    return () => clearInterval(interval);
  }, [text, visible]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, y: 10 }}
      animate={{ opacity: visible ? 1 : 0, scale: visible ? 1 : 0.8, y: visible ? 0 : 10 }}
      className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 whitespace-nowrap z-50 pointer-events-none"
    >
      <div className="bg-[#001219]/90 border border-[#00f0ff] px-4 py-2 text-[#00f0ff] font-mono text-xs uppercase tracking-widest shadow-[0_0_15px_rgba(0,240,255,0.3)] backdrop-blur-sm" style={{ clipPath: 'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)' }}>
        {displayedText}
        <span className="animate-pulse inline-block w-1 h-3 bg-[#ff003c] ml-1 align-middle" />
      </div>
      <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-[#00f0ff]" />
    </motion.div>
  );
}
