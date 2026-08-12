import { motion } from 'motion/react';
import { PORTFOLIO_DATA } from '../data';
import { AnimatedSection, SectionHeading } from './Shared';

export function About() {
  return (
    <AnimatedSection id="about" className="px-6 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8">
        <div className="lg:col-span-5">
          <SectionHeading>About Me</SectionHeading>
        </div>
        
        <div className="lg:col-span-7">
          <div className="prose prose-invert prose-lg max-w-none text-white/70 mb-16">
            <p className="text-xl leading-relaxed">
              {PORTFOLIO_DATA.about}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold tracking-widest text-white/40 uppercase mb-8">Core Technologies</h3>
            <div className="flex flex-wrap gap-3">
              {PORTFOLIO_DATA.skills.map((skill, index) => (
                <motion.div
                  key={skill}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                  className="px-5 py-3 rounded-xl border border-white/10 bg-white/5 text-white/80 hover:bg-white/10 hover:border-white/20 transition-colors"
                >
                  {skill}
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AnimatedSection>
  );
}

export function Experience() {
  return (
    <AnimatedSection id="experience" className="px-6 max-w-7xl mx-auto">
      <SectionHeading>Experience</SectionHeading>
      
      <div className="space-y-12">
        {PORTFOLIO_DATA.experience.map((exp, index) => (
          <motion.div 
            key={exp.id}
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: index * 0.1 }}
            className="group relative pl-8 md:pl-0"
          >
            {/* Timeline line for mobile */}
            <div className="absolute left-0 top-0 bottom-0 w-px bg-white/10 md:hidden" />
            <div className="absolute left-[-4px] top-2 w-2 h-2 rounded-full bg-white md:hidden" />

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start">
              <div className="md:col-span-3">
                <span className="text-white/40 font-mono text-sm block md:text-right mt-1">
                  {exp.period}
                </span>
              </div>
              <div className="md:col-span-9 md:border-l md:border-white/10 md:pl-8 relative">
                {/* Timeline dot for desktop */}
                <div className="hidden md:block absolute left-[-5px] top-2.5 w-2 h-2 rounded-full bg-white/20 group-hover:bg-white group-hover:shadow-[0_0_10px_rgba(255,255,255,0.5)] transition-all duration-300" />
                
                <h3 className="text-xl md:text-2xl font-semibold text-white mb-1">
                  {exp.role}
                </h3>
                <h4 className="text-lg text-white/60 mb-4">
                  {exp.company}
                </h4>
                <p className="text-white/50 leading-relaxed max-w-2xl">
                  {exp.description}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </AnimatedSection>
  );
}
