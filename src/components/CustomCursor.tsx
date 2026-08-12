import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring, AnimatePresence } from 'motion/react';

export function CustomCursor() {
  const [isTouch, setIsTouch] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [clicks, setClicks] = useState<{ id: number; x: number; y: number }[]>([]);

  // Mouse position initialized to center
  const mouseX = useMotionValue(typeof window !== 'undefined' ? window.innerWidth / 2 : 0);
  const mouseY = useMotionValue(typeof window !== 'undefined' ? window.innerHeight / 2 : 0);

  // Spidey Dot (fast spring)
  const smoothX = useSpring(mouseX, { damping: 25, stiffness: 400, mass: 0.5 });
  const smoothY = useSpring(mouseY, { damping: 25, stiffness: 400, mass: 0.5 });

  // Avenger Arc Reactor Ring (slow spring for drag effect)
  const slowX = useSpring(mouseX, { damping: 15, stiffness: 150, mass: 1.5 });
  const slowY = useSpring(mouseY, { damping: 15, stiffness: 150, mass: 1.5 });

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) {
      setIsTouch(true);
    }

    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.tagName.toLowerCase() === 'a' ||
        target.tagName.toLowerCase() === 'button' ||
        target.closest('a') ||
        target.closest('button')
      ) {
        setIsHovered(true);
      } else {
        setIsHovered(false);
      }
    };

    const handleClick = (e: MouseEvent | TouchEvent) => {
      let x, y;
      if ('touches' in e) {
        x = (e as TouchEvent).touches[0].clientX;
        y = (e as TouchEvent).touches[0].clientY;
      } else {
        x = (e as MouseEvent).clientX;
        y = (e as MouseEvent).clientY;
      }

      const id = Date.now();
      setClicks((prev) => [...prev, { id, x, y }]);
      
      // Clean up the blast effect after animation finishes
      setTimeout(() => {
        setClicks((prev) => prev.filter((c) => c.id !== id));
      }, 800);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseover', handleMouseOver);
    window.addEventListener('click', handleClick);
    window.addEventListener('touchstart', handleClick, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseover', handleMouseOver);
      window.removeEventListener('click', handleClick);
      window.removeEventListener('touchstart', handleClick);
    };
  }, [mouseX, mouseY]);

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden">
      {/* Universal Click / Tap Ripples (Iron Man Repulsor & Spidey Web Blast) */}
      <AnimatePresence>
        {clicks.map((click) => (
          <motion.div
            key={click.id}
            initial={{ opacity: 1, scale: 0, borderWidth: '12px', borderColor: '#ff003c' }} // Spidey Red
            animate={{ opacity: 0, scale: 5, borderWidth: '1px', borderColor: '#00f0ff' }} // Avenger Cyan
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="absolute rounded-full border"
            style={{
              left: click.x - 20,
              top: click.y - 20,
              width: 40,
              height: 40,
              boxShadow: '0 0 40px rgba(0, 240, 255, 1), inset 0 0 20px rgba(255, 0, 60, 0.8)',
            }}
          />
        ))}
      </AnimatePresence>

      {/* Interactive Web String (Desktop Only) */}
      {!isTouch && (
        <svg className="absolute inset-0 w-full h-full z-0">
          <motion.line
            x1={smoothX}
            y1={smoothY}
            x2={slowX}
            y2={slowY}
            stroke={isHovered ? '#00f0ff' : '#ff003c'}
            strokeWidth={isHovered ? 4 : 2}
            strokeDasharray={isHovered ? "0" : "4 4"}
            strokeLinecap="round"
            style={{ filter: 'drop-shadow(0 0 6px rgba(255,0,60,0.8))' }}
          />
        </svg>
      )}

      {/* Desktop Custom Cursors */}
      {!isTouch && (
        <>
          {/* Avenger Arc Reactor Ring (Slow) */}
          <motion.div
            className="absolute rounded-full border-2 z-10 flex items-center justify-center"
            style={{
              x: slowX,
              y: slowY,
              translateX: "-50%",
              translateY: "-50%",
              width: isHovered ? 80 : 45,
              height: isHovered ? 80 : 45,
              borderColor: isHovered ? '#00f0ff' : 'rgba(255, 0, 60, 0.5)',
              boxShadow: isHovered
                ? '0 0 35px rgba(0, 240, 255, 0.7), inset 0 0 15px rgba(0, 240, 255, 0.5)'
                : '0 0 15px rgba(255, 0, 60, 0.3)',
              backgroundColor: isHovered ? 'rgba(0, 240, 255, 0.05)' : 'transparent',
              transition: "width 0.3s, height 0.3s, border-color 0.3s, box-shadow 0.3s, background-color 0.3s"
            }}
          >
            {/* Spinning Arc Reactor Crosshair on Hover */}
            {isHovered && (
              <div className="w-full h-full border-2 border-dashed border-[#00f0ff]/60 rounded-full absolute animate-[spin_3s_linear_infinite]" />
            )}
          </motion.div>

          {/* Spidey Dot (Fast) */}
          <motion.div
            className="absolute rounded-full z-20"
            style={{
              x: smoothX,
              y: smoothY,
              translateX: "-50%",
              translateY: "-50%",
              width: isHovered ? 8 : 12,
              height: isHovered ? 8 : 12,
              backgroundColor: isHovered ? '#00f0ff' : '#ff003c',
              boxShadow: isHovered
                ? '0 0 20px 4px rgba(0, 240, 255, 1)'
                : '0 0 15px 4px rgba(255, 0, 60, 0.9)',
              transition: "width 0.2s, height 0.2s, background-color 0.3s, box-shadow 0.3s"
            }}
          />
        </>
      )}
    </div>
  );
}
