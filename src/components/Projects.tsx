import { motion } from 'motion/react';
import { PORTFOLIO_DATA } from '../data';
import { AnimatedSection, SectionHeading } from './Shared';
import { ArrowUpRight } from 'lucide-react';

export function Projects() {
  return (
    <AnimatedSection id="projects" className="px-6 max-w-7xl mx-auto">
      <SectionHeading>Selected Works</SectionHeading>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
        {PORTFOLIO_DATA.projects.map((project, index) => (
          <motion.a
            href={project.link}
            target="_blank"
            rel="noopener noreferrer"
            key={project.id}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.6, delay: index * 0.1 }}
            className="group block"
          >
            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden mb-6 bg-white/5 border border-white/10">
              <div className="absolute inset-0 bg-gradient-to-t from-[#050505] to-transparent opacity-60 z-10" />
              <motion.img 
                src={project.image}
                alt={project.title}
                className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute top-4 right-4 z-20 w-10 h-10 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center opacity-0 -translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                <ArrowUpRight className="w-5 h-5 text-white" />
              </div>
            </div>
            
            <div className="flex flex-wrap gap-2 mb-3">
              {project.tags.map((tag) => (
                <span 
                  key={tag} 
                  className="px-3 py-1 text-xs font-medium rounded-full border border-white/10 text-white/60 bg-white/5"
                >
                  {tag}
                </span>
              ))}
            </div>
            
            <h3 className="text-2xl font-semibold text-white mb-2 group-hover:text-white/80 transition-colors">
              {project.title}
            </h3>
            <p className="text-white/50 line-clamp-2">
              {project.description}
            </p>
          </motion.a>
        ))}
      </div>
    </AnimatedSection>
  );
}
