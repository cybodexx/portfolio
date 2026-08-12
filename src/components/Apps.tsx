import { useState } from 'react';
import { PORTFOLIO_DATA } from '../data';
import { Activity, FolderArchive, ExternalLink, Mail, GraduationCap, MapPin, Cpu } from 'lucide-react';

export function AboutApp() {
  return (
    <div className="p-8 h-full overflow-y-auto font-sans text-cyan-50 bg-gradient-to-br from-[#001219] to-[#002b36]">
      <div className="flex flex-col md:flex-row gap-8 items-start mb-12">
         <img src={PORTFOLIO_DATA.avatarUrl || "https://images.unsplash.com/photo-1534809027769-62040682df6d?q=80&w=400&auto=format&fit=crop"} className="w-32 h-32 md:w-48 md:h-48 rounded-2xl border border-cyan-400/50 shadow-[0_0_20px_rgba(0,240,255,0.2)] object-cover" alt="Profile" />
         <div>
            <h2 className="text-4xl md:text-5xl font-semibold text-cyan-300 mb-3 tracking-tight">{PORTFOLIO_DATA.name}</h2>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-900/50 border border-cyan-500/30 text-cyan-200 text-sm mb-6 uppercase tracking-widest font-bold">
              <Activity className="w-4 h-4 text-[#ff003c]" /> {PORTFOLIO_DATA.role}
            </div>
            <p className="text-cyan-100/80 leading-relaxed max-w-3xl text-lg border-l-2 border-cyan-500/30 pl-4">{PORTFOLIO_DATA.about}</p>
         </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
         {/* Education */}
         <div className="bg-cyan-950/30 border border-cyan-800/50 p-6 rounded-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10"><GraduationCap className="w-24 h-24 text-cyan-400" /></div>
            <h3 className="text-sm font-medium text-cyan-400/60 uppercase tracking-widest mb-4 flex items-center gap-2"><GraduationCap className="w-4 h-4 text-cyan-400" /> Education</h3>
            <div className="relative z-10">
               <h4 className="text-xl font-bold text-cyan-100 mb-1">{PORTFOLIO_DATA.education.degree}</h4>
               <p className="text-cyan-300 mb-1">{PORTFOLIO_DATA.education.college}</p>
               <p className="text-cyan-100/60 text-sm mb-4">{PORTFOLIO_DATA.education.affiliation}</p>
               <div className="inline-block px-3 py-1 bg-cyan-900/40 border border-cyan-800 rounded text-cyan-300 text-sm font-mono tracking-wider shadow-[inset_0_0_10px_rgba(0,240,255,0.1)]">
                 {PORTFOLIO_DATA.education.status}
               </div>
            </div>
         </div>
         
         {/* Skills */}
         <div className="bg-cyan-950/30 border border-cyan-800/50 p-6 rounded-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10"><Cpu className="w-24 h-24 text-cyan-400" /></div>
            <h3 className="text-sm font-medium text-cyan-400/60 uppercase tracking-widest mb-4 flex items-center gap-2"><Cpu className="w-4 h-4 text-cyan-400" /> Core Competencies</h3>
            <div className="flex flex-wrap gap-2 relative z-10">
               {PORTFOLIO_DATA.skills.map(s => (
                  <span key={s} className="px-4 py-2 rounded-lg bg-cyan-900/40 border border-cyan-800 text-cyan-100 text-sm hover:bg-cyan-800 hover:border-cyan-400/50 transition-all cursor-default shadow-inner whitespace-nowrap">
                    {s}
                  </span>
               ))}
            </div>
         </div>
      </div>
    </div>
  );
}

export function ProjectsApp() {
  const [activeProject, setActiveProject] = useState<typeof PORTFOLIO_DATA.projects[0] | null>(null);

  if (activeProject) {
    return (
      <div className="p-6 md:p-8 h-full overflow-y-auto font-sans bg-gradient-to-br from-[#001219] to-[#002b36]">
        <button onClick={() => setActiveProject(null)} className="text-cyan-500 hover:text-cyan-300 font-bold mb-6 transition-colors flex items-center gap-2 uppercase tracking-widest text-sm">
           &larr; BACK TO ARCHIVE
        </button>
        <div className="bg-cyan-950/40 border border-cyan-800/50 rounded-2xl overflow-hidden relative shadow-[0_0_30px_rgba(0,240,255,0.1)]">
           <div className="absolute top-0 right-0 p-4 opacity-5"><FolderArchive className="w-48 h-48" /></div>
           <img src={activeProject.image} className="w-full h-64 md:h-96 object-cover border-b border-cyan-800/50" alt={activeProject.title} />
           <div className="p-8 relative z-10">
              <h2 className="text-3xl md:text-5xl font-bold text-cyan-100 mb-6">{activeProject.title}</h2>
              <div className="flex gap-2 flex-wrap mb-8">
                 {activeProject.tags.map(t => <span key={t} className="text-xs font-mono tracking-widest uppercase px-3 py-1.5 rounded-md bg-cyan-900/50 text-cyan-300 border border-cyan-800">{t}</span>)}
              </div>
              <p className="text-cyan-100/80 leading-relaxed text-lg mb-8 max-w-4xl">{activeProject.description}</p>
              
              <div className="p-4 bg-[#001219]/80 border border-cyan-900 rounded-lg font-mono text-sm text-[#00f0ff]/70 mb-8 max-w-3xl backdrop-blur-sm">
                <span className="text-[#ff003c]">root@cybo-os</span>:<span className="text-[#00f0ff]">~/projects</span>$ ./load_repo.sh --target="{activeProject.title}"<br/>
                &gt; SYSTEM_LOG: Accessing repository data...<br/>
                &gt; STATUS: Documentation loaded.<br/>
                &gt; READY.
              </div>
              
              <a href={activeProject.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-3 px-8 py-4 rounded-full bg-cyan-500 text-[#001219] font-bold tracking-widest uppercase text-sm hover:bg-cyan-400 transition-all shadow-[0_0_20px_rgba(0,240,255,0.4)]">
                 VIEW SOURCE <ExternalLink className="w-4 h-4" />
              </a>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 h-full overflow-y-auto font-sans bg-gradient-to-br from-[#001219] to-[#002b36]">
       <h2 className="text-2xl font-semibold text-cyan-300 mb-8 flex items-center gap-3 uppercase tracking-widest"><FolderArchive className="w-6 h-6 text-cyan-500"/> Selected Works</h2>
       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {PORTFOLIO_DATA.projects.map(p => (
             <button onClick={() => setActiveProject(p)} key={p.id} className="text-left group bg-cyan-950/30 border border-cyan-800/50 rounded-2xl overflow-hidden hover:border-cyan-400/50 transition-all hover:shadow-[0_0_30px_rgba(0,240,255,0.15)] flex flex-col">
                <div className="aspect-video overflow-hidden relative w-full border-b border-cyan-800/50">
                   <div className="absolute inset-0 bg-cyan-900/30 mix-blend-overlay group-hover:opacity-0 transition-opacity z-10" />
                   <img src={p.image} className="w-full h-full object-cover filter grayscale opacity-80 group-hover:grayscale-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700" alt={p.title} />
                </div>
                <div className="p-6 flex-1 flex flex-col w-full bg-gradient-to-b from-transparent to-[#001219]/50">
                   <h3 className="text-2xl font-bold text-cyan-100 mb-3 flex justify-between items-center group-hover:text-cyan-300 transition-colors">
                     {p.title} 
                     <span className="text-[10px] font-mono tracking-widest text-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity border border-cyan-500/30 px-2 py-1 rounded">ACCESS DATA</span>
                   </h3>
                   <p className="text-sm text-cyan-100/60 mb-6 flex-1 line-clamp-3">{p.description}</p>
                   <div className="flex gap-2 flex-wrap mt-auto">
                      {p.tags.map(t => <span key={t} className="text-[10px] font-mono tracking-widest uppercase px-2 py-1 rounded bg-cyan-900/30 text-cyan-400 border border-cyan-800/50">{t}</span>)}
                   </div>
                </div>
             </button>
          ))}
       </div>
    </div>
  );
}

export function ContactApp() {
  return (
    <div className="p-8 h-full overflow-y-auto font-sans bg-gradient-to-br from-[#001219] to-[#002b36] flex flex-col items-center justify-center text-center">
       <div className="w-24 h-24 rounded-full bg-cyan-900/20 flex items-center justify-center mb-8 border border-cyan-500/20 shadow-[0_0_30px_rgba(0,240,255,0.1)] relative">
         <div className="absolute inset-0 rounded-full border border-cyan-500/50 animate-[spin_4s_linear_infinite]" />
         <Mail className="w-10 h-10 text-cyan-400" />
       </div>
       <h2 className="text-3xl md:text-5xl font-semibold text-cyan-100 mb-6 tracking-tight">Establish Connection</h2>
       
       <div className="flex flex-col items-center gap-2 mb-10 text-cyan-100/60 text-sm md:text-base">
         <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-cyan-500"/> {PORTFOLIO_DATA.location}</div>
         <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-cyan-500"/> {PORTFOLIO_DATA.altEmail}</div>
       </div>

       <a href={`mailto:${PORTFOLIO_DATA.email}`} className="px-10 py-4 rounded-full bg-transparent border-2 border-cyan-500 text-cyan-400 font-bold tracking-widest uppercase text-sm hover:bg-cyan-500 hover:text-[#001219] transition-all shadow-[0_0_20px_rgba(0,240,255,0.2)] hover:shadow-[0_0_30px_rgba(0,240,255,0.6)] hover:-translate-y-1 mb-12">
         Send Transmission
       </a>
       
       <div className="flex gap-8 border-t border-cyan-900/50 pt-8 w-full max-w-xs justify-center">
          {PORTFOLIO_DATA.socials.map(s => (
            <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer" className="text-cyan-500 hover:text-cyan-300 tracking-widest uppercase text-sm font-bold transition-colors hover:drop-shadow-[0_0_10px_rgba(0,240,255,0.8)]">
              {s.name}
            </a>
          ))}
       </div>
    </div>
  );
}