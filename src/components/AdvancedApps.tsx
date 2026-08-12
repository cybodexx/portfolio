import { useState, useRef, useEffect } from 'react';
import { ShieldAlert, Send, Upload, Video, Lock, Loader2 } from 'lucide-react';
import { loginWithGoogle, logout, auth, db } from '../firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { collection, addDoc, serverTimestamp, query, orderBy, limit, getDocs } from 'firebase/firestore';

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
    if (!input.trim() || !user) return;
    const userMsg = input.trim();
    setInput('');
    setMessages(p => [...p, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const token = await user.getIdToken();
      const res = await fetch('/api/ai/mainframe-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ message: userMsg })
      });
      const data = await res.json();
      
      setMessages(p => [...p, { role: 'ai', text: data.reply || 'ERROR: NEURAL NET UNRESPONSIVE.' }]);

      // Log to Firestore
      await addDoc(collection(db, 'mainframe_logs'), {
        uid: user.uid,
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

  if (!user) return <AuthWall theme={theme} title="STARK MAINFRAME" />;

  return (
    <div className="flex flex-col h-full bg-[#020101] text-[#00f0ff] font-mono p-4">
      <div className="flex justify-between items-center border-b border-[#00f0ff]/30 pb-2 mb-4">
        <div className="text-sm font-bold flex items-center gap-2"><ShieldAlert className="w-4 h-4 text-[#ff003c]" /> NEURAL_NET_ACTIVE</div>
        <div className="text-xs text-[#00f0ff]/50 flex items-center gap-3">
          LOGGED IN AS: {user.email?.toUpperCase()}
          <button onClick={logout} className="text-[#ff003c] hover:underline">DISCONNECT</button>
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
          className="flex-1 bg-[#00f0ff]/10 border border-[#00f0ff]/50 p-3 text-[#00f0ff] placeholder-[#00f0ff]/30 focus:outline-none focus:border-[#00f0ff] focus:shadow-[0_0_15px_rgba(0,240,255,0.3)] transition-all"
        />
        <button onClick={handleSend} disabled={loading} className="px-6 bg-[#00f0ff]/20 border border-[#00f0ff] hover:bg-[#00f0ff] hover:text-black transition-all flex items-center justify-center">
          <Send className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

export function VeoApp({ theme }: { theme: string }) {
  const [user, setUser] = useState<User | null>(null);
  const [prompt, setPrompt] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, u => setUser(u));
    return unsub;
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleRender = async () => {
    if (!prompt || !user) return;
    setLoading(true);
    setVideoUrl(null);
    try {
      const token = await user.getIdToken();
      // Remove data:image/xxx;base64, from image if it exists
      const base64Data = image ? image.split(',')[1] : null;
      const mimeType = image ? image.split(';')[0].split(':')[1] : null;

      const res = await fetch('/api/ai/veo-render', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ prompt, imageBase64: base64Data, mimeType })
      });
      const data = await res.json();
      if (data.videoUri) {
        setVideoUrl(data.videoUri);
        
        await addDoc(collection(db, 'veo_renders'), {
          uid: user.uid,
          prompt,
          videoUri: data.videoUri,
          timestamp: serverTimestamp()
        });
      } else {
        alert("Render failed. Check logs.");
      }
    } catch (err) {
      console.error(err);
      alert("Render failed.");
    } finally {
      setLoading(false);
    }
  };

  if (!user) return <AuthWall theme={theme} title="V.E.O RENDER ENGINE" />;

  return (
    <div className="flex flex-col h-full bg-[#020101] text-[#00f0ff] font-mono p-6">
      <div className="text-2xl font-bold mb-2 flex items-center gap-3 tracking-widest border-b border-[#00f0ff]/30 pb-4">
        <Video className="w-6 h-6 text-[#ff003c]" /> V.E.O RENDER ENGINE
      </div>
      
      <div className="flex-1 flex flex-col md:flex-row gap-6 mt-6">
        <div className="flex-1 space-y-6">
           <div>
             <label className="block text-xs mb-2 opacity-70">1. INPUT DIRECTIVE</label>
             <textarea 
               value={prompt}
               onChange={e => setPrompt(e.target.value)}
               placeholder="Describe the sequence..."
               className="w-full h-32 bg-[#00f0ff]/10 border border-[#00f0ff]/50 p-4 text-[#00f0ff] resize-none focus:outline-none focus:border-[#ff003c] transition-colors"
             />
           </div>
           
           <div>
             <label className="block text-xs mb-2 opacity-70">2. REFERENCE FRAME (OPTIONAL)</label>
             <label className="flex items-center justify-center w-full h-32 border-2 border-dashed border-[#00f0ff]/30 hover:border-[#00f0ff] hover:bg-[#00f0ff]/5 transition-all cursor-pointer">
                {image ? (
                  <img src={image} className="h-full object-contain mix-blend-screen" />
                ) : (
                  <div className="flex flex-col items-center opacity-50">
                    <Upload className="w-8 h-8 mb-2" />
                    <span>UPLOAD KEYFRAME</span>
                  </div>
                )}
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
             </label>
           </div>

           <button 
             onClick={handleRender} 
             disabled={loading || !prompt}
             className="w-full py-4 bg-[#ff003c]/20 border border-[#ff003c] text-[#ff003c] hover:bg-[#ff003c] hover:text-black font-bold tracking-widest transition-all disabled:opacity-50 flex items-center justify-center gap-2"
           >
             {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> RENDERING SEQUENCE...</> : 'INITIATE RENDER'}
           </button>
        </div>
        
        <div className="flex-1 border border-[#00f0ff]/30 bg-[#00f0ff]/5 flex items-center justify-center relative p-2">
           <div className="absolute top-2 left-2 text-[10px] opacity-50">OUTPUT_MONITOR</div>
           {videoUrl ? (
             <video src={videoUrl} controls autoPlay loop className="w-full h-full object-contain" />
           ) : loading ? (
             <div className="flex flex-col items-center text-[#ff003c] animate-pulse">
               <div className="w-16 h-16 border-4 border-dashed border-[#ff003c] rounded-full animate-spin mb-4" />
               <div className="text-sm tracking-widest">PROCESSING V.E.O. ALGORITHMS...</div>
             </div>
           ) : (
             <div className="opacity-30 flex flex-col items-center">
               <Video className="w-12 h-12 mb-2" />
               <span className="text-xs tracking-widest">NO SIGNAL</span>
             </div>
           )}
        </div>
      </div>
    </div>
  );
}

function AuthWall({ theme, title }: { theme: string, title: string }) {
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
