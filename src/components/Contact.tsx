import { AnimatedSection } from './Shared';
import { PORTFOLIO_DATA } from '../data';
import { ArrowRight } from 'lucide-react';

export function Contact() {
  return (
    <AnimatedSection id="contact" className="px-6 max-w-7xl mx-auto text-center pb-32">
      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        <span className="text-xs font-medium text-white/70 uppercase tracking-wider">Available for new opportunities</span>
      </div>
      
      <h2 className="text-5xl md:text-7xl lg:text-8xl font-semibold tracking-tight text-white mb-8">
        Let's create something <br />
        <span className="text-white/40">extraordinary.</span>
      </h2>
      
      <p className="text-xl text-white/50 max-w-2xl mx-auto mb-12">
        Whether you have a project in mind or just want to say hi, my inbox is always open.
      </p>
      
      <a 
        href={`mailto:${PORTFOLIO_DATA.email}`}
        className="group relative inline-flex items-center gap-3 px-10 py-5 bg-white text-black rounded-full font-medium text-lg overflow-hidden"
      >
        <span className="relative z-10 flex items-center gap-3">
          Get In Touch <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
        </span>
        <div className="absolute inset-0 bg-white/80 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
      </a>
      
      <div className="mt-32 pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-white/40">
        <p>© {new Date().getFullYear()} {PORTFOLIO_DATA.name}. All rights reserved.</p>
        <div className="flex gap-6">
          {PORTFOLIO_DATA.socials.map(social => (
            <a key={social.name} href={social.url} className="hover:text-white transition-colors">
              {social.name}
            </a>
          ))}
        </div>
      </div>
    </AnimatedSection>
  );
}
