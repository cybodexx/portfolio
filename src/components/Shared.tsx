import { motion } from 'motion/react';
import { ReactNode } from 'react';

interface AnimatedSectionProps {
  children: ReactNode;
  id?: string;
  className?: string;
}

export function AnimatedSection({ children, id, className = '' }: AnimatedSectionProps) {
  return (
    <motion.section
      id={id}
      className={`py-24 md:py-32 ${className}`}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.section>
  );
}

export function SectionHeading({ children }: { children: ReactNode }) {
  return (
    <div className="mb-16 md:mb-24">
      <h2 className="text-3xl md:text-5xl font-medium tracking-tight text-white mb-4">
        {children}
      </h2>
      <div className="h-px w-full bg-white/10" />
    </div>
  );
}
