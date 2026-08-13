import React, { useState, useRef, useEffect } from 'react';
import { ShieldAlert, Send, Lock, Loader2 } from 'lucide-react';
import { loginWithGoogle, logout, auth, db } from '../firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { collection, addDoc, serverTimestamp, query, orderBy, limit, getDocs, getCountFromServer } from 'firebase/firestore';

export function AiApp({ theme }: { theme: string }) {
  const [user, setUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<{ role: 'user' | 'ai', text: string }[]>([
    { role: 'ai', text: 'STARK MAINFRAME ONLINE. AWAITING INQUIRY.' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, u => setUser(u));
    return unsub;
  }, []);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = input.trim();
    setInput('');
    setMessages(p => [...p, { role: 'user', text: userMsg }]);
    setLoading(true);

    if (userMsg.toLowerCase() === 'sudo generate_report') {
      try {
        if (!user || user.email !== 'pranavedu723@gmail.com') {
           setMessages(p => [...p, { role: 'ai', text: 'ACCESS DENIED. ROOT PRIVILEGES REQUIRED. PLEASE AUTHENTICATE AS PRANAV.' }]);
           setLoading(false);
           return;
        }
        
        const visitsSnap = await getCountFromServer(collection(db, 'site_visits'));
        const logsSnap = await getCountFromServer(collection(db, 'mainframe_logs'));
        
        const stats = {
          visits: visitsSnap.data().count,
          queries: logsSnap.data().count
        };

        await fetch('/api/send-report', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(stats)
        });
        
        setMessages(p => [...p, { role: 'ai', text: `OVERRIDE ACCEPTED.\n\n[SYSTEM STATS]\nTOTAL VISITS: ${stats.visits}\nTOTAL AI QUERIES: ${stats.queries}\n\nREPORT COMPILED AND DISPATCHED TO ROOT EMAIL.` }]);
      } catch (err) {
        console.error(err);
        setMessages(p => [...p, { role: 'ai', text: 'SYS_ERROR: UNABLE TO COMPILE REPORT.' }]);
      } finally {
        setLoading(false);
      }
      return;
    }

    try {
      const res = await fetch('/api/ai/mainframe-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg })
      });

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Server returned non-JSON response.");
      }

      const data = await res.json();
      
      setMessages(p => [...p, { role: 'ai', text: data.reply || 'ERROR: NEURAL NET UNRESPONSIVE.' }]);

      // Log to Firestore
      await addDoc(collection(db, 'mainframe_logs'), {
        uid: user ? user.uid : 'anonymous',
        query: userMsg,
        response: data.reply,
        timestamp: serverTimestamp()
      });
    } catch (err) {
      console.error(err);
      setMessages(p => [...p, { role: 'ai', text: 'SYS_ERROR: CONNECTION REFUSED.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#020101] text-[#00f0ff] font-mono p-4">
      <div className="flex justify-between items-center border-b border-[#00f0ff]/30 pb-2 mb-4">
        <div className="text-sm font-bold flex items-center gap-2"><ShieldAlert className="w-4 h-4 text-[#ff003c]" /> NEURAL_NET_ACTIVE</div>
        <div className="text-xs text-[#00f0ff]/50 flex items-center gap-3">
          LOGGED IN AS: {user ? user.email?.toUpperCase() : 'GUEST'}
          {user && <button onClick={logout} className="text-[#ff003c] hover:underline">DISCONNECT</button>}
        </div>
      </div>
      
      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-3 text-sm ${m.role === 'user' ? 'bg-[#00f0ff]/20 border border-[#00f0ff]/50' : 'bg-[#ff003c]/10 border border-[#ff003c]/30 text-[#ff003c]'}`}>
              <div className="text-[10px] opacity-50 mb-1">{m.role === 'user' ? 'OPERATOR' : 'MAINFRAME'}</div>
              <div className="whitespace-pre-wrap">{m.text}</div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-[#ff003c]/10 border border-[#ff003c]/30 text-[#ff003c] p-3 text-sm flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" /> PROCESSING HIGH_THINKING_ALG...
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <input 
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSend()}
          placeholder="ENTER DIRECTIVE..."
          className="flex-1 bg-[#00f0ff]/10 border border-[#00f0ff]/50 p-3 text-base md:text-sm text-[#00f0ff] placeholder-[#00f0ff]/30 focus:outline-none focus:border-[#00f0ff] focus:shadow-[0_0_15px_rgba(0,240,255,0.3)] transition-all"
        />
        <button onClick={handleSend} disabled={loading} className="px-6 bg-[#00f0ff]/20 border border-[#00f0ff] hover:bg-[#00f0ff] hover:text-black transition-all flex items-center justify-center">
          <Send className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

export function AuthWall({ theme, title }: { theme: string, title: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-full bg-[#020101] text-[#ff003c] font-mono p-8 text-center relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,0,60,0.1)_0%,transparent_70%)]" />
      <Lock className="w-16 h-16 mb-6 opacity-80" />
      <h2 className="text-3xl font-bold tracking-[0.2em] mb-4">RESTRICTED ACCESS</h2>
      <p className="text-sm text-[#00f0ff]/70 tracking-widest mb-10 max-w-md">
        THE {title} REQUIRES LEVEL 9 CLEARANCE. PLEASE AUTHENTICATE TO PROCEED.
      </p>
      <button 
        onClick={() => loginWithGoogle().catch(console.error)}
        className="px-8 py-4 border-2 border-[#ff003c] bg-[#ff003c]/10 hover:bg-[#ff003c] hover:text-black font-bold tracking-widest transition-all shadow-[0_0_20px_rgba(255,0,60,0.4)]"
      >
        INITIATE BIOMETRIC SCAN (GOOGLE AUTH)
      </button>
    </div>
  );
}
