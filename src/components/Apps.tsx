import React, { useState, useRef, useEffect } from 'react';
import { PORTFOLIO_DATA } from '../data';
import { Activity, FolderArchive, ExternalLink, Mail, GraduationCap, MapPin, Cpu } from 'lucide-react';
import { audioEngine } from '../audio';

export function TerminalApp() {
  const [history, setHistory] = useState<{text: string, isCommand: boolean}[]>([
    { text: "ROOT_SHELL.exe initialized.", isCommand: false },
    { text: "Type 'help' for available commands.", isCommand: false }
  ]);
  const [input, setInput] = useState('');
  const [commandIndex, setCommandIndex] = useState(-1);
  const endRef = useRef<HTMLDivElement>(null);
  
  const commands = useRef<string[]>([]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const handleCommand = (cmd: string) => {
    const trimmed = cmd.trim();
    if (!trimmed) return;
    
    commands.current.push(trimmed);
    setCommandIndex(-1);
    
    const newHistory = [...history, { text: `> ${trimmed}`, isCommand: true }];
    
    const lower = trimmed.toLowerCase();
    
    if (lower === 'help') {
       newHistory.push({ text: "AVAILABLE COMMANDS: whoami, ls projects, cat <project-name>, skills, contact, resume, clear", isCommand: false });
    } else if (lower === 'whoami') {
       newHistory.push({ text: `NAME: ${PORTFOLIO_DATA.name}`, isCommand: false });
       newHistory.push({ text: `ROLE: ${PORTFOLIO_DATA.role}`, isCommand: false });
    } else if (lower === 'ls projects') {
       PORTFOLIO_DATA.projects.forEach(p => {
         newHistory.push({ text: `- ${p.title} (ID: ${p.id})`, isCommand: false });
       });
    } else if (lower.startsWith('cat ')) {
       const pName = lower.replace('cat ', '').trim();
       const proj = PORTFOLIO_DATA.projects.find(p => p.title.toLowerCase() === pName);
       if (proj) {
         newHistory.push({ text: `[${proj.title}]: ${proj.description}`, isCommand: false });
       } else {
         newHistory.push({ text: `cat: ${pName}: No such file or project`, isCommand: false });
       }
    } else if (lower === 'skills') {
       newHistory.push({ text: `SKILLS: ${PORTFOLIO_DATA.skills.join(', ')}`, isCommand: false });
    } else if (lower === 'contact') {
       newHistory.push({ text: `EMAIL: ${PORTFOLIO_DATA.email}`, isCommand: false });
       PORTFOLIO_DATA.socials.forEach(s => {
         newHistory.push({ text: `${s.name.toUpperCase()}: ${s.url}`, isCommand: false });
       });
    } else if (lower === 'resume') {
       newHistory.push({ text: "Downloading resume...", isCommand: false });
       // Assuming resume.pdf is in public folder or link
       window.open('/resume.pdf', '_blank'); 
    } else if (lower === 'clear') {
       setHistory([]);
       return;
    } else {
       newHistory.push({ text: `Command not recognized: ${trimmed}`, isCommand: false });
    }
    
    setHistory(newHistory);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      audioEngine.playBlip('type');
      handleCommand(input);
      setInput('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commands.current.length > 0) {
        const newIdx = commandIndex + 1 >= commands.current.length ? commands.current.length - 1 : commandIndex + 1;
        setCommandIndex(newIdx);
        setInput(commands.current[commands.current.length - 1 - newIdx]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (commandIndex > 0) {
        const newIdx = commandIndex - 1;
        setCommandIndex(newIdx);
        setInput(commands.current[commands.current.length - 1 - newIdx]);
      } else {
        setCommandIndex(-1);
        setInput('');
      }
    } else {
       audioEngine.playBlip('type');
    }
  };

  return (
    <div className="p-4 md:p-6 h-full overflow-y-auto font-mono bg-[#020101] text-[#00f0ff]">
       <div className="space-y-2 mb-4">
          {history.map((h, i) => (
             <div key={i} className={`${h.isCommand ? 'text-white' : 'text-[#00f0ff]/80'} break-words whitespace-pre-wrap tracking-widest uppercase text-sm`}>
               {h.text}
             </div>
          ))}
          <div ref={endRef} />
       </div>
       <div className="flex items-center gap-2 tracking-widest uppercase text-sm">
          <span className="text-[#ff003c]">root@cybo-os:~$</span>
          <input 
            type="text" 
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent border-none outline-none text-white font-mono tracking-widest uppercase"
            autoFocus
            spellCheck="false"
            autoComplete="off"
          />
       </div>
    </div>
  );
}

export function AboutApp() {
  return (
    <div className="p-8 h-full overflow-y-auto font-mono text-white bg-[#020101]">
      <div className="flex flex-col md:flex-row gap-8 items-start mb-12">
         <img src={PORTFOLIO_DATA.avatarUrl || "https://images.unsplash.com/photo-1534809027769-62040682df6d?q=80&w=400&auto=format&fit=crop"} className="w-32 h-32 md:w-48 md:h-48 rounded-none clip-angled border border-[#00f0ff]/50 shadow-[0_0_20px_rgba(0,240,255,0.2)] object-cover grayscale" alt="Profile" />
         <div>
            <h2 className="text-4xl md:text-5xl font-black text-[#00f0ff] mb-3 tracking-[0.2em] uppercase">{PORTFOLIO_DATA.name}</h2>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#00f0ff]/10 border border-[#00f0ff]/30 text-[#00f0ff] text-sm mb-6 uppercase tracking-widest font-bold">
              <Activity className="w-4 h-4 text-[#ff003c]" /> {PORTFOLIO_DATA.role}
            </div>
            <p className="text-white/80 leading-relaxed max-w-3xl text-lg border-l-2 border-[#00f0ff]/30 pl-4 font-sans">{PORTFOLIO_DATA.about}</p>
         </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
         {/* Education */}
         <div className="bg-[#00f0ff]/5 border border-[#00f0ff]/30 p-6 clip-angled relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10"><GraduationCap className="w-24 h-24 text-[#00f0ff]" /></div>
            <h3 className="text-sm font-bold text-[#00f0ff]/60 uppercase tracking-widest mb-4 flex items-center gap-2"><GraduationCap className="w-4 h-4 text-[#00f0ff]" /> EDUCATION</h3>
            <div className="relative z-10">
               <h4 className="text-xl font-bold text-white mb-1 uppercase tracking-widest">{PORTFOLIO_DATA.education.degree}</h4>
               <p className="text-[#00f0ff] mb-1 font-sans">{PORTFOLIO_DATA.education.college}</p>
               <p className="text-white/60 text-sm mb-4 font-sans">{PORTFOLIO_DATA.education.affiliation}</p>
               <div className="inline-block px-3 py-1 bg-black border border-[#ff003c]/50 text-[#ff003c] text-sm font-mono tracking-widest shadow-[inset_0_0_10px_rgba(255,0,60,0.1)] uppercase">
                 {PORTFOLIO_DATA.education.status}
               </div>
            </div>
         </div>
         
         {/* Skills */}
         <div className="bg-[#00f0ff]/5 border border-[#00f0ff]/30 p-6 clip-angled relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10"><Cpu className="w-24 h-24 text-[#00f0ff]" /></div>
            <h3 className="text-sm font-bold text-[#00f0ff]/60 uppercase tracking-widest mb-4 flex items-center gap-2"><Cpu className="w-4 h-4 text-[#00f0ff]" /> CORE COMPETENCIES</h3>
            <div className="flex flex-wrap gap-2 relative z-10">
               {PORTFOLIO_DATA.skills.map(s => (
                  <span key={s} className="px-4 py-2 bg-black border border-[#00f0ff]/30 text-[#00f0ff] text-xs font-mono tracking-widest uppercase hover:bg-[#00f0ff]/20 hover:border-[#00f0ff] transition-all cursor-default shadow-[inset_0_0_10px_rgba(0,240,255,0.1)] whitespace-nowrap">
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
  const [imageLoaded, setImageLoaded] = useState<Record<string, boolean>>({});

  if (activeProject) {
    return (
      <div className="p-6 md:p-8 h-full overflow-y-auto font-mono bg-[#020101] text-[#00f0ff]">
        <button onClick={() => setActiveProject(null)} className="text-[#ff003c] hover:text-[#ff003c]/70 font-bold mb-6 transition-colors flex items-center gap-2 uppercase tracking-widest text-sm">
           &larr; BACK TO ARCHIVE
        </button>
        <div className="bg-[#00f0ff]/5 border border-[#00f0ff]/30 clip-angled overflow-hidden relative shadow-[0_0_30px_rgba(0,240,255,0.1)]">
           <div className="absolute top-0 right-0 p-4 opacity-5"><FolderArchive className="w-48 h-48 text-[#00f0ff]" /></div>
           
           <div className="relative w-full h-64 md:h-96 border-b border-[#00f0ff]/30 bg-black">
             {!imageLoaded[activeProject.id] && (
               <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#00f0ff]/10 to-transparent animate-pulse" />
             )}
             <img 
               src={activeProject.image} 
               className={`w-full h-full object-cover transition-opacity duration-500 ${imageLoaded[activeProject.id] ? 'opacity-100' : 'opacity-0'}`} 
               alt={activeProject.title} 
               onLoad={() => setImageLoaded(prev => ({...prev, [activeProject.id]: true}))}
             />
           </div>
           
           <div className="p-8 relative z-10">
              <h2 className="text-3xl md:text-5xl font-black text-white mb-6 uppercase tracking-widest">{activeProject.title}</h2>
              <div className="flex gap-2 flex-wrap mb-8">
                 {activeProject.tags.map(t => <span key={t} className="text-[10px] font-mono tracking-widest uppercase px-3 py-1.5 bg-[#00f0ff]/10 text-[#00f0ff] border border-[#00f0ff]/30">{t}</span>)}
              </div>
              <p className="text-white/70 leading-relaxed text-sm md:text-base mb-8 max-w-4xl font-sans">{activeProject.description}</p>
              
              <div className="p-4 bg-black border border-[#ff003c]/50 font-mono text-sm text-[#00f0ff]/70 mb-8 max-w-3xl backdrop-blur-sm">
                <span className="text-[#ff003c]">root@cybo-os</span>:<span className="text-[#00f0ff]">~/projects</span>$ ./load_repo.sh --target="{activeProject.title}"<br/>
                &gt; SYSTEM_LOG: Accessing repository data...<br/>
                &gt; STATUS: Documentation loaded.<br/>
                &gt; READY.
              </div>
              
              <a href={activeProject.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-3 px-8 py-4 bg-[#00f0ff]/10 border border-[#00f0ff] text-[#00f0ff] font-bold tracking-widest uppercase text-sm hover:bg-[#00f0ff] hover:text-black transition-all shadow-[0_0_20px_rgba(0,240,255,0.4)]">
                 VIEW SOURCE <ExternalLink className="w-4 h-4" />
              </a>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 h-full overflow-y-auto font-mono bg-[#020101]">
       <h2 className="text-2xl font-bold text-[#00f0ff] mb-8 flex items-center gap-3 uppercase tracking-widest"><FolderArchive className="w-6 h-6 text-[#ff003c]"/> SELECTED WORKS</h2>
       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {PORTFOLIO_DATA.projects.map(p => (
             <button onClick={() => setActiveProject(p)} key={p.id} className="text-left group bg-[#00f0ff]/5 border border-[#00f0ff]/30 clip-angled overflow-hidden hover:border-[#00f0ff] hover:-translate-y-2 transition-all hover:shadow-[0_0_30px_rgba(0,240,255,0.4)] flex flex-col h-full">
                <div className="aspect-video overflow-hidden relative w-full border-b border-[#00f0ff]/30 bg-black">
                   <div className="absolute inset-0 bg-[#00f0ff]/10 mix-blend-overlay group-hover:opacity-0 transition-opacity z-10" />
                   {!imageLoaded[p.id] && (
                     <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#00f0ff]/10 to-transparent animate-pulse" />
                   )}
                   <img 
                     src={p.image} 
                     className={`w-full h-full object-cover filter grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700 ${imageLoaded[p.id] ? '' : 'hidden'}`} 
                     alt={p.title} 
                     onLoad={() => setImageLoaded(prev => ({...prev, [p.id]: true}))}
                   />
                </div>
                <div className="p-6 flex-1 flex flex-col w-full bg-gradient-to-b from-transparent to-black/50">
                   <h3 className="text-xl md:text-2xl font-bold text-white mb-3 flex justify-between items-center group-hover:text-[#00f0ff] transition-colors tracking-widest uppercase">
                     {p.title}
                      <span className="text-[10px] font-mono tracking-widest text-[#ff003c] opacity-0 group-hover:opacity-100 transition-opacity border border-[#ff003c]/50 px-2 py-1">ACCESS</span>
                   </h3>
                   <p className="text-xs md:text-sm text-white/60 mb-6 flex-1 line-clamp-3 font-sans">{p.description}</p>
                   <div className="flex gap-2 flex-wrap mt-auto">
                      {p.tags.map(t => <span key={t} className="text-[10px] font-mono tracking-widest uppercase px-2 py-1 bg-[#00f0ff]/10 text-[#00f0ff] border border-[#00f0ff]/30">{t}</span>)}
                   </div>
                </div>
             </button>
          ))}
       </div>
    </div>
  );
}

export function ContactApp() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email) return;
    
    setStatus('loading');
    setErrorMessage('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      
      if (res.ok) {
        setStatus('success');
        setFormData({ name: '', email: '', message: '' });
      } else {
        setStatus('error');
        setErrorMessage(data.error || 'Transmission failed.');
      }
    } catch {
      setStatus('error');
      setErrorMessage('Transmission failed. Check connection.');
    }
  };

  const handleResumeDownload = async () => {
    audioEngine.playSpideyTheme();
    
    try {
      // Notify the backend of the download event
      await fetch('/api/notify-download', { method: 'POST' });
    } catch (e) {
      console.error('Failed to notify download event', e);
    }
    
    // Create a dummy text file to act as a placeholder for a real PDF,
    // since we don't have the actual PDF uploaded in public/
    const blob = new Blob([
      `PRANAV PRAJAPATI
Information Technology Undergraduate
Varanasi, Uttar Pradesh, India
pranavedu723@gmail.com
---
RESUME DATA LOADED SUCCESSFULLY.
(Please replace this placeholder with actual PDF in production)`
    ], { type: 'text/plain' });
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Pranav_Prajapati_Resume.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-8 h-full overflow-y-auto font-mono bg-[#020101] flex flex-col items-center justify-start text-center">
       <div className="w-20 h-20 rounded-none clip-angled bg-[#00f0ff]/5 flex items-center justify-center mb-6 border border-[#00f0ff]/30 shadow-[0_0_30px_rgba(0,240,255,0.1)] relative">
         <div className="absolute inset-0 border border-[#00f0ff]/50 animate-[spin_4s_linear_infinite]" />
         <Mail className="w-8 h-8 text-[#00f0ff]" />
       </div>
       <h2 className="text-2xl md:text-4xl font-black text-[#00f0ff] mb-4 tracking-[0.2em] uppercase">ESTABLISH CONNECTION</h2>
       
       <div className="flex flex-col items-center gap-2 mb-8 text-white/60 text-sm md:text-base font-sans">
         <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-[#ff003c]"/> {PORTFOLIO_DATA.location}</div>
         <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-[#ff003c]"/> {PORTFOLIO_DATA.altEmail}</div>
       </div>

       <div className="w-full max-w-md bg-[#00f0ff]/5 border border-[#00f0ff]/30 p-6 clip-angled relative mb-8">
         <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-left">
           <div>
             <label className="text-[10px] text-[#00f0ff] tracking-widest uppercase mb-1 block">Visitor Name</label>
             <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-black/50 border border-[#00f0ff]/30 p-2 text-[#00f0ff] text-sm focus:outline-none focus:border-[#00f0ff]" placeholder="JOHN DOE" />
           </div>
           <div>
             <label className="text-[10px] text-[#00f0ff] tracking-widest uppercase mb-1 block">Visitor Email</label>
             <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full bg-black/50 border border-[#00f0ff]/30 p-2 text-[#00f0ff] text-sm focus:outline-none focus:border-[#00f0ff]" placeholder="JOHN@EXAMPLE.COM" />
           </div>
           <button disabled={status === 'loading'} type="submit" className="mt-2 w-full py-3 bg-[#00f0ff]/10 border border-[#00f0ff] text-[#00f0ff] font-bold tracking-widest uppercase text-xs hover:bg-[#00f0ff] hover:text-black transition-all">
             {status === 'loading' ? 'TRANSMITTING...' : status === 'success' ? 'TRANSMISSION SENT' : 'SEND TRANSMISSION'}
           </button>
           {status === 'success' && <p className="text-[10px] text-green-400 mt-1 text-center">Auto-reply sent to your email.</p>}
           {status === 'error' && <p className="text-[10px] text-[#ff003c] mt-1 text-center">{errorMessage}</p>}
         </form>
       </div>

       <button onClick={handleResumeDownload} className="px-10 py-4 clip-angled bg-[#ff003c]/10 border-2 border-[#ff003c] text-[#ff003c] font-bold tracking-widest uppercase text-sm hover:bg-[#ff003c] hover:text-black transition-all shadow-[0_0_20px_rgba(255,0,60,0.2)] mb-8">
         DOWNLOAD RESUME.DAT
       </button>
       
       <div className="flex gap-8 border-t border-[#00f0ff]/30 pt-8 w-full max-w-xs justify-center pb-8">
          {PORTFOLIO_DATA.socials.map(s => (
            <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer" className="text-[#00f0ff]/70 hover:text-[#00f0ff] tracking-widest uppercase text-sm font-bold transition-colors hover:drop-shadow-[0_0_10px_rgba(0,240,255,0.8)]">
              {s.name}
            </a>
          ))}
       </div>
    </div>
  );
}